"""
Real Estate CRM — channel partner and commission service.

Handles partner directories, commission lifecycles, and lead
assignment rules.
"""

from datetime import date
from typing import Any, Optional

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.re_roles import ReRole, get_re_role, is_manager_or_above
from app.core.re_scope import apply_tenant_scope
from app.models.realestate import (
    ReAssignmentRule,
    ReChannelPartner,
    ReCommission,
)


# ---------------------------------------------------------------------------
# CHANNEL PARTNERS
# ---------------------------------------------------------------------------
def list_partners(db: Session, user: Any) -> list[ReChannelPartner]:
    """Return all active channel partners in the tenant."""
    return (
        apply_tenant_scope(db.query(ReChannelPartner), ReChannelPartner, user)
        .filter(ReChannelPartner.is_active.is_(True))
        .order_by(ReChannelPartner.name)
        .all()
    )


def create_partner(db: Session, user: Any, payload: Any) -> ReChannelPartner:
    """Register a new channel partner. Restricted to manager and above."""
    if not is_manager_or_above(user):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Manager access is required.")

    partner = ReChannelPartner(
        tenant_id=user.tenant_id,
        owner_id=user.id,
        **payload.model_dump(),
    )
    db.add(partner)
    db.commit()
    db.refresh(partner)
    return partner


def update_partner(db: Session, user: Any, partner_id: int, payload: Any) -> Optional[ReChannelPartner]:
    """Update a channel partner. Restricted to manager and above."""
    if not is_manager_or_above(user):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Manager access is required.")

    partner = (
        db.query(ReChannelPartner)
        .filter(
            ReChannelPartner.id == partner_id,
            ReChannelPartner.tenant_id == user.tenant_id,
        )
        .first()
    )
    if not partner:
        return None

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(partner, field, value)

    db.commit()
    db.refresh(partner)
    return partner


# ---------------------------------------------------------------------------
# COMMISSIONS
# ---------------------------------------------------------------------------
def list_commissions(
    db: Session,
    user: Any,
    status_filter: Optional[str] = None,
    partner_id: Optional[int] = None,
    skip: int = 0,
    limit: int = 500,
) -> list[ReCommission]:
    """Return commissions visible to the caller."""
    query = apply_tenant_scope(db.query(ReCommission), ReCommission, user)

    if status_filter:
        query = query.filter(ReCommission.status == status_filter)
    if partner_id:
        query = query.filter(ReCommission.partner_id == partner_id)

    return query.offset(skip).limit(limit).all()


def act_on_commission(db: Session, user: Any, payload: Any) -> Optional[ReCommission]:
    """
    Apply an action to a commission record.

    Supported actions:
        approve → Pending approval → Approved
        pay     → Approved → Paid (records the payment reference)
        reject  → Pending approval → Cancelled

    Restricted to manager and above; only administrators may mark paid.
    """
    if not is_manager_or_above(user):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Manager access is required.")

    commission = (
        db.query(ReCommission)
        .filter(
            ReCommission.id == payload.commission_id,
            ReCommission.tenant_id == user.tenant_id,
        )
        .first()
    )
    if not commission:
        return None

    action = payload.action

    if action == "approve":
        if commission.status != "Pending approval":
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Commission is not pending approval.")
        commission.status = "Approved"

    elif action == "pay":
        if get_re_role(user) not in (ReRole.SUPER_ADMIN, ReRole.ADMIN):
            raise HTTPException(
                status.HTTP_403_FORBIDDEN,
                "Administrator access is required to pay commissions.",
            )
        if commission.status != "Approved":
            raise HTTPException(
                status.HTTP_400_BAD_REQUEST,
                "Commission must be approved before payment.",
            )
        commission.status = "Paid"
        commission.paid_on = date.today()
        commission.reference = payload.reference

    elif action == "reject":
        commission.status = "Cancelled"

    db.commit()
    db.refresh(commission)
    return commission


# ---------------------------------------------------------------------------
# ASSIGNMENT RULES
# ---------------------------------------------------------------------------
def list_assignment_rules(db: Session, user: Any) -> list[ReAssignmentRule]:
    """Return all active assignment rules ordered by priority."""
    return (
        apply_tenant_scope(db.query(ReAssignmentRule), ReAssignmentRule, user)
        .filter(ReAssignmentRule.active.is_(True))
        .order_by(ReAssignmentRule.priority)
        .all()
    )


def create_assignment_rule(db: Session, user: Any, payload: Any) -> ReAssignmentRule:
    """Create an assignment rule. Restricted to manager and above."""
    if not is_manager_or_above(user):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Manager access is required.")

    rule = ReAssignmentRule(
        tenant_id=user.tenant_id,
        owner_id=user.id,
        **payload.model_dump(),
    )
    db.add(rule)
    db.commit()
    db.refresh(rule)
    return rule


def delete_assignment_rule(db: Session, user: Any, rule_id: int) -> bool:
    """Delete an assignment rule. Restricted to manager and above."""
    if not is_manager_or_above(user):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Manager access is required.")

    rule = (
        db.query(ReAssignmentRule)
        .filter(
            ReAssignmentRule.id == rule_id,
            ReAssignmentRule.tenant_id == user.tenant_id,
        )
        .first()
    )
    if not rule:
        return False

    from app.services.recycle_bin import archive
    archive(db, user, rule)
    db.delete(rule)
    db.commit()
    return True


def pick_assignment_rule(db: Session, user: Any, lead_data: dict) -> Optional[ReAssignmentRule]:
    """
    Return the first matching assignment rule for the given lead data.

    Rules are evaluated in ascending priority order. A rule matches when
    the lead's city, segment, and budget fall within the configured
    criteria (criteria left blank match any value).
    """
    rules = list_assignment_rules(db, user)

    lead_city = (lead_data.get("preferred_city") or "").lower()
    lead_segment = (lead_data.get("segment") or "").lower()
    lead_budget_min = lead_data.get("budget_min") or 0
    lead_budget_max = lead_data.get("budget_max") or 0

    for rule in rules:
        if rule.city and rule.city.lower() != lead_city:
            continue
        if rule.segment and rule.segment.lower() != lead_segment:
            continue
        if rule.budget_min and lead_budget_max and lead_budget_max < float(rule.budget_min):
            continue
        if rule.budget_max and lead_budget_min and lead_budget_min > float(rule.budget_max):
            continue
        return rule

    return None