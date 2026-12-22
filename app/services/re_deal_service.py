"""
Real Estate CRM — deal service.

Handles deal lifecycle operations including creation, stage transitions,
negotiations, discount approval workflows, and bookings.
"""

from datetime import date, datetime, timedelta
from decimal import Decimal
from typing import Any, Optional

from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.services.custom_form_fields import create_custom_fields, apply_custom_fields_update

from app.core import re_config
from app.core.re_roles import ReRole, can_approve_discount, get_re_role
from app.core.re_scope import apply_user_scope, can_edit_record
from app.models.realestate import (
    ReChannelPartner,
    ReClient,
    ReCommission,
    ReDeal,
    ReNegotiation,
    RePaymentSchedule,
    ReProperty,
)


# ---------------------------------------------------------------------------
# LIST / READ
# ---------------------------------------------------------------------------
def list_deals(
    db: Session,
    user: Any,
    stage: Optional[str] = None,
    assigned_to: Optional[int] = None,
    property_id: Optional[int] = None,
    skip: int = 0,
    limit: int = 500,
) -> list[ReDeal]:
    """Return deals visible to the caller with optional filters."""
    query = apply_user_scope(db.query(ReDeal), ReDeal, user, owner_field="agent_id")

    if stage:
        query = query.filter(ReDeal.stage == stage)
    if assigned_to:
        query = query.filter(ReDeal.agent_id == assigned_to)
    if property_id:
        query = query.filter(ReDeal.property_id == property_id)

    return query.order_by(ReDeal.updated_at.desc()).offset(skip).limit(limit).all()


def get_deal(db: Session, user: Any, deal_id: int) -> Optional[ReDeal]:
    """Return a single deal if visible to the caller."""
    return (
        apply_user_scope(db.query(ReDeal), ReDeal, user, owner_field="agent_id")
        .filter(ReDeal.id == deal_id)
        .first()
    )


# ---------------------------------------------------------------------------
# CREATE
# ---------------------------------------------------------------------------
def create_deal(db: Session, user: Any, payload: Any) -> ReDeal:
    """
    Create a new deal and snapshot related property and client details.

    Snapshots are stored alongside the deal so that downstream views
    (pipeline cards, invoicing, buyer portal) remain intact even if the
    source property or client is later modified or deleted.
    """
    data = payload.model_dump()
    answers = data.pop("configured_fields", None)
    data["custom_fields"] = create_custom_fields(db, user.tenant_id, "re_deals", answers)

    property_obj: Optional[ReProperty] = None
    if data.get("property_id"):
        property_obj = (
            db.query(ReProperty)
            .filter(
                ReProperty.id == data["property_id"],
                ReProperty.tenant_id == user.tenant_id,
            )
            .first()
        )

    client_obj: Optional[ReClient] = None
    if data.get("client_id"):
        client_obj = (
            db.query(ReClient)
            .filter(
                ReClient.id == data["client_id"],
                ReClient.tenant_id == user.tenant_id,
            )
            .first()
        )

    deal = ReDeal(
        tenant_id=user.tenant_id,
        owner_id=user.id,
        agent_id=data.pop("agent_id", None) or user.id,
        property_title=property_obj.title if property_obj else None,
        property_tower=property_obj.tower if property_obj else None,
        property_unit_no=property_obj.unit_no if property_obj else None,
        property_location=property_obj.location if property_obj else None,
        property_city=property_obj.city if property_obj else None,
        client_name=client_obj.full_name if client_obj else None,
        client_phone=client_obj.phone if client_obj else None,
        **data,
    )

    # Auto-link the buyer user when the email matches an existing user.
    if deal.buyer_email:
        from app.models.user import User  # local import to avoid cycles
        buyer = (
            db.query(User)
            .filter(User.email == deal.buyer_email, User.tenant_id == user.tenant_id)
            .first()
        )
        if buyer:
            deal.buyer_user_id = buyer.id

    db.add(deal)
    db.commit()
    db.refresh(deal)
    return deal


