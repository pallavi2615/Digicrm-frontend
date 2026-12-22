"""Shared onboarding and tenant module resolution. Master records define the tree."""
from fastapi import HTTPException
from app.models.master import IndustryTemplate, ModuleMaster, FeatureMaster
from app.models.industry_workspace import IndustryWorkspace
from app.models.industry import Industry, TenantIndustry

# These are shared functional categories, not industry categories.
COMMON = {"core", "sales", "marketing", "support", "ops", "analytics", "system"}
# Compatibility for historical tenant/template identifiers only.
TEMPLATE_ALIASES = {"finance": "financial_services", "fintech": "financial_services",
                    "realestate": "real_estate", "financial services": "financial_services"}
KEY_ALIASES = {"sales_pipeline": "pipeline", "reports_analytics": "reports",
               "finance_billing": "finance", "loan_applications": "loans",
               "lender_master": "lenders", "kyc_documents": "kyc",
               "realestate": "realestate_workspace", "education": "education_workspace",
               "healthcare": "healthcare_workspace", "workflow_automation": "automation",
               "campaigns_forms": "campaigns", "whatsapp_communications": "whatsapp",
               "partner_management": "partners", "ai_agents": "ai", "documents_approvals": "proposals"}


def find_template(db, key, required=True):
    key = str(key or "").strip().lower()
    template = db.query(IndustryTemplate).filter(
        IndustryTemplate.key == key, IndustryTemplate.is_active == True).first()
    alias = TEMPLATE_ALIASES.get(key)
    if template is None and alias:
        template = db.query(IndustryTemplate).filter(
            IndustryTemplate.key == alias, IndustryTemplate.is_active == True).first()
    if required and not template:
        raise HTTPException(400, "Select an active industry template first")
    if required and not template.module_category:
        raise HTTPException(400, "Industry template has no module category configured")
    return template


def tenant_template(db, tenant):
    # A completed tenant's industry is authoritative, not a later draft.
    draft = (tenant.launch_config or {}).get("step2", {}).get("industry")
    candidates = (tenant.industry, draft, tenant.industry_template) if tenant.is_onboarded else (draft, tenant.industry, tenant.industry_template)
    for key in candidates:
        template = find_template(db, key, required=False)
        if template:
            return template if template.module_category else None
    # Preserve known older industry tenants whose industry was assigned before
    # onboarding templates existed. Never infer an industry from enabled modules.
    from types import SimpleNamespace
    legacy_categories = {"it_services": "it", "it_company": "it", "product_sales": "productsales",
                         "coaching": "education", "higher_education": "education", "edtech": "education"}
    for key in candidates:
        category = legacy_categories.get(str(key or "").lower())
        if category and db.query(ModuleMaster).filter(ModuleMaster.category == category, ModuleMaster.is_active == True).first():
            return SimpleNamespace(key=str(key), module_category=category)
    return None


def allowed_modules(db, template):
    categories = COMMON | ({template.module_category} if template and template.module_category else set())
    rows = db.query(ModuleMaster).filter(ModuleMaster.is_active == True).order_by(ModuleMaster.sort_order, ModuleMaster.key).all()
    modules = {m.key: m for m in rows if m.category in categories}
    # Never expose an orphan, cross-category child or cyclic hierarchy.
    def valid(m):
        seen = {m.key}
        while m.parent_key:
            parent = modules.get(m.parent_key)
            if not parent or parent.key in seen or parent.category != m.category:
                return False
            seen.add(parent.key)
            m = parent
        return True
    return {k: m for k, m in modules.items() if valid(m)}


# Platform navigation is independent of a tenant's subscriptions. Do not add
# admin to COMMON: that would expose platform modules in tenant onboarding.
SUPERADMIN_COMMON = COMMON | {"admin", "cms"}


def superadmin_selected_tenant(db, selected):
    """Resolve a navigation filter without impersonating or mutating the actor."""
    from app.models.tenant import Tenant
    if selected is None:
        return None
    if not selected.isascii() or not selected.isdecimal() or len(selected) > 10 or not 0 < int(selected) <= 2147483647:
        raise HTTPException(400, "Invalid X-Tenant-ID")
    tenant = db.query(Tenant).filter(Tenant.id == int(selected)).first()
    if tenant is None:
        raise HTTPException(404, "Selected tenant not found")
    return tenant


