"""
Real Estate CRM — buyer portal service.

Provides read-only access to deals, payments, and documents for the
authenticated buyer. Records are matched either by `buyer_user_id`
(when a buyer account is linked) or by `buyer_email`.

Buyers may only:
    • view deals whose stage is in BUYER_VISIBLE_DEAL_STAGES
    • view payments and documents attached to those deals
    • upload a document (marked Pending for manager verification)
    • report a payment for a milestone (subject to manager confirmation)
"""

from datetime import datetime
from decimal import Decimal
from typing import Any, Optional

from fastapi import HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core import re_config
from app.models.realestate import ReDeal, ReDocument, RePaymentSchedule


# ---------------------------------------------------------------------------
# HELPERS
# ---------------------------------------------------------------------------
def _buyer_deal_filter(user: Any):
    """Return the SQLAlchemy predicate that identifies a buyer's deals."""
    return or_(
        ReDeal.buyer_user_id == user.id,
        ReDeal.buyer_email == user.email,
    )


def _assert_buyer_visible_stage(deal: ReDeal) -> None:
    """Raise 404 when a deal is not yet visible to the buyer."""
    if deal.stage not in re_config.BUYER_VISIBLE_DEAL_STAGES:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Booking not found.")


# ---------------------------------------------------------------------------
# PORTAL AGGREGATE
# ---------------------------------------------------------------------------
def get_buyer_portal(db: Session, user: Any) -> dict:
    """
    Return the aggregated buyer portal payload.

    Only deals in buyer-visible stages are returned. Payment and
    document rows are collected in a single pass for efficiency.
    """
    deals = (
        db.query(ReDeal)
        .filter(
            ReDeal.tenant_id == user.tenant_id,
            _buyer_deal_filter(user),
            ReDeal.stage.in_(re_config.BUYER_VISIBLE_DEAL_STAGES),
        )
        .order_by(ReDeal.created_at.desc())
        .all()
    )

    deal_ids = [d.id for d in deals]

    payments: list[RePaymentSchedule] = []
    documents: list[ReDocument] = []
    if deal_ids:
        payments = (
            db.query(RePaymentSchedule)
            .filter(RePaymentSchedule.deal_id.in_(deal_ids))
            .order_by(RePaymentSchedule.due_date)
            .all()
        )
        documents = (
            db.query(ReDocument)
            .filter(ReDocument.deal_id.in_(deal_ids))
            .order_by(ReDocument.created_at.desc())
            .all()
        )

    return {"deals": deals, "payments": payments, "documents": documents}


# ---------------------------------------------------------------------------
# DEAL ACCESS
# ---------------------------------------------------------------------------
def get_buyer_deal(db: Session, user: Any, deal_id: int) -> Optional[ReDeal]:
    """Return a single buyer-visible deal, or None."""
    deal = (
        db.query(ReDeal)
        .filter(
            ReDeal.id == deal_id,
            ReDeal.tenant_id == user.tenant_id,
            _buyer_deal_filter(user),
        )
        .first()
    )
    if not deal:
        return None
    _assert_buyer_visible_stage(deal)
    return deal


# ---------------------------------------------------------------------------
# PAYMENT REPORTING
# ---------------------------------------------------------------------------
def report_payment(
    db: Session,
    user: Any,
    payment_id: int,
    amount: Decimal,
    reference: Optional[str],
) -> RePaymentSchedule:
    """
    Record a buyer-reported payment against a milestone.

    The reported amount and reference are stored for manager
    confirmation. The paid amount is not updated at this stage.
    """
    payment = (
        db.query(RePaymentSchedule)
        .join(ReDeal, ReDeal.id == RePaymentSchedule.deal_id)
        .filter(
            RePaymentSchedule.id == payment_id,
            ReDeal.tenant_id == user.tenant_id,
            _buyer_deal_filter(user),
        )
        .first()
    )
    if not payment:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Payment not found.")

    if payment.status == "paid":
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "This milestone is already paid.")

    payment.reported_at = datetime.utcnow()
    payment.reported_amount = amount
    payment.reported_ref = reference

    db.commit()
    db.refresh(payment)
    return payment


# ---------------------------------------------------------------------------
# DOCUMENT UPLOAD
# ---------------------------------------------------------------------------
def upload_document(
    db: Session,
    user: Any,
    deal_id: int,
    doc_type: str,
    file_url: Optional[str],
    file_name: Optional[str],
    file_size: Optional[int],
) -> ReDocument:
    """
    Upload a document against a buyer-visible deal.

    Documents uploaded by a buyer begin in the Pending state awaiting
    manager verification.
    """
    deal = get_buyer_deal(db, user, deal_id)
    if not deal:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Deal not found.")

    document = ReDocument(
        tenant_id=user.tenant_id,
        deal_id=deal.id,
        doc_type=doc_type,
        file_url=file_url,
        file_name=file_name,
        file_size=file_size,
        status="Pending",
        uploaded_by=user.id,
    )
    db.add(document)
    db.commit()
    db.refresh(document)
    return document