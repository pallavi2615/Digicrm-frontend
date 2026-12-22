"""
Real Estate CRM — lead (client) service.

Encapsulates all business logic for lead management including creation,
scoring, assignment, and follow-up scheduling.
"""

from datetime import datetime
from typing import Any, Optional

from fastapi import HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session
from app.services.custom_form_fields import create_custom_fields, apply_custom_fields_update

from app.core.re_roles import ReRole, get_re_role, is_manager_or_above
from app.core.re_scope import apply_user_scope, can_edit_record
from app.models.realestate import ReClient, ReFollowup


# ---------------------------------------------------------------------------
# LIST / READ
# ---------------------------------------------------------------------------
def list_leads(
    db: Session,
    user: Any,
    status: Optional[str] = None,
    source: Optional[str] = None,
    temperature: Optional[str] = None,
    assigned_to: Optional[int] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 500,
) -> list[ReClient]:
    """Return leads visible to the caller, applying optional filters."""
    query = apply_user_scope(db.query(ReClient), ReClient, user, owner_field="agent_id")

    if status:
        query = query.filter(ReClient.status == status)
    if source:
        query = query.filter(ReClient.source == source)
    if temperature:
        query = query.filter(ReClient.temperature == temperature)
    if assigned_to:
        query = query.filter(ReClient.agent_id == assigned_to)
    if search:
        pattern = f"%{search}%"
        query = query.filter(
            or_(
                ReClient.full_name.ilike(pattern),
                ReClient.phone.ilike(pattern),
                ReClient.email.ilike(pattern),
                ReClient.preferred_city.ilike(pattern),
                ReClient.preferred_location.ilike(pattern),
            )
        )

    return query.order_by(ReClient.created_at.desc()).offset(skip).limit(limit).all()


def get_lead(db: Session, user: Any, lead_id: int) -> Optional[ReClient]:
    """Return a single lead if visible to the caller."""
    return (
        apply_user_scope(db.query(ReClient), ReClient, user, owner_field="agent_id")
        .filter(ReClient.id == lead_id)
        .first()
    )


# ---------------------------------------------------------------------------
# MUTATIONS
# ---------------------------------------------------------------------------
def create_lead(db: Session, user: Any, payload: Any) -> ReClient:
    """
    Create a new lead.

    Auto-derives the temperature from timeline and budget. Assigns
    ownership to the caller when the caller is a sales executive.
    """
    data = payload.model_dump()
    answers = data.pop("configured_fields", None)
    data["custom_fields"] = create_custom_fields(db, user.tenant_id, "re_clients", answers)

    timeline = data.get("timeline_days") or 0
    if timeline and timeline <= 30 and data.get("budget_max"):
        data["temperature"] = "Hot"
    elif timeline and timeline <= 90:
        data["temperature"] = "Warm"
    else:
        data["temperature"] = data.get("temperature") or "Cold"

    if get_re_role(user) == ReRole.SALES_EXECUTIVE:
        data["agent_id"] = user.id
        data["owner_id"] = user.id
    else:
        data.setdefault("owner_id", user.id)

    lead = ReClient(tenant_id=user.tenant_id, **data)
    db.add(lead)
    db.commit()
    db.refresh(lead)
    return lead


def update_lead(db: Session, user: Any, lead_id: int, payload: Any) -> Optional[ReClient]:
    """Update a lead after verifying edit permissions."""
    lead = get_lead(db, user, lead_id)
    if not lead:
        return None
    if not can_edit_record(user, lead, owner_field="agent_id"):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Not permitted to edit this lead.")

    update_data = payload.model_dump(exclude_unset=True)
    if update_data.get("configured_fields") is not None and user.tenant_id != lead.tenant_id:
        raise HTTPException(403, "Select the record tenant before editing custom fields")
    apply_custom_fields_update(db, lead, "re_clients", update_data)
    for field, value in update_data.items():
        setattr(lead, field, value)

    db.commit()
    db.refresh(lead)
    return lead


def delete_lead(db: Session, user: Any, lead_id: int) -> bool:
    """Delete a lead. Restricted to administrators."""
    if get_re_role(user) not in (ReRole.SUPER_ADMIN, ReRole.ADMIN):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Administrator access is required.")

    lead = (
        db.query(ReClient)
        .filter(ReClient.id == lead_id, ReClient.tenant_id == user.tenant_id)
        .first()
    )
    if not lead:
        return False

    from app.services.recycle_bin import archive
    archive(db, user, lead)
    db.delete(lead)
    db.commit()
    return True


def assign_lead(db: Session, user: Any, lead_id: int, agent_id: int) -> Optional[ReClient]:
    """Reassign a lead to another agent. Restricted to manager and above."""
    if not is_manager_or_above(user):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Manager access is required.")

    lead = (
        db.query(ReClient)
        .filter(ReClient.id == lead_id, ReClient.tenant_id == user.tenant_id)
        .first()
    )
    if not lead:
        return None

    lead.agent_id = agent_id
    db.commit()
    db.refresh(lead)
    return lead


# ---------------------------------------------------------------------------
# FOLLOW-UPS
# ---------------------------------------------------------------------------
def list_followups(
    db: Session,
    user: Any,
    client_id: Optional[int] = None,
    done: Optional[bool] = None,
) -> list[ReFollowup]:
    """Return follow-ups visible to the caller."""
    query = apply_user_scope(db.query(ReFollowup), ReFollowup, user, owner_field="owner_id")
    if client_id is not None:
        query = query.filter(ReFollowup.client_id == client_id)
    if done is not None:
        query = query.filter(ReFollowup.done.is_(done))
    return query.order_by(ReFollowup.due_at).all()


def create_followup(db: Session, user: Any, payload: Any) -> ReFollowup:
    """Schedule a new follow-up for a lead."""
    data = payload.model_dump()
    data.setdefault("owner_id", user.id)
    followup = ReFollowup(tenant_id=user.tenant_id, **data)
    db.add(followup)
    db.commit()
    db.refresh(followup)
    return followup


def complete_followup(db: Session, user: Any, followup_id: int) -> Optional[ReFollowup]:
    """Mark a follow-up as completed."""
    followup = (
        db.query(ReFollowup)
        .filter(ReFollowup.id == followup_id, ReFollowup.tenant_id == user.tenant_id)
        .first()
    )
    if not followup:
        return None

    followup.done = True
    followup.done_at = datetime.utcnow()
    db.commit()
    db.refresh(followup)
    return followup