def superadmin_navigation(db, selected):
    """All shared/platform modules, plus only the selected tenant's industry."""
    tenant = superadmin_selected_tenant(db, selected)
    rows = db.query(ModuleMaster).filter(ModuleMaster.is_active == True).order_by(ModuleMaster.sort_order, ModuleMaster.key).all()
    template = tenant_template(db, tenant) if tenant is not None else None
    industry_category = template.module_category if template else None
    enabled = set(tenant_enabled_keys(db, tenant)) if industry_category else set()
    modules = [m for m in rows if m.category in SUPERADMIN_COMMON or
               (industry_category and m.category == industry_category and m.key in enabled)]
    def route_paths(records):
        return sorted({(m.url_path or f"/{m.key}").rstrip("/") for m in records
                       if m.category not in SUPERADMIN_COMMON and
                       (m.url_path or f"/{m.key}").startswith("/") and
                       (m.url_path or f"/{m.key}").rstrip("/")})
    return modules, {
        "industry_routes": route_paths(rows),
        "allowed_industry_routes": route_paths(modules),
    }


def require_superadmin_industry(db, tenant_id, category):
    """Dedicated industry APIs require a selected, enabled industry context."""
    from app.models.tenant import Tenant
    if tenant_id is None:
        raise HTTPException(403, "Select a tenant to view industry data")
    tenant = db.query(Tenant).filter(Tenant.id == tenant_id).first()
    template = tenant_template(db, tenant) if tenant is not None else None
    if not template or template.module_category != category:
        raise HTTPException(403, "Industry workspace is not enabled for the selected tenant")
    modules = allowed_modules(db, template)
    enabled = resolve_keys(modules, template, tenant.enabled_modules or [], strict=False)
    if not any(modules[key].category == category for key in enabled):
        raise HTTPException(403, "Industry workspace is not enabled for the selected tenant")


def canonical_key(key, modules, template):
    if key in modules:
        return key
    if key == "industry_workspace" and template:
        roots = [m.key for m in modules.values() if m.category == template.module_category and not m.parent_key and m.key.endswith("_workspace")]
        return roots[0] if len(roots) == 1 else key
    return KEY_ALIASES.get(key, key)


def resolve_keys(modules, template, requested, *, strict=True):
    """Expand selected groups, required modules and dependencies to a fixed point."""
    selected = set()
    for raw in requested or []:
        key = canonical_key(raw, modules, template)
        if key not in modules:
            if strict:
                raise HTTPException(400, f"Module '{raw}' is not available for this industry")
            continue
        selected.add(key)
    # Only explicit always-on flags lock a module; is_core is classification.
    selected.update(k for k, m in modules.items() if m.is_always_on or k == "form_configuration")
    # Ancestors, descendants and dependencies must all be eligible.
    while True:
        before = set(selected)
        for key in before:
            m = modules[key]
            if m.parent_key:
                selected.add(m.parent_key)
            for raw in m.dependencies or []:
                dep = canonical_key(raw, modules, template)
                if dep not in modules:
                    raise HTTPException(409, f"Module '{key}' has an unavailable dependency '{raw}'")
                selected.add(dep)
        selected.update(k for k, m in modules.items() if m.parent_key in selected)
        if selected == before:
            return [k for k in modules if k in selected]


def template_default_keys(modules, template):
    """Direct industry defaults, separate from locked modules and dependencies."""
    mapped = {canonical_key(m.module_key, modules, template)
              for m in template.modules if m.is_default}
    return [key for key in modules if key in mapped]


def defaults(modules, template):
    return resolve_keys(modules, template, template_default_keys(modules, template), strict=False)


def navigation_category_order(category):
    """All eligible industry categories occupy the same slot after Sales."""
    order = {"core": 0, "sales": 1, "marketing": 3, "support": 4,
             "ops": 5, "analytics": 6, "system": 7, "admin": 8, "cms": 9,
             "other": 999}
    # Navigation is already scoped to common/platform + the selected industry.
    return order.get(category, 2)


def clean_stages(stages):
    result, seen = [], set()
    for stage in stages or []:
        name = stage.strip()
        if name and name.lower() not in seen:
            result.append(name)
            seen.add(name.lower())
    return result


