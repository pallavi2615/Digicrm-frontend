"""Banxx Personal Loan endpoints and platform-wide manual lender directory."""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.core.deps import get_current_user
from app.db.database import get_db
from app.models.user import User
from app.models.fintech import LoanApplication, Lender
from app.models.banxx import BanxxLeadMapping, BanxxLenderOffer, PlatformLender
from app.schemas.banxx import BanxxPersonalLoanSubmit, PlatformLenderCreate, PlatformLenderResponse
from app.services.banxx_client import BanxxClient
from app.services.banxx_service import submit_personal_loan, sync_personal_loan_offers, sync_personal_loan_summary
from app.routes.fintech_common_routes import check_module_access

router = APIRouter(tags=["Fintech - Banxx Lenders"])


def require_platform_superadmin(user: User):
    """Adapt this predicate if your User model uses a different SuperAdmin field/role."""
    role = str(getattr(user, "role", "") or "").lower().replace("-", "_")
    is_superadmin = bool(getattr(user, "is_superadmin", False) or getattr(user, "isSuperAdmin", False))
    if not (is_superadmin or role in {"superadmin", "platform_superadmin"}):
        raise HTTPException(403, "Only DigiCRM platform SuperAdmin can manage platform lenders")


def _loan_or_404(db: Session, loan_id: int, tenant_id: int):
    loan = db.query(LoanApplication).filter(LoanApplication.id == loan_id,
        LoanApplication.tenant_id == tenant_id).first()
    if not loan:
        raise HTTPException(404, "Loan application not found")
    return loan


def _mapping_or_404(db: Session, loan_id: int, tenant_id: int):
    mapping = db.query(BanxxLeadMapping).filter_by(loan_id=loan_id, tenant_id=tenant_id).first()
    if not mapping:
        raise HTTPException(404, "No Banxx lead is linked to this loan application")
    return mapping


@router.get("/lenders/unified")
def unified_lender_directory(
    loan_id: Optional[int] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db), user: User = Depends(get_current_user),
):
    """Returns platform manual lenders plus Banxx offers for a selected loan (when supplied)."""
    check_module_access(db, user, "lenders")
    q = db.query(PlatformLender).filter(PlatformLender.is_active.is_(True))
    if search:
        q = q.filter(PlatformLender.name.ilike(f"%{search}%"))
    platform_manual = q.order_by(PlatformLender.name.asc()).all()
    tenant_manual_q = db.query(Lender).filter(Lender.tenant_id == user.tenant_id, Lender.is_active.is_(True))
    if search:
        tenant_manual_q = tenant_manual_q.filter(Lender.name.ilike(f"%{search}%"))
    tenant_manual = tenant_manual_q.order_by(Lender.name.asc()).all()
    offers = []
    if loan_id is not None:
        _loan_or_404(db, loan_id, user.tenant_id)
        offers = db.query(BanxxLenderOffer).filter(
            BanxxLenderOffer.tenant_id == user.tenant_id,
            BanxxLenderOffer.loan_id == loan_id,
        ).order_by(BanxxLenderOffer.is_unmatched.asc(), BanxxLenderOffer.lender_name.asc()).all()
    return {"platform_lenders": platform_manual, "tenant_lenders": tenant_manual, "banxx_offers": offers}


@router.post("/lenders/platform", response_model=PlatformLenderResponse, status_code=201)
def create_platform_lender(payload: PlatformLenderCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    require_platform_superadmin(user)
    code = payload.short_code.strip().upper()
    if db.query(PlatformLender.id).filter(PlatformLender.short_code == code).first():
        raise HTTPException(409, "A platform lender with this short_code already exists")
    lender = PlatformLender(**payload.model_dump(exclude={"short_code"}), short_code=code, created_by=user.id)
    db.add(lender); db.commit(); db.refresh(lender)
    return lender


@router.get("/lenders/platform")
def list_platform_lenders(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    check_module_access(db, user, "lenders")
    return db.query(PlatformLender).order_by(PlatformLender.name.asc()).all()


@router.patch("/lenders/platform/{lender_id}/toggle-active", response_model=PlatformLenderResponse)
def toggle_platform_lender(lender_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    require_platform_superadmin(user)
    lender = db.query(PlatformLender).filter_by(id=lender_id).first()
    if not lender:
        raise HTTPException(404, "Platform lender not found")
    lender.is_active = not lender.is_active
    db.commit(); db.refresh(lender)
    return lender


@router.post("/loans/{loan_id}/banxx/personal/submit")
async def submit_loan_to_banxx(loan_id: int, payload: BanxxPersonalLoanSubmit,
    db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    check_module_access(db, user, "lenders")
    loan = _loan_or_404(db, loan_id, user.tenant_id)
    # The request explicitly carries customer consent date and originating IP.
    mapping = await submit_personal_loan(db, loan, user.tenant_id, user.id, payload.model_dump())
    offers = []
    if payload.wait_for_all_offers == 1:
        offers = db.query(BanxxLenderOffer).filter_by(mapping_id=mapping.id).all()
    return {"mapping_id": mapping.id, "provider_lead_id": mapping.provider_lead_id,
            "message": "Personal loan lead submitted to Banxx", "offers": offers}


@router.post("/loans/{loan_id}/banxx/personal/offers/refresh")
async def refresh_banxx_offers(loan_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    check_module_access(db, user, "lenders")
    _loan_or_404(db, loan_id, user.tenant_id)
    mapping = _mapping_or_404(db, loan_id, user.tenant_id)
    offers = await sync_personal_loan_offers(db, mapping)
    return {"mapping_id": mapping.id, "offers_count": len(offers), "offers": offers}


@router.post("/loans/{loan_id}/banxx/personal/summary/refresh")
async def refresh_banxx_summary(loan_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    check_module_access(db, user, "lenders")
    _loan_or_404(db, loan_id, user.tenant_id)
    mapping = _mapping_or_404(db, loan_id, user.tenant_id)
    summary = await sync_personal_loan_summary(db, mapping)
    return {"provider_lead_id": summary.provider_lead_id, "offers_total": summary.offers_total,
            "min_mpr": summary.min_mpr, "max_mpr": summary.max_mpr,
            "redirection_url": summary.redirection_url}


@router.get("/loans/{loan_id}/banxx/personal/offers")
def list_banxx_offers(loan_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    check_module_access(db, user, "lenders")
    _loan_or_404(db, loan_id, user.tenant_id)
    mapping = _mapping_or_404(db, loan_id, user.tenant_id)
    offers = db.query(BanxxLenderOffer).filter_by(mapping_id=mapping.id).order_by(
        BanxxLenderOffer.is_unmatched.asc(), BanxxLenderOffer.lender_name.asc()).all()
    return {"mapping_id": mapping.id, "provider_lead_id": mapping.provider_lead_id, "offers": offers}
