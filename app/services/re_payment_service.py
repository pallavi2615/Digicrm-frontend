"""
Real Estate CRM — payment service.

Manages payment schedules attached to deals, buyer-reported payments,
the confirmation workflow, and document handling.
"""

from datetime import date, datetime
from decimal import Decimal
from typing import Any, Optional

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.re_roles import ReRole, get_re_role
from app.core.re_scope import apply_user_scope
from app.models.realestate import ReDeal, ReDocument, RePaymentSchedule


# ---------------------------------------------------------------------------
# PAYMENTS — LIST / READ
# ---------------------------------------------------------------------------
def list_payments(
    db: Session,
    user: Any,
    deal_id: Optional[int] = None,
    status_filter: Optional[str] = None,
    overdue_only: bool = False,
    skip: int = 0,
    limit: int = 500,
) -> list[RePaymentSchedule]:
    """Return payments visible to the caller with optional filters."""
    query = apply_user_scope(db.query(RePaymentSchedule), RePaymentSchedule, user, owner_field="owner_id")

    if deal_id:
        query = query.filter(RePaymentSchedule.deal_id == deal_id)
    if status_filter:
        query = query.filter(RePaymentSchedule.status == status_filter)
    if overdue_only:
        query = query.filter(
            RePaymentSchedule.due_date < date.today(),
            RePaymentSchedule.paid_amount < RePaymentSchedule.amount,
        )

    return query.offset(skip).limit(limit).all()


def get_payment(db: Session, user: Any, payment_id: int) -> Optional[RePaymentSchedule]:
    """Return a single payment row."""
    return (
        apply_user_scope(db.query(RePaymentSchedule), RePaymentSchedule, user, owner_field="owner_id")
        .filter(RePaymentSchedule.id == payment_id)
        .first()
    )


# ---------------------------------------------------------------------------
# PAYMENTS — CREATE
# ---------------------------------------------------------------------------
def create_payment(db: Session, user: Any, payload: Any) -> RePaymentSchedule:
    """Add a payment milestone to a deal. Restricted to manager and above."""
    if get_re_role(user) not in (ReRole.SUPER_ADMIN, ReRole.ADMIN, ReRole.SALES_MANAGER):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Manager access is required.")

    deal = (
        db.query(ReDeal)
        .filter(
            ReDeal.id == payload.deal_id,
            ReDeal.tenant_id == user.tenant_id,
        )
        .first()
    )
    if not deal:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Deal not found.")

    payment = RePaymentSchedule(
        tenant_id=user.tenant_id,
        owner_id=user.id,
        deal_id=deal.id,
        milestone=payload.milestone,
        amount=payload.amount,
        paid_amount=Decimal("0"),
        due_date=payload.due_date,
        status="pending",
        notes=payload.notes,
    )
    db.add(payment)
    db.commit()
    db.refresh(payment)
    return payment


# ---------------------------------------------------------------------------
# PAYMENTS — CONFIRM
# ---------------------------------------------------------------------------
def confirm_payment(
    db: Session,
    user: Any,
    payment_id: int,
    action: str,
    notes: Optional[str] = None,
) -> RePaymentSchedule:
    """
    Confirm or reject a reported payment.

    On confirmation the paid amount is increased and the status is
    recomputed. On rejection the reported fields are cleared.
    """
    if get_re_role(user) not in (ReRole.SUPER_ADMIN, ReRole.ADMIN, ReRole.SALES_MANAGER):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Manager access is required.")

    payment = (
        db.query(RePaymentSchedule)
        .filter(
            RePaymentSchedule.id == payment_id,
            RePaymentSchedule.tenant_id == user.tenant_id,
        )
        .first()
    )
    if not payment:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Payment not found.")

    if action == "confirm":
        add_amount = payment.reported_amount or Decimal("0")
        payment.paid_amount = (payment.paid_amount or Decimal("0")) + add_amount
        payment.paid_on = date.today()
        payment.reference = payment.reported_ref
        payment.confirmed_at = datetime.utcnow()
        payment.confirmed_by = user.id

        if payment.paid_amount >= payment.amount:
            payment.status = "paid"
        elif payment.paid_amount > 0:
            payment.status = "partial"
    else:
        payment.reported_at = None
        payment.reported_amount = None
        payment.reported_ref = None

    if notes:
        payment.notes = notes

    db.commit()
    db.refresh(payment)
    return payment