def update_deal(db: Session, user: Any, deal_id: int, payload: Any) -> Optional[ReDeal]:
    """Update a deal after verifying edit permissions."""
    deal = get_deal(db, user, deal_id)
    if not deal:
        return None
    if not can_edit_record(user, deal, owner_field="agent_id"):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Not permitted to edit this deal.")

    update_data = payload.model_dump(exclude_unset=True)
    if update_data.get("configured_fields") is not None and user.tenant_id != deal.tenant_id:
        raise HTTPException(403, "Select the record tenant before editing custom fields")
    apply_custom_fields_update(db, deal, "re_deals", update_data)
    for field, value in update_data.items():
        setattr(deal, field, value)

    # Re-resolve the buyer user when email changes.
    if "buyer_email" in update_data and deal.buyer_email:
        from app.models.user import User
        buyer = (
            db.query(User)
            .filter(User.email == deal.buyer_email, User.tenant_id == user.tenant_id)
            .first()
        )
        deal.buyer_user_id = buyer.id if buyer else None

    db.commit()
    db.refresh(deal)
    return deal


def delete_deal(db: Session, user: Any, deal_id: int) -> bool:
    """Delete a deal. Restricted to administrators."""
    if get_re_role(user) not in (ReRole.SUPER_ADMIN, ReRole.ADMIN):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Administrator access is required.")

    deal = (
        db.query(ReDeal)
        .filter(ReDeal.id == deal_id, ReDeal.tenant_id == user.tenant_id)
        .first()
    )
    if not deal:
        return False

    from app.services.recycle_bin import archive
    archive(db, user, deal)
    db.delete(deal)
    db.commit()
    return True


# ---------------------------------------------------------------------------
# STAGE TRANSITIONS
# ---------------------------------------------------------------------------
def move_deal_stage(db: Session, user: Any, deal_id: int, new_stage: str) -> Optional[ReDeal]:
    """
    Transition a deal to a new pipeline stage.

    Closing a deal as won also updates the linked property inventory
    status to reflect that the unit is no longer available.
    """
    if new_stage not in re_config.DEAL_STAGES:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, f"Unknown stage: {new_stage}")

    deal = get_deal(db, user, deal_id)
    if not deal:
        return None
    if not can_edit_record(user, deal, owner_field="agent_id"):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Not permitted to move this deal.")

    deal.stage = new_stage

    if new_stage in re_config.DEAL_WON_STAGES:
        deal.closed_at = datetime.utcnow()
        if deal.property_id:
            prop = db.query(ReProperty).filter(ReProperty.id == deal.property_id).first()
            if prop:
                prop.inventory_status = "Sold"
                prop.status = "sold"

    db.commit()
    db.refresh(deal)
    return deal


# ---------------------------------------------------------------------------
# NEGOTIATIONS
# ---------------------------------------------------------------------------
def record_negotiation(db: Session, user: Any, deal_id: int, payload: Any) -> ReNegotiation:
    """
    Record a negotiation against a deal.

    The required approval level is derived automatically from the
    discount percentage using the configuration in `re_config`.
    """
    deal = get_deal(db, user, deal_id)
    if not deal:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Deal not found.")

    list_price = Decimal(str(payload.list_price or deal.expected_value or 0))
    final_price = Decimal(str(payload.final_price))

    discount_pct = (
        (list_price - final_price) / list_price * 100
        if list_price > 0 else Decimal("0")
    )

    approval_level = re_config.discount_approval_level(float(discount_pct))

    negotiation = ReNegotiation(
        tenant_id=user.tenant_id,
        deal_id=deal.id,
        list_price=list_price,
        customer_offer=payload.customer_offer,
        seller_quote=payload.seller_quote,
        final_price=final_price,
        discount_pct=discount_pct,
        note=payload.note,
        status="Pending",
        approval_level=approval_level,
        owner_id=user.id,
    )
    db.add(negotiation)
    db.commit()
    db.refresh(negotiation)
    return negotiation


