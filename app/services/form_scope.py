"""Tenant form eligibility, shared by navigation and configuration writes."""
from fastapi import HTTPException
from app.services import industry_module_service as ims

FORM_ROUTES = {
    "leads": ('/leads',),
    "contacts": ('/contacts',),
    "companies": ('/companies',),
    "lead_qualification": ('/leads',),
    "lead_schedules": ('/leads',),
    "lead_channels": ('/lead-sources',),
    "lead_campaigns": ('/lead-sources',),
    "followup_sequences": ('/followups',),
    "proposals": ('/proposals',),
    "tasks": ('/tasks', '/calendar'),
    "meetings": ('/meetings', '/calendar'),
    "tickets": ('/tickets',),
    "payment_entries": ('/payments',),
    "fintech_loan_application": ('/fintech/applications',),
    "fintech_lenders": ('/fintech/lenders',),
    "it_projects": ('/it/projects',),
    "it_tickets": ('/it/tickets',),
    "re_clients": ('/realestate/clients', '/realestate/leads'),
    "re_projects": ('/realestate/projects',),
    "re_properties": ('/realestate/properties', '/realestate/projects'),
    "re_site_visits": ('/realestate/visits',),
    "re_deals": ('/realestate/pipeline', '/realestate/deals'),
}


def eligible_forms(modules, industry):
    aliases = {"real_estate": "realestate", "it_services": "it", "financial_services": "fintech"}
    family = aliases.get(industry, industry)
    paths = set()
    for module in modules:
        path = (module.url_path or "/" + module.key).split("?")[0].split("#")[0].rstrip("/")
        prefix = path.strip("/").split("/")[0]
        if prefix in {"fintech", "realestate", "it"}:
            if prefix == family and module.category == industry:
                paths.add(path)
        elif module.category in ims.COMMON:
            paths.add(path)
    return sorted(key for key, routes in FORM_ROUTES.items() if paths.intersection(routes))


def require_enabled(db, tenant, key):
    template = ims.tenant_template(db, tenant)
    modules = ims.allowed_modules(db, template)
    enabled = ims.resolve_keys(modules, template, tenant.enabled_modules or [], strict=False)
    if key not in eligible_forms((modules[k] for k in enabled), getattr(template, "module_category", None)):
        raise HTTPException(403, "Form unavailable for this workspace")