# ---------------------------------------------------------------------------
# PAYMENTS — MARK PAID (manual)
# ---------------------------------------------------------------------------
def mark_paid(
    db: Session,
    user: Any,
    payment_id: int,
    reference: Optional[str] = None,
) -> RePaymentSchedule:
    """Mark a payment as fully paid. Restricted to manager and above."""
    if get_re_role(user) not in (ReRole.SUPER_ADMIN, ReRole.ADMIN, ReRole.SALES_MANAGER):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Manager access is required.")

    payment = (
        db.query(RePaymentSchedule)
        .filter(
            RePaymentSchedule.id == payment_id,
            RePaymentSchedule.tenant_id == user.tenant_id,
        )
        .first()
    )
    if not payment:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Payment not found.")

    payment.paid_amount = payment.amount
    payment.paid_on = date.today()
    payment.reference = reference or payment.reference
    payment.status = "paid"
    payment.confirmed_at = datetime.utcnow()
    payment.confirmed_by = user.id

    db.commit()
    db.refresh(payment)
    return payment


# ---------------------------------------------------------------------------
# DOCUMENTS
# ---------------------------------------------------------------------------
def list_documents(db: Session, user: Any, deal_id: int) -> list[ReDocument]:
    """Return all documents attached to a deal."""
    return (
        apply_user_scope(db.query(ReDocument), ReDocument, user, owner_field="uploaded_by")
        .filter(ReDocument.deal_id == deal_id)
        .order_by(ReDocument.created_at.desc())
        .all()
    )


def create_document(db: Session, user: Any, payload: Any) -> ReDocument:
    """Attach a document to a deal."""
    deal = (
        db.query(ReDeal)
        .filter(
            ReDeal.id == payload.deal_id,
            ReDeal.tenant_id == user.tenant_id,
        )
        .first()
    )
    if not deal:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Deal not found.")

    document = ReDocument(
        tenant_id=user.tenant_id,
        deal_id=deal.id,
        doc_type=payload.doc_type,
        file_url=payload.file_url,
        file_name=payload.file_name,
        file_size=payload.file_size,
        status="Pending",
        uploaded_by=user.id,
    )
    db.add(document)
    db.commit()
    db.refresh(document)
    return document


def verify_document(
    db: Session,
    user: Any,
    document_id: int,
    action: str,
    reason: Optional[str] = None,
) -> ReDocument:
    """
    Verify or reject a document.

    Restricted to manager and above. The deal's overall document status
    is recomputed after each action.
    """
    if get_re_role(user) not in (ReRole.SUPER_ADMIN, ReRole.ADMIN, ReRole.SALES_MANAGER):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Manager access is required.")

    document = (
        db.query(ReDocument)
        .filter(
            ReDocument.id == document_id,
            ReDocument.tenant_id == user.tenant_id,
        )
        .first()
    )
    if not document:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Document not found.")

    if action == "verify":
        document.status = "Verified"
        document.verified_at = datetime.utcnow()
        document.verified_by = user.id
        document.rejection_reason = None
    else:
        document.status = "Rejected"
        document.verified_at = datetime.utcnow()
        document.verified_by = user.id
        document.rejection_reason = reason

    deal = db.query(ReDeal).filter(ReDeal.id == document.deal_id).first()
    if deal:
        docs = db.query(ReDocument).filter(ReDocument.deal_id == deal.id).all()
        statuses = {d.status for d in docs}
        if statuses == {"Verified"}:
            deal.doc_status = "Verified"
        elif "Rejected" in statuses:
            deal.doc_status = "Rejected"
        else:
            deal.doc_status = "Pending"

    db.commit()
    db.refresh(document)
    return document