def approve_negotiation(
    db: Session,
    user: Any,
    negotiation_id: int,
    action: str,
) -> Optional[ReNegotiation]:
    """
    Approve or reject a discount negotiation.

    Enforces two policies:
      1. The approver must hold a role authorised for the discount size.
      2. The approver cannot approve their own request.
    """
    negotiation = (
        db.query(ReNegotiation)
        .filter(
            ReNegotiation.id == negotiation_id,
            ReNegotiation.tenant_id == user.tenant_id,
        )
        .first()
    )
    if not negotiation:
        return None

    if not can_approve_discount(user, float(negotiation.discount_pct)):
        raise HTTPException(
            status.HTTP_403_FORBIDDEN,
            f"Your role cannot approve a {negotiation.discount_pct}% discount.",
        )

    if negotiation.owner_id == user.id:
        raise HTTPException(
            status.HTTP_403_FORBIDDEN,
            "You cannot approve your own discount request.",
        )

    negotiation.status = "Approved" if action == "approve" else "Rejected"
    negotiation.approved_by = user.id
    negotiation.approved_at = datetime.utcnow()

    if action == "approve":
        deal = db.query(ReDeal).filter(ReDeal.id == negotiation.deal_id).first()
        if deal:
            deal.final_value = negotiation.final_price
            deal.discount = negotiation.list_price - negotiation.final_price
            deal.discount_pct = negotiation.discount_pct

    db.commit()
    db.refresh(negotiation)
    return negotiation


# ---------------------------------------------------------------------------
# BOOKING
# ---------------------------------------------------------------------------
def book_deal(
    db: Session,
    user: Any,
    deal_id: int,
    channel_partner_id: Optional[int] = None,
) -> ReDeal:
    """
    Confirm a deal as booked.

    Side-effects:
      - Transitions the deal to the 'booking' stage.
      - Marks the linked property as Booked / on hold.
      - Generates the default 10/20/60/10 payment schedule if absent.
      - Creates a commission record for the channel partner, if any.
    """
    deal = get_deal(db, user, deal_id)
    if not deal:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Deal not found.")

    pending = (
        db.query(ReNegotiation)
        .filter(
            ReNegotiation.deal_id == deal.id,
            ReNegotiation.status == "Pending",
        )
        .count()
    )
    if pending:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            "A discount approval is still pending.",
        )

    deal_value = Decimal(str(deal.final_value or deal.expected_value or 0))
    deal.stage = "booking"
    deal.booking_date = date.today()
    deal.channel_partner_id = channel_partner_id

    if deal.property_id:
        prop = db.query(ReProperty).filter(ReProperty.id == deal.property_id).first()
        if prop:
            prop.inventory_status = "Booked"
            prop.status = "hold"

    existing_schedule = (
        db.query(RePaymentSchedule)
        .filter(RePaymentSchedule.deal_id == deal.id)
        .count()
    )
    if existing_schedule == 0:
        today = date.today()

        def _due(days: int) -> date:
            return today + timedelta(days=days)

        db.add_all([
            RePaymentSchedule(
                tenant_id=user.tenant_id, deal_id=deal.id,
                milestone="Booking (10%)",
                amount=deal_value * Decimal("0.1"),
                due_date=today, owner_id=user.id,
            ),
            RePaymentSchedule(
                tenant_id=user.tenant_id, deal_id=deal.id,
                milestone="Agreement (20%)",
                amount=deal_value * Decimal("0.2"),
                due_date=_due(30), owner_id=user.id,
            ),
            RePaymentSchedule(
                tenant_id=user.tenant_id, deal_id=deal.id,
                milestone="Construction-linked (60%)",
                amount=deal_value * Decimal("0.6"),
                due_date=_due(180), owner_id=user.id,
            ),
            RePaymentSchedule(
                tenant_id=user.tenant_id, deal_id=deal.id,
                milestone="Possession (10%)",
                amount=deal_value * Decimal("0.1"),
                due_date=_due(365), owner_id=user.id,
            ),
        ])

    if channel_partner_id:
        partner = (
            db.query(ReChannelPartner)
            .filter(
                ReChannelPartner.id == channel_partner_id,
                ReChannelPartner.tenant_id == user.tenant_id,
            )
            .first()
        )
        if partner:
            pct = partner.commission_pct or Decimal("2")
            db.add(
                ReCommission(
                    tenant_id=user.tenant_id,
                    deal_id=deal.id,
                    partner_id=partner.id,
                    booking_value=deal_value,
                    pct=pct,
                    amount=deal_value * pct / 100,
                    tds_pct=re_config.DEFAULT_TDS_PCT,
                    status="Pending approval",
                    owner_id=user.id,
                )
            )

    db.commit()
    db.refresh(deal)
    return deal