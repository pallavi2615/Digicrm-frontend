from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import Optional

from app.db.database import get_db
from app.core.deps import get_current_user
from app.core.scoping import scope_query, ensure_can_view
from app.models.user import User
from app.models.digiverify import VerificationCheck
from app.schemas.digiverify import (
    PANCheckRequest, AadhaarCheckRequest, GSTINCheckRequest,
    BankCheckRequest, CreditBureauRequest,
    VerificationCheckOut, CheckResponse, RecentChecksResponse,
    WalletBalanceOut,
)
from app.services import digiverify_service, wallet_service

router = APIRouter(prefix="/digiverify", tags=["DigiVerify"])
OWNER_FIELD = "user_id"


def _build_response(db: Session, check: VerificationCheck, user: User) -> CheckResponse:
    wallet = wallet_service._get_or_create_wallet(db, user)
    return CheckResponse(
        success=check.status == "success",
        check=VerificationCheckOut.model_validate(check),
        wallet_balance_after=float(wallet.balance),
        message=(
            "Verification successful" if check.status == "success"
            else check.error_message or f"Verification {check.status}"
        ),
    )


@router.post("/pan", response_model=CheckResponse)
def check_pan(payload: PANCheckRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not user.tenant_id:
        raise HTTPException(400, "User has no tenant")
    pan = payload.pan.strip().upper()
    if len(pan) != 10 or not pan.isalnum():
        raise HTTPException(400, "Invalid PAN format")
    masked = digiverify_service._mask_pan(pan)
    try:
        check = digiverify_service.run_check(
            db, user, check_type="pan",
            payload={"pan": pan, "name": payload.name},
            input_masked=masked,
            reference_type=payload.reference_type, reference_id=payload.reference_id,
        )
        db.commit()
        db.refresh(check)
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(500, f"Verification failed: {str(e)}")
    return _build_response(db, check, user)


@router.post("/aadhaar", response_model=CheckResponse)
def check_aadhaar(payload: AadhaarCheckRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not user.tenant_id:
        raise HTTPException(400, "User has no tenant")
    digits = "".join(filter(str.isdigit, payload.aadhaar))
    if len(digits) != 12:
        raise HTTPException(400, "Invalid Aadhaar (12 digits)")
    masked = digiverify_service._mask_aadhaar(digits)
    try:
        check = digiverify_service.run_check(
            db, user, check_type="aadhaar",
            payload={"aadhaar": digits},
            input_masked=masked,
            reference_type=payload.reference_type, reference_id=payload.reference_id,
        )
        db.commit()
        db.refresh(check)
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(500, f"Verification failed: {str(e)}")
    return _build_response(db, check, user)


@router.post("/gstin", response_model=CheckResponse)
def check_gstin(payload: GSTINCheckRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not user.tenant_id:
        raise HTTPException(400, "User has no tenant")
    gstin = payload.gstin.strip().upper()
    if len(gstin) != 15:
        raise HTTPException(400, "Invalid GSTIN (15 chars)")
    try:
        check = digiverify_service.run_check(
            db, user, check_type="gstin",
            payload={"gstin": gstin},
            input_masked=gstin,
            reference_type=payload.reference_type, reference_id=payload.reference_id,
        )
        db.commit()
        db.refresh(check)
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(500, f"Verification failed: {str(e)}")
    return _build_response(db, check, user)


@router.post("/bank", response_model=CheckResponse)
def check_bank(payload: BankCheckRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not user.tenant_id:
        raise HTTPException(400, "User has no tenant")
    ifsc = payload.ifsc.strip().upper()
    if len(ifsc) != 11:
        raise HTTPException(400, "Invalid IFSC (11 chars)")
    masked = digiverify_service._mask_account(payload.account_number)
    try:
        check = digiverify_service.run_check(
            db, user, check_type="bank",
            payload={"account_number": payload.account_number, "ifsc": ifsc},
            input_masked=masked,
            reference_type=payload.reference_type, reference_id=payload.reference_id,
        )
        db.commit()
        db.refresh(check)
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(500, f"Verification failed: {str(e)}")
    return _build_response(db, check, user)


@router.post("/credit-bureau", response_model=CheckResponse)
def check_credit_bureau(payload: CreditBureauRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not user.tenant_id:
        raise HTTPException(400, "User has no tenant")
    masked_pan = digiverify_service._mask_pan(payload.pan)
    try:
        check = digiverify_service.run_check(
            db, user, check_type="credit_bureau",
            payload={"pan": payload.pan.upper(), "name": payload.name, "mobile": payload.mobile},
            input_masked=masked_pan,
            reference_type=payload.reference_type, reference_id=payload.reference_id,
        )
        db.commit()
        db.refresh(check)
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(500, f"Verification failed: {str(e)}")
    return _build_response(db, check, user)


@router.get("/checks", response_model=RecentChecksResponse)
def list_checks(
    check_type: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    limit: int = Query(50, ge=1, le=200),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = scope_query(db.query(VerificationCheck), user, db, owner_field=OWNER_FIELD)
    if check_type:
        query = query.filter(VerificationCheck.check_type == check_type)
    if status:
        query = query.filter(VerificationCheck.status == status)
    checks = query.order_by(desc(VerificationCheck.created_at)).limit(limit).all()
    return RecentChecksResponse(
        checks=[VerificationCheckOut.model_validate(c) for c in checks],
        total=len(checks),
    )


@router.get("/checks/{check_id}", response_model=VerificationCheckOut)
def get_check(check_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    check = db.query(VerificationCheck).filter(VerificationCheck.id == check_id).first()
    if not check:
        raise HTTPException(404, "Check not found")
    ensure_can_view(user, check, db, owner_field=OWNER_FIELD)
    return VerificationCheckOut.model_validate(check)


@router.get("/wallet", response_model=WalletBalanceOut)
def get_wallet(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    wallet = wallet_service._get_or_create_wallet(db, user)
    db.commit()
    return WalletBalanceOut(balance=float(wallet.balance), currency=wallet.currency)


@router.get("/pricing")
def get_pricing(user: User = Depends(get_current_user)):
    return {
        "currency": "INR",
        "checks": {k: float(v) for k, v in digiverify_service.CHECK_COSTS.items()},
    }