def template_stages(template):
    return clean_stages([s.name for s in sorted(template.stages, key=lambda s: (s.sort_order, s.id))])


def selected_for_draft(db, config, requested):
    template = find_template(db, (config.get("step2") or {}).get("industry"))
    return resolve_keys(allowed_modules(db, template), template, requested)


def change_industry(db, config, payload):
    template = find_template(db, payload.get("industry"))
    if (config.get("step2") or {}).get("industry") != template.key:
        config.pop("step3", None)
        # Force the new industry's pipeline to be saved.
        config.pop("step5", None)
    config["step2"] = {**payload, "industry": template.key}


def tenant_enabled_keys(db, tenant):
    template = tenant_template(db, tenant)
    modules = allowed_modules(db, template)
    return resolve_keys(modules, template, tenant.enabled_modules or [], strict=False)


def save_enabled_modules(db, tenant, keys, *, preserve_features=False):
    tenant.enabled_modules = list(keys)
    previous = tenant.enabled_features or {}
    features = {}
    for m in db.query(ModuleMaster).filter(ModuleMaster.key.in_(keys)).all():
        if preserve_features and m.key in previous:
            features[m.key] = previous[m.key]
        else:
            features[m.key] = [f.key for f in db.query(FeatureMaster).filter(
                FeatureMaster.module_id == m.id, FeatureMaster.is_active == True).all()]
    tenant.enabled_features = features


def sync_workspace(db, tenant, template, keys, stages, *, create=False):
    # Keep other separately configured workspace records untouched.
    ws = db.query(IndustryWorkspace).filter(IndustryWorkspace.tenant_id == tenant.id,
        IndustryWorkspace.template_key == template.key, IndustryWorkspace.industry_key == template.key,
        IndustryWorkspace.is_active == True).order_by(IndustryWorkspace.id.desc()).first()
    if ws is None:
        if not create:
            return
        ws = IndustryWorkspace(tenant_id=tenant.id, template_key=template.key, industry_key=template.key)
        db.add(ws)
    ws.modules = {key: True for key in keys}
    ws.pipeline_stages = [{"name": name, "order": i, "counts_as_won": name.lower() == "won"}
                          for i, name in enumerate(stages, 1)]


def configure_launch(db, tenant, config):
    template = find_template(db, config["step2"]["industry"])
    keys = selected_for_draft(db, config, config["step3"].get("modules", []))
    stages = clean_stages((config.get("step5") or {}).get("pipeline_stages", []))
    if not stages:
        raise HTTPException(400, "Save pipeline stages before launching")
    tenant.industry = template.key
    tenant.industry_template = template.key
    save_enabled_modules(db, tenant, keys)
    tenant.settings = {**(tenant.settings or {}), "pipeline_stages": stages}
    sync_workspace(db, tenant, template, keys, stages, create=True)
    from app.services.dynamic_entities import provision
    provision(db, tenant, template, keys)
    industry = db.query(Industry).filter(Industry.key == template.key, Industry.is_active == True).first()
    if industry:
        link = db.query(TenantIndustry).filter(TenantIndustry.tenant_id == tenant.id,
            TenantIndustry.industry_id == industry.id).first()
        if link:
            link.status = "active"
        else:
            db.add(TenantIndustry(tenant_id=tenant.id, industry_id=industry.id, status="active"))
    # Category-based frontend industry guards also accept the canonical tenant.industry fallback.
    tenant.launch_config = {**config, "step3": {"modules": keys},
                            "step5": {**config["step5"], "pipeline_stages": stages}}


def require_workspace_module(root_key):
    """Guard dedicated industry APIs without changing SuperAdmin read-only scope."""
    from fastapi import Depends
    from app.core.deps import get_current_user
    from app.db.database import get_db

    def check(user=Depends(get_current_user), db=Depends(get_db)):
        if user.role == "super_admin" and not getattr(user, "selected_tenant_id", None):
            raise HTTPException(403, "Select a tenant to view industry data")
        from app.models.tenant import Tenant
        tenant = db.query(Tenant).filter(Tenant.id == user.tenant_id).first()
        if not tenant or root_key not in tenant_enabled_keys(db, tenant):
            raise HTTPException(403, "Industry workspace is not enabled for this tenant")
    return check
