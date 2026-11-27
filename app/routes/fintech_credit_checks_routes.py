# app/api/v1/fintech/credit_checks.py
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.routes.fintech_common_routes import (
    check_feature_access, check_module_access, get_tenant_lead_or_404, get_tenant_loan_or_404,
    is_privileged, scope_loans,
)
from app.core.deps import get_current_user
from app.db.database import get_db
from app.models.fintech import CreditCheck, LoanApplication
from app.models.user import User
from app.schemas.fintech import (
    CreditCheckCreate, CreditCheckRefresh, CreditCheckResponse, CreditCheckResult,
)
from app.services.credit_check_service import pull_credit_check
from app.services.fintech_workflow import score_band

router = APIRouter()


def _execute(db: Session, user: User, *, bureau: str, loan: Optional[LoanApplication],
             lead_id: Optional[int], pan: str, name: Optional[str], dob, phone: Optional[str]) -> CreditCheck:
    # Wallet charge + real bureau call + CreditCheck row live in credit_check_service
    return pull_credit_check(
        db, user, bureau=bureau, loan=loan, lead_id=lead_id,
        pan=pan, name=name, dob=dob, phone=phone,
    )


@router.post("/credit-checks", response_model=CreditCheckResponse, status_code=201)
def trigger_credit_check(payload: CreditCheckCreate, db: Session = Depends(get_db),
                         user: User = Depends(get_current_user)):
    """Trigger bureau check on a loan (preferred) or directly on a lead (pass pan + applicant_name)."""
    check_feature_access(db, user, "credit_checks", "create")
    loan = get_tenant_loan_or_404(db, payload.loan_id, user) if payload.loan_id else None
    lead_id = payload.lead_id or (loan.lead_id if loan else None)
    if payload.lead_id:
        get_tenant_lead_or_404(db, payload.lead_id, user.tenant_id)

    pan = payload.pan or (loan.applicant_pan if loan else None)
    if not pan:
        raise HTTPException(400, "PAN is required to run a bureau check")
    check = _execute(
        db, user, bureau=payload.bureau_name, loan=loan, lead_id=lead_id, pan=pan,
        name=payload.applicant_name or (loan.applicant_name if loan else None),
        dob=payload.applicant_dob or (loan.applicant_dob if loan else None),
        phone=payload.applicant_phone or (loan.applicant_phone if loan else None),
    )
    db.commit()
    db.refresh(check)
    return check


@router.post("/credit-checks/{check_id}/refresh", response_model=CreditCheckResponse, status_code=201)
def refresh_credit_check(check_id: int, payload: CreditCheckRefresh, db: Session = Depends(get_db),
                         user: User = Depends(get_current_user)):
    """Re-pull the report; creates a NEW record so score history is preserved."""
    check_feature_access(db, user, "credit_checks", "create")
    old = db.query(CreditCheck).filter(
        CreditCheck.id == check_id, CreditCheck.tenant_id == user.tenant_id).first()
    if not old:
        raise HTTPException(404, "Credit check not found")
    if not old.loan_id:
        raise HTTPException(400, "Refresh is supported for loan-linked checks only")
    loan = get_tenant_loan_or_404(db, old.loan_id, user)
    if not loan.applicant_pan:
        raise HTTPException(400, "Applicant PAN missing on the loan")
    check = _execute(db, user, bureau=old.bureau_name or "CIBIL", loan=loan, lead_id=old.lead_id,
                     pan=loan.applicant_pan, name=loan.applicant_name, dob=loan.applicant_dob,
                     phone=loan.applicant_phone)
    db.commit()
    db.refresh(check)
    return check


@router.get("/credit-checks", response_model=List[CreditCheckResponse])
def list_credit_checks(
    loan_id: Optional[int] = Query(None),
    lead_id: Optional[int] = Query(None),
    bureau: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    check_module_access(db, user, "credit_checks")
    q = db.query(CreditCheck).filter(CreditCheck.tenant_id == user.tenant_id)
    if loan_id:
        get_tenant_loan_or_404(db, loan_id, user)
        q = q.filter(CreditCheck.loan_id == loan_id)
    else:   # agents see only checks of their own loans (or ones they pulled on leads)
        visible = scope_loans(db.query(LoanApplication.id).filter(
            LoanApplication.tenant_id == user.tenant_id), user).scalar_subquery()
        if not is_privileged(user):
            q = q.filter((CreditCheck.loan_id.in_(visible)) | (CreditCheck.fetched_by == user.id))
    if lead_id:
        q = q.filter(CreditCheck.lead_id == lead_id)
    if bureau:
        q = q.filter(CreditCheck.bureau_name == bureau)
    return q.order_by(desc(CreditCheck.fetched_at)).offset(skip).limit(limit).all()


@router.patch("/credit-checks/{check_id}/result", response_model=CreditCheckResponse)
def update_credit_check_result(check_id: int, payload: CreditCheckResult, db: Session = Depends(get_db),
                               user: User = Depends(get_current_user)):
    """Manual entry of a score obtained outside the system."""
    check_feature_access(db, user, "credit_checks", "edit")
    check = db.query(CreditCheck).filter(
        CreditCheck.id == check_id, CreditCheck.tenant_id == user.tenant_id).first()
    if not check:
        raise HTTPException(404, "Credit check not found")
    loan = get_tenant_loan_or_404(db, check.loan_id, user) if check.loan_id else None
    check.cibil_score = payload.cibil_score
    check.score_band, check.risk_category = score_band(payload.cibil_score)
    check.report_url = payload.report_url or check.report_url
    check.enquiries_last_6m = payload.enquiries_last_6m
    check.active_loans = payload.active_loans
    check.overdue_amount = payload.overdue_amount
    if payload.notes:
        check.notes = payload.notes
    if loan:
        loan.cibil_score = payload.cibil_score
    db.commit()
    db.refresh(check)
    return check