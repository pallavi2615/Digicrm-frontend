from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List, Optional
from uuid import UUID
import logging

from app.db.database import get_db
from app.core.deps import get_current_user
from app.core.permissions import require_role
from app.core.constants import SUPER_ADMIN_ROLE as SA_CONST, ADMIN_ROLE
from app.models.user import User
from app.models.payout import PayoutAccount, PayoutTransfer
from app.schemas.payout import (
    PayoutAccountCreate,
    PayoutAccountUpdate,
    PayoutAccountOut,
    PayoutTransferCreate,
    PayoutTransferOut,
    PayoutDashboardOut,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/payouts", tags=["Payout Accounts"])


# ============================================================
# Helper: role check
# ============================================================
def _is_admin(user: User) -> bool:
    role = getattr(user, "role", None)
    if role is None:
        return False
    role_val = getattr(role, "value", role)
    return role_val in (SA_CONST, ADMIN_ROLE)


# ============================================================
# GET /payouts/accounts
# ============================================================
@router.get("/accounts", response_model=List[PayoutAccountOut])
def list_payout_accounts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    q = db.query(PayoutAccount).filter(
        PayoutAccount.tenant_id == current_user.tenant_id
    )

    if not _is_admin(current_user):
        q = q.filter(PayoutAccount.user_id == current_user.id)

    return (
        q.order_by(desc(PayoutAccount.created_at))
        .offset(skip)
        .limit(limit)
        .all()
    )


# ============================================================
# GET /payouts/accounts/{account_uuid}
# ============================================================
@router.get("/accounts/{account_uuid}", response_model=PayoutAccountOut)
def get_payout_account(
    account_uuid: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    account = (
        db.query(PayoutAccount)
        .filter(
            PayoutAccount.uuid == account_uuid,
            PayoutAccount.tenant_id == current_user.tenant_id,
        )
        .first()
    )
    if not account:
        raise HTTPException(status_code=404, detail="Payout account not found")

    if not _is_admin(current_user) and account.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not allowed")

    return account


# ============================================================
# POST /payouts/accounts
# ============================================================
@router.post(
    "/accounts",
    response_model=PayoutAccountOut,
    status_code=status.HTTP_201_CREATED,
)
def create_payout_account(
    payload: PayoutAccountCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Optionally link affiliate if exists
    affiliate_id = None
    try:
        from app.models.lead import Affiliate
        aff = (
            db.query(Affiliate)
            .filter(Affiliate.user_id == current_user.id)
            .first()
        )
        affiliate_id = aff.uuid if aff else None
    except Exception:
        affiliate_id = None

    account = PayoutAccount(
        tenant_id=current_user.tenant_id,
        user_id=current_user.id,
        affiliate_id=affiliate_id,
        holder_name=payload.holder_name,
        bank_name=payload.bank_name,
        account_number=payload.account_number,
        ifsc=payload.ifsc,
        upi_id=payload.upi_id,
        balance=0,
        is_demo=True,
        is_active=True,
    )
    db.add(account)
    db.commit()
    db.refresh(account)

    logger.info(
        "Created payout account %s (uuid=%s) for user %s",
        account.id, account.uuid, current_user.id,
    )
    return account


# ============================================================
# PATCH /payouts/accounts/{account_uuid}
# ============================================================
@router.patch("/accounts/{account_uuid}", response_model=PayoutAccountOut)
def update_payout_account(
    account_uuid: UUID,
    payload: PayoutAccountUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    account = (
        db.query(PayoutAccount)
        .filter(
            PayoutAccount.uuid == account_uuid,
            PayoutAccount.tenant_id == current_user.tenant_id,
        )
        .first()
    )
    if not account:
        raise HTTPException(404, "Payout account not found")

    if not _is_admin(current_user) and account.user_id != current_user.id:
        raise HTTPException(403, "Not allowed")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(account, field, value)

    db.commit()
    db.refresh(account)
    return account


# ============================================================
# DELETE /payouts/accounts/{account_uuid}
# ============================================================
@router.delete(
    "/accounts/{account_uuid}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_payout_account(
    account_uuid: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    account = (
        db.query(PayoutAccount)
        .filter(
            PayoutAccount.uuid == account_uuid,
            PayoutAccount.tenant_id == current_user.tenant_id,
        )
        .first()
    )
    if not account:
        raise HTTPException(404, "Payout account not found")

    if not _is_admin(current_user) and account.user_id != current_user.id:
        raise HTTPException(403, "Not allowed")

    db.delete(account)
    db.commit()
    return None


# ============================================================
# GET /payouts/transfers
# ============================================================
@router.get("/transfers", response_model=List[PayoutTransferOut])
def list_payout_transfers(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    account_id: Optional[int] = Query(None),
    limit: int = Query(50, ge=1, le=200),
):
    q = db.query(PayoutTransfer).filter(
        PayoutTransfer.tenant_id == current_user.tenant_id
    )

    if not _is_admin(current_user):
        q = q.join(PayoutAccount).filter(
            PayoutAccount.user_id == current_user.id
        )

    if account_id:
        q = q.filter(PayoutTransfer.account_id == account_id)

    return q.order_by(desc(PayoutTransfer.created_at)).limit(limit).all()


# ============================================================
# POST /payouts/transfers  (send money)
# ============================================================
@router.post(
    "/transfers",
    response_model=PayoutTransferOut,
    status_code=status.HTTP_201_CREATED,
)
def create_payout_transfer(
    payload: PayoutTransferCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    account = (
        db.query(PayoutAccount)
        .filter(
            PayoutAccount.id == payload.account_id,
            PayoutAccount.tenant_id == current_user.tenant_id,
        )
        .first()
    )
    if not account:
        raise HTTPException(404, "Payout account not found")

    if not _is_admin(current_user) and account.user_id != current_user.id:
        raise HTTPException(403, "Not allowed to send from this account")

    transfer = PayoutTransfer(
        tenant_id=current_user.tenant_id,
        account_id=account.id,
        amount=payload.amount,
        utr=payload.utr,
        note=payload.note or "Manual transfer",
        created_by=current_user.id,
    )
    db.add(transfer)

    # Update balance (also handled by DB trigger if you add it)
    account.balance = (account.balance or 0) + payload.amount

    db.commit()
    db.refresh(transfer)

    logger.info(
        "Payout transfer %s (uuid=%s) of %s → account %s",
        transfer.id, transfer.uuid, payload.amount, account.id,
    )
    return transfer


# ============================================================
# GET /payouts/dashboard  → both lists in one call
# ============================================================
@router.get("/dashboard", response_model=PayoutDashboardOut)
def payout_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    admin = _is_admin(current_user)
    tenant_id = current_user.tenant_id

    acc_q = db.query(PayoutAccount).filter(PayoutAccount.tenant_id == tenant_id)
    if not admin:
        acc_q = acc_q.filter(PayoutAccount.user_id == current_user.id)
    accounts = acc_q.order_by(desc(PayoutAccount.created_at)).all()

    tr_q = db.query(PayoutTransfer).filter(PayoutTransfer.tenant_id == tenant_id)
    if not admin:
        tr_q = tr_q.join(PayoutAccount).filter(
            PayoutAccount.user_id == current_user.id
        )
    transfers = tr_q.order_by(desc(PayoutTransfer.created_at)).limit(50).all()

    return {"accounts": accounts, "transfers": transfers}


# ============================================================
# ADMIN ONLY: all transfers across tenants
# ============================================================
@router.get(
    "/admin/transfers",
    response_model=List[PayoutTransferOut],
    dependencies=[Depends(require_role(SA_CONST))],
)
def admin_list_all_transfers(
    db: Session = Depends(get_db),
    limit: int = Query(100, ge=1, le=500),
):
    return (
        db.query(PayoutTransfer)
        .order_by(desc(PayoutTransfer.created_at))
        .limit(limit)
        .all()
    )