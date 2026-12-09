"""
Real Estate CRM — site visit service.

Handles scheduling, check-in/check-out, and post-visit feedback
capture for property tours.
"""

from datetime import datetime
from typing import Any, Optional

from fastapi import HTTPException
from sqlalchemy.orm import Session
from app.services.custom_form_fields import create_custom_fields, apply_custom_fields_update

from app.core.re_scope import apply_user_scope
from app.models.realestate import ReDeal, ReProperty, ReSiteVisit


# ---------------------------------------------------------------------------
# LIST / READ
# ---------------------------------------------------------------------------
def list_visits(
    db: Session,
    user: Any,
    status_filter: Optional[str] = None,
    deal_id: Optional[int] = None,
    property_id: Optional[int] = None,
    client_id: Optional[int] = None,
    skip: int = 0,
    limit: int = 500,
) -> list[ReSiteVisit]:
    """Return site visits visible to the caller."""
    query = apply_user_scope(db.query(ReSiteVisit), ReSiteVisit, user, owner_field="owner_id")

    if status_filter:
        query = query.filter(ReSiteVisit.status == status_filter)
    if deal_id:
        query = query.filter(ReSiteVisit.deal_id == deal_id)
    if property_id:
        query = query.filter(ReSiteVisit.property_id == property_id)
    if client_id:
        query = query.filter(ReSiteVisit.client_id == client_id)

    return query.order_by(ReSiteVisit.scheduled_at.desc()).offset(skip).limit(limit).all()


def get_visit(db: Session, user: Any, visit_id: int) -> Optional[ReSiteVisit]:
    """Return a single site visit."""
    return (
        apply_user_scope(db.query(ReSiteVisit), ReSiteVisit, user, owner_field="owner_id")
        .filter(ReSiteVisit.id == visit_id)
        .first()
    )


# ---------------------------------------------------------------------------
# CREATE
# ---------------------------------------------------------------------------
def create_visit(db: Session, user: Any, payload: Any) -> ReSiteVisit:
    """
    Schedule a new site visit.

    Inherits the project from the property when available, and advances
    the associated deal to `site_visit_scheduled` if it is still in an
    early pipeline stage.
    """
    data = payload.model_dump()
    answers = data.pop("configured_fields", None)
    data["custom_fields"] = create_custom_fields(db, user.tenant_id, "re_site_visits", answers)

    if data.get("property_id") and not data.get("project_id"):
        prop = (
            db.query(ReProperty)
            .filter(
                ReProperty.id == data["property_id"],
                ReProperty.tenant_id == user.tenant_id,
            )
            .first()
        )
        if prop:
            data["project_id"] = prop.project_id

    visit = ReSiteVisit(
        tenant_id=user.tenant_id,
        owner_id=user.id,
        status="Scheduled",
        **data,
    )
    db.add(visit)
    db.flush()

    if data.get("client_id"):
        early_stages = ["inquiry", "contacted", "qualified", "property_shared"]
        (
            db.query(ReDeal)
            .filter(
                ReDeal.client_id == data["client_id"],
                ReDeal.tenant_id == user.tenant_id,
                ReDeal.stage.in_(early_stages),
            )
            .update({"stage": "site_visit_scheduled"}, synchronize_session=False)
        )

    db.commit()
    db.refresh(visit)
    return visit


# ---------------------------------------------------------------------------
# MUTATIONS
# ---------------------------------------------------------------------------
def update_visit(db: Session, user: Any, visit_id: int, payload: Any) -> Optional[ReSiteVisit]:
    """Update a site visit."""
    visit = get_visit(db, user, visit_id)
    if not visit:
        return None

    update_data = payload.model_dump(exclude_unset=True)
    if update_data.get("configured_fields") is not None and user.tenant_id != visit.tenant_id:
        raise HTTPException(403, "Select the record tenant before editing custom fields")
    apply_custom_fields_update(db, visit, "re_site_visits", update_data)
    for field, value in update_data.items():
        setattr(visit, field, value)

    db.commit()
    db.refresh(visit)
    return visit


def check_in(
    db: Session,
    user: Any,
    visit_id: int,
    lat: Optional[float] = None,
    lng: Optional[float] = None,
) -> Optional[ReSiteVisit]:
    """Record a check-in, capturing the method and optional GPS coordinates."""
    visit = get_visit(db, user, visit_id)
    if not visit:
        return None

    visit.status = "Arrived"
    visit.checkin_at = datetime.utcnow()
    visit.checkin_method = "GPS" if lat is not None else "Manual"
    visit.lat = lat
    visit.lng = lng

    db.commit()
    db.refresh(visit)
    return visit


def check_out(db: Session, user: Any, visit_id: int) -> Optional[ReSiteVisit]:
    """Record a check-out from a site visit."""
    visit = get_visit(db, user, visit_id)
    if not visit:
        return None

    visit.checkout_at = datetime.utcnow()
    db.commit()
    db.refresh(visit)
    return visit


def submit_feedback(db: Session, user: Any, visit_id: int, payload: Any) -> Optional[ReSiteVisit]:
    """
    Submit post-visit feedback.

    Marks the visit as Completed and advances the associated deal based
    on the reported interest level.
    """
    visit = get_visit(db, user, visit_id)
    if not visit:
        return None

    data = payload.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(visit, field, value)

    visit.status = "Completed"
    if not visit.checkout_at:
        visit.checkout_at = datetime.utcnow()

    interest = data.get("interest") or visit.interest
    if visit.client_id and interest is not None:
        new_stage = "interested" if interest >= 4 else "site_visit_done"
        early_stages = [
            "site_visit_scheduled", "inquiry", "qualified",
            "contacted", "property_shared",
        ]
        (
            db.query(ReDeal)
            .filter(
                ReDeal.client_id == visit.client_id,
                ReDeal.tenant_id == user.tenant_id,
                ReDeal.stage.in_(early_stages),
            )
            .update({"stage": new_stage}, synchronize_session=False)
        )

    db.commit()
    db.refresh(visit)
    return visit