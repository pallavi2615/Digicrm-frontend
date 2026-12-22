"""Start capture on the caller's PostgreSQL transaction. Never commit here."""
from fastapi import HTTPException
from sqlalchemy import text

CORE = {"leads": "Leads", "contacts": "Contacts", "companies": "Companies", "tickets": "Tickets"}
INDUSTRY = {
    "fintech": {
        "loan_applications": ("Loan Applications", "loans", "/fintech/applications"),
        "kyc_documents": ("KYC Documents", "kyc", "/fintech/kyc"),
        "lenders": ("Lenders", "lenders", "/fintech/lenders"),
    },
    "realestate": {
        "re_projects": ("Projects", "re_projects", "/realestate/projects"),
        "re_properties": ("Properties", "re_properties", "/realestate/properties"),
        "re_clients": ("Real Estate Leads", "re_clients", "/realestate/clients"),
        "re_deals": ("Deals", "re_deals", "/realestate/pipeline"),
        "re_assignment_rules": ("Assignment Rules", "re_assignment_rules", "/realestate/partners"),
    },
    "education": {"education_setups": ("Education Setup", "education_workspace", "/education")},
    "it": {
        "it_projects": ("IT Projects", "it_projects", "/it/projects"),
        "it_tickets": ("IT Tickets", "it_tickets", "/it/tickets"),
    },
}


def tabs_for(db, tenant):
    from app.services import industry_module_service as ims
    template = ims.tenant_template(db, tenant)
    modules = ims.allowed_modules(db, template)
    enabled = ims.resolve_keys(modules, template, tenant.enabled_modules or [], strict=False)
    tabs = dict(CORE)
    if template:
        category = template.module_category
        family = {"real_estate": "realestate", "financial_services": "fintech",
                  "it_services": "it"}.get(category, category)
        keys = {k for k in enabled if modules[k].category == category}
        paths = {(modules[k].url_path or "").rstrip("/") for k in keys}
        for table, (label, key, path) in INDUSTRY.get(family, {}).items():
            if key in keys or table in keys or path in paths or family + "_workspace" in keys:
                tabs[table] = label
    return tabs


def archive(db, user, obj, soft=False):
    table = obj.__tablename__
    if not obj.tenant_id or obj.tenant_id != user.tenant_id or user.role == "super_admin":
        raise HTTPException(403, "Tenant write access required")
    db.refresh(obj, with_for_update=True)
    if obj.tenant_id != user.tenant_id or (soft and not obj.is_active):
        raise HTTPException(409, "Record changed. Refresh and try again.")
    fields = ("name", "full_name", "subject", "title", "applicant_name", "application_number",
              "company_name", "project_name", "institute_name", "file_name", "unit_number")
    label = next((str(getattr(obj, k)) for k in fields if getattr(obj, k, None)), f"#{obj.id}")
    if table == "contacts":
        label = " ".join(filter(None, [obj.first_name, obj.last_name])) or label
    if not soft and not db.execute(text("""
        SELECT EXISTS (SELECT FROM pg_trigger WHERE tgrelid=to_regclass('public.' || :tbl)
            AND tgname='crm_bin_log' AND tgenabled IN ('O','A'))
    """), {"tbl": table}).scalar_one():
        raise HTTPException(503, "Bin unavailable. Run the Bin migration before deleting.")
    entry = db.execute(text("""
        INSERT INTO crm_bin(tenant_id,source,record_id,label,actor,deleted_by,soft)
        VALUES (:tenant,:source,:rid,:label,:actor,:uid,:soft) RETURNING id
    """), dict(tenant=user.tenant_id, source=table, rid=obj.id, label=label,
               actor=getattr(user, "full_name", None) or user.email, uid=user.id, soft=soft)).scalar_one()
    if not soft:
        db.execute(text("SELECT set_config('digicrm.bin', :entry, true)"), {"entry": str(entry)})
