"""
Real Estate CRM — buyer portal HTTP routes.

Exposes the read-only and self-service endpoints available to buyers.
Every route requires the Buyer role; staff access is explicitly
rejected to prevent accidental data exposure.
"""

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps_re import require_buyer
from app.db.database import get_db
from app.models.user import User
from app.schemas.re_buyer import (
    BuyerDocumentOut,
    BuyerDocumentUploadRequest,
    BuyerPaymentOut,
    BuyerPaymentReportRequest,
    BuyerPortalOut,
)
from app.services import re_buyer_service

router = APIRouter(
    prefix="/buyer",
    tags=["Buyer Portal"],
    dependencies=[Depends(require_buyer)],
)


# ---------------------------------------------------------------------------
# PORTAL
# ---------------------------------------------------------------------------
@router.get(
    "/portal",
    response_model=BuyerPortalOut,
    summary="Return the aggregated buyer portal payload",
)
def get_portal(
    db: Session = Depends(get_db),
    user: User = Depends(require_buyer),
) -> BuyerPortalOut:
    """Return all bookings, payments, and documents belonging to the buyer."""
    return re_buyer_service.get_buyer_portal(db, user)


# ---------------------------------------------------------------------------
# PAYMENTS
# ---------------------------------------------------------------------------
@router.post(
    "/payments/report",
    response_model=BuyerPaymentOut,
    summary="Report a payment against a milestone",
)
def report_payment(
    payload: BuyerPaymentReportRequest,
    db: Session = Depends(get_db),
    user: User = Depends(require_buyer),
) -> BuyerPaymentOut:
    """
    Record a buyer-reported payment. A manager confirms the payment from
    the main CRM before the paid amount is updated.
    """
    return re_buyer_service.report_payment(
        db,
        user,
        payment_id=payload.payment_id,
        amount=payload.amount,
        reference=payload.reference,
    )


# ---------------------------------------------------------------------------
# DOCUMENTS
# ---------------------------------------------------------------------------
@router.post(
    "/documents/upload",
    response_model=BuyerDocumentOut,
    status_code=status.HTTP_201_CREATED,
    summary="Upload a document against a booking",
)
def upload_document(
    payload: BuyerDocumentUploadRequest,
    db: Session = Depends(get_db),
    user: User = Depends(require_buyer),
) -> BuyerDocumentOut:
    """
    Upload a document (e.g. PAN, Aadhaar) against a booking. The
    document is stored as Pending until a manager verifies it.
    """
    return re_buyer_service.upload_document(
        db,
        user,
        deal_id=payload.deal_id,
        doc_type=payload.doc_type,
        file_url=payload.file_url,
        file_name=payload.file_name,
        file_size=payload.file_size,
    )