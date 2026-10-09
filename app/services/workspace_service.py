"""
Workspace builder service.

Handles:
    - AI describe → template + industry match (rule-based for now)
    - Creating the IndustryWorkspace row
    - Assigning industries to the tenant
"""

import re
import logging
from typing import Optional, Dict, Any, List, Tuple
from sqlalchemy.orm import Session

from app.models.tenant import Tenant
from app.models.industry import Industry, TenantIndustry
from app.models.industry_workspace import IndustryWorkspace
from app.services.industry_templates import TEMPLATES

logger = logging.getLogger(__name__)


# ─── Simple rule-based matcher (replace with real AI later) ─
KEYWORD_MAP = [
    (["dental", "dentist", "clinic", "hospital", "doctor", "patient", "medical"], "healthcare_crm", "healthcare"),
    (["diagnostic", "pathology", "lab", "test"],                                     "diagnostics_crm", "healthcare"),
    (["restaurant", "cafe", "café", "hotel", "food", "dhaba"],                       "restaurant_crm",  "commerce"),
    (["salon", "spa", "beauty", "parlour", "parlor", "hair"],                        "salon_crm",       "commerce"),
    (["gym", "fitness", "yoga", "crossfit", "workout"],                              "gym_crm",         "commerce"),
    (["real estate", "property", "builders", "flats", "apartment", "plot"],          "real_estate_crm", "property"),
    (["agency", "retainer", "client services", "consultancy"],                       "agency_crm",      "professional_services"),
    (["retail", "shop", "store", "kirana", "supermarket"],                           "retail_crm",      "commerce"),
    (["coaching", "tuition", "institute"],                                           "coaching_institute_crm", "education"),
    (["college", "university", "campus"],                                            "college_crm",     "education"),
    (["study abroad", "consultant", "overseas"],                                     "education_consultant_crm", "education"),
]


def describe_business(text: str) -> Dict[str, Any]:
    """
    Parse free-form text into a template + industry + location guess.
    Replace this body with a real LLM call later.
    """
    t = text.lower()
    matched_template = "default_crm"
    matched_industry = "general"
    confidence = 0.4

    for keywords, tpl, ind in KEYWORD_MAP:
        if any(k in t for k in keywords):
            matched_template = tpl
            matched_industry = ind
            confidence = 0.85
            break

    # Location detection
    location_type = "single"
    location_count = None
    if re.search(r"\b\d+\s*(location|branch|outlet|store|clinic|centre|center)", t):
        m = re.search(r"\b(\d+)\s*(location|branch|outlet|store|clinic|centre|center)", t)
        if m:
            location_count = int(m.group(1))
            location_type = "multi" if location_count > 1 else "single"
    if "franchise" in t:
        location_type = "franchise"

    return {
        "matched_template": matched_template,
        "matched_industry": matched_industry,
        "location_type": location_type,
        "location_count": location_count,
        "confidence": confidence,
        "reasoning": f"Matched on keywords → {matched_template}",
    }


def create_workspace(
    db: Session,
    *,
    tenant: Tenant,
    template_key: str,
    industry_key: str,
    location_type: str,
    pipeline_stages: List[Dict[str, Any]],
    modules: Dict[str, bool],
    fields: List[str],
    automations: List[str],
    ai_agents: List[str],
    defaults: Dict[str, Any],
    description: Optional[str],
    sample_deals: bool,
) -> IndustryWorkspace:
    """Create the IndustryWorkspace row + grant TenantIndustry access."""

    ws = IndustryWorkspace(
        tenant_id=tenant.id,
        template_key=template_key,
        industry_key=industry_key,
        location_type=location_type,
        pipeline_stages=pipeline_stages,
        modules=modules,
        fields=fields,
        automations=automations,
        ai_agents=ai_agents,
        defaults=defaults,
        description=description,
        sample_deals=sample_deals,
    )
    db.add(ws)

    # Grant industry access (idempotent)
    industry = db.query(Industry).filter(Industry.key == industry_key).first()
    if industry:
        exists = (
            db.query(TenantIndustry)
            .filter(
                TenantIndustry.tenant_id == tenant.id,
                TenantIndustry.industry_id == industry.id,
            )
            .first()
        )
        if not exists:
            db.add(TenantIndustry(
                tenant_id=tenant.id,
                industry_id=industry.id,
                status="active",
            ))

    db.flush()
    return ws