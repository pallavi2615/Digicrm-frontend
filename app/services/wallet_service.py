"""
Wallet service — hierarchical allocation with full audit trail.

Includes:
- Allocate (parent → child)
- Spend (user → provider + auto-deduct from ancestors)
- Refund (on failure)
- Full transaction audit
- SuperAdmin platform-wide spend tracking
"""

import logging
from decimal import Decimal
from typing import Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models.user import User
from app.models.wallet import Wallet, WalletTransaction
from app.core.constants import (
    SUPER_ADMIN_ROLE, ADMIN_ROLE, MANAGER_ROLE, EXECUTIVE_ROLE,
)

logger = logging.getLogger(__name__)


# ════════════════════════════════════════════════════════════
# HELPERS
# ════════════════════════════════════════════════════════════

def _get_or_create_wallet(db: Session, user: User) -> Wallet:
    """Get wallet or create if missing."""
    wallet = db.query(Wallet).filter(Wallet.user_id == user.id).first()
    if wallet:
        return wallet

    wallet = Wallet(
        user_id=user.id,
        tenant_id=user.tenant_id,
        balance=Decimal("0"),
        allocated=Decimal("0"),
        spent=Decimal("0"),
        currency="INR",
    )
    if db.info.get("superadmin_read_only"):
        # A read-only view must not initialize a customer's wallet.
        wallet.id = 0
        wallet.is_active = 1
        return wallet
    db.add(wallet)
    db.flush()
    return wallet


def _log_transaction(
    db, tenant_id, to_user_id, amount, transaction_type, balance_after,
    from_user_id=None, reference_type=None, reference_id=None, notes=None,
) -> WalletTransaction:
    """Create audit log entry."""
    txn = WalletTransaction(
        tenant_id=tenant_id,
        from_user_id=from_user_id,
        to_user_id=to_user_id,
        amount=amount,
        transaction_type=transaction_type,
        balance_after=balance_after,
        reference_type=reference_type,
        reference_id=reference_id,
        notes=notes,
    )
    db.add(txn)
    return txn


def _get_top_superadmin(db: Session, exclude_user_id: int = None) -> Optional[User]:
    """
    Get the platform's top-level SuperAdmin.
    Returns None if the excluded user IS the SuperAdmin.
    """
    query = db.query(User).filter(User.role == SUPER_ADMIN_ROLE)
    if exclude_user_id:
        query = query.filter(User.id != exclude_user_id)
    return query.first()


def _validate_allocation_permission(db, actor: User, target: User) -> None:
    """Role-based allocation validation."""
    if actor.role == SUPER_ADMIN_ROLE:
        return

    if actor.role == EXECUTIVE_ROLE:
        raise HTTPException(403, "Executives cannot allocate wallet")

    if actor.tenant_id != target.tenant_id:
        raise HTTPException(403, "Cannot allocate to a user in another tenant")

    if actor.role == ADMIN_ROLE:
        if target.role not in (MANAGER_ROLE, EXECUTIVE_ROLE):
            raise HTTPException(403, "Admin can only allocate to manager/executive")
        return

    if actor.role == MANAGER_ROLE:
        if target.role != EXECUTIVE_ROLE:
            raise HTTPException(403, "Managers can only allocate to executives")
        if target.manager_id != actor.id and getattr(target, "invited_by", None) != actor.id:
            raise HTTPException(403, "You can only allocate to your own team")
        return

    raise HTTPException(403, f"Unknown role: {actor.role}")


# ════════════════════════════════════════════════════════════
# ALLOCATE
# ════════════════════════════════════════════════════════════

def allocate(
    db, actor: User, to_user_id: int, amount: float, notes: Optional[str] = None,
) -> WalletTransaction:
    """Allocate wallet balance from actor to target user."""
    amt = Decimal(str(amount))
    if amt <= 0:
        raise HTTPException(400, "Amount must be greater than zero")

    target = db.query(User).filter(User.id == to_user_id).first()
    if not target:
        raise HTTPException(404, "Target user not found")

    _validate_allocation_permission(db, actor, target)

    actor_wallet = _get_or_create_wallet(db, actor)
    target_wallet = _get_or_create_wallet(db, target)

    if actor_wallet.balance < amt:
        raise HTTPException(
            400,
            f"Insufficient wallet balance. Available: ₹{actor_wallet.balance}",
        )

    actor_wallet.balance -= amt
    target_wallet.balance += amt
    target_wallet.allocated += amt

    txn = _log_transaction(
        db,
        tenant_id=target.tenant_id or actor.tenant_id,
        from_user_id=actor.id,
        to_user_id=target.id,
        amount=amt,
        transaction_type="allocate",
        balance_after=target_wallet.balance,
        notes=notes,
    )
    db.flush()
    return txn


# ════════════════════════════════════════════════════════════
# SPEND
# ════════════════════════════════════════════════════════════

def spend(
    db, user: User, amount: float, reference_type: str,
    reference_id: Optional[int] = None, notes: Optional[str] = None,
) -> WalletTransaction:
    """
    Deduct wallet for a verification call.

    Flow:
    1. Deduct from user's wallet
    2. Walk up manager chain, deduct from each ancestor
    3. SuperAdmin (top-level) only tracks 'spent', balance unchanged
    """
    amt = Decimal(str(amount))
    if amt <= 0:
        raise HTTPException(400, "Amount must be greater than zero")

    wallet = _get_or_create_wallet(db, user)

    if wallet.balance < amt:
        raise HTTPException(
            400,
            f"Insufficient wallet balance. Available: ₹{wallet.balance}, Required: ₹{amt}",
        )

    # ─── Step 1: Deduct from user ─────────────────────────
    wallet.balance -= amt
    wallet.spent += amt

    txn = _log_transaction(
        db,
        tenant_id=user.tenant_id,
        from_user_id=user.id,
        to_user_id=user.id,
        amount=amt,
        transaction_type="spend",
        balance_after=wallet.balance,
        reference_type=reference_type,
        reference_id=reference_id,
        notes=notes,
    )

    # ─── Step 2: Deduct from ancestors ────────────────────
    ancestor = (
        db.query(User).filter(User.id == user.manager_id).first()
        if user.manager_id else None
    )
    visited = set()

    while ancestor and ancestor.id not in visited:
        visited.add(ancestor.id)
        anc_wallet = _get_or_create_wallet(db, ancestor)

        if ancestor.role == SUPER_ADMIN_ROLE:
            # SuperAdmin: track spent only, no balance deduction
            anc_wallet.spent += amt
            _log_transaction(
                db,
                tenant_id=ancestor.tenant_id,
                from_user_id=ancestor.id,
                to_user_id=ancestor.id,
                amount=amt,
                transaction_type="spend",
                balance_after=anc_wallet.balance,
                reference_type=reference_type,
                reference_id=reference_id,
                notes=f"Platform tracking (chain) — {user.email}",
            )
        else:
            # Regular ancestor: deduct balance + spent
            if anc_wallet.balance >= amt:
                anc_wallet.balance -= amt
                anc_wallet.spent += amt
                _log_transaction(
                    db,
                    tenant_id=ancestor.tenant_id,
                    from_user_id=ancestor.id,
                    to_user_id=ancestor.id,
                    amount=amt,
                    transaction_type="spend",
                    balance_after=anc_wallet.balance,
                    reference_type=reference_type,
                    reference_id=reference_id,
                    notes="Auto-deduct (child spent)",
                )

        ancestor = (
            db.query(User).filter(User.id == ancestor.manager_id).first()
            if ancestor.manager_id else None
        )

    # ─── Step 3: Ensure top-level SuperAdmin is tracked ───
    # This handles the case where SuperAdmin is NOT in the manager chain
    sa = _get_top_superadmin(db, exclude_user_id=user.id)

    if sa and sa.id not in visited:
        sa_wallet = _get_or_create_wallet(db, sa)
        sa_wallet.spent += amt

        _log_transaction(
            db,
            tenant_id=sa.tenant_id,
            from_user_id=sa.id,
            to_user_id=sa.id,
            amount=amt,
            transaction_type="spend",
            balance_after=sa_wallet.balance,
            reference_type=reference_type,
            reference_id=reference_id,
            notes=f"Platform tracking — {user.email} used {reference_type}",
        )
        logger.info(
            "SuperAdmin %s spent +₹%.2f (from %s)",
            sa.email, float(amt), user.email,
        )

    db.flush()
    return txn


# ════════════════════════════════════════════════════════════
# REFUND
# ════════════════════════════════════════════════════════════

def refund(
    db, user: User, amount: float, reference_type: str,
    reference_id: Optional[int] = None, notes: Optional[str] = None,
) -> WalletTransaction:
    """
    Refund wallet on provider failure.

    Flow:
    1. Refund to user's wallet
    2. Walk up manager chain, refund each ancestor
    3. SuperAdmin: only track spent reversal, balance unchanged
    """
    amt = Decimal(str(amount))
    if amt <= 0:
        raise HTTPException(400, "Refund amount must be > 0")

    wallet = _get_or_create_wallet(db, user)
    wallet.balance += amt
    # Prevent spent from going negative
    new_spent = wallet.spent - amt
    wallet.spent = new_spent if new_spent > 0 else Decimal("0")

    txn = _log_transaction(
        db,
        tenant_id=user.tenant_id,
        from_user_id=user.id,
        to_user_id=user.id,
        amount=amt,
        transaction_type="refund",
        balance_after=wallet.balance,
        reference_type=reference_type,
        reference_id=reference_id,
        notes=notes,
    )

    # ─── Ancestors ────────────────────────────────────────
    ancestor = (
        db.query(User).filter(User.id == user.manager_id).first()
        if user.manager_id else None
    )
    visited = set()

    while ancestor and ancestor.id not in visited:
        visited.add(ancestor.id)
        anc_wallet = _get_or_create_wallet(db, ancestor)

        if ancestor.role == SUPER_ADMIN_ROLE:
            # SuperAdmin: only reverse spent
            new_spent = anc_wallet.spent - amt
            anc_wallet.spent = new_spent if new_spent > 0 else Decimal("0")
            _log_transaction(
                db,
                tenant_id=ancestor.tenant_id,
                from_user_id=ancestor.id,
                to_user_id=ancestor.id,
                amount=amt,
                transaction_type="refund",
                balance_after=anc_wallet.balance,
                reference_type=reference_type,
                reference_id=reference_id,
                notes="Platform refund (chain)",
            )
        else:
            anc_wallet.balance += amt
            new_spent = anc_wallet.spent - amt
            anc_wallet.spent = new_spent if new_spent > 0 else Decimal("0")
            _log_transaction(
                db,
                tenant_id=ancestor.tenant_id,
                from_user_id=ancestor.id,
                to_user_id=ancestor.id,
                amount=amt,
                transaction_type="refund",
                balance_after=anc_wallet.balance,
                reference_type=reference_type,
                reference_id=reference_id,
                notes="Auto-refund (child refunded)",
            )

        ancestor = (
            db.query(User).filter(User.id == ancestor.manager_id).first()
            if ancestor.manager_id else None
        )

    # ─── Ensure top-level SuperAdmin is tracked ───────────
    sa = _get_top_superadmin(db, exclude_user_id=user.id)

    if sa and sa.id not in visited:
        sa_wallet = _get_or_create_wallet(db, sa)
        new_spent = sa_wallet.spent - amt
        sa_wallet.spent = new_spent if new_spent > 0 else Decimal("0")

        _log_transaction(
            db,
            tenant_id=sa.tenant_id,
            from_user_id=sa.id,
            to_user_id=sa.id,
            amount=amt,
            transaction_type="refund",
            balance_after=sa_wallet.balance,
            reference_type=reference_type,
            reference_id=reference_id,
            notes=f"Platform refund — {user.email}",
        )
        logger.info(
            "SuperAdmin %s refund -₹%.2f (from %s)",
            sa.email, float(amt), user.email,
        )

    db.flush()
    return txn


# ════════════════════════════════════════════════════════════
# WALLET SUMMARY
# ════════════════════════════════════════════════════════════

def get_wallet_summary(db, user: User) -> dict:
    """Get wallet summary + direct reports totals."""
    wallet = _get_or_create_wallet(db, user)

    children = db.query(User).filter(User.manager_id == user.id).all()
    children_allocated = Decimal("0")
    children_balance = Decimal("0")

    for child in children:
        cw = _get_or_create_wallet(db, child)
        children_allocated += cw.allocated
        children_balance += cw.balance

    return {
        "user_id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "role": user.role,
        "wallet_balance": float(wallet.balance),
        "wallet_allocated": float(wallet.allocated),
        "wallet_spent": float(wallet.spent),
        "currency": wallet.currency,
        "children_allocated": float(children_allocated),
        "children_balance": float(children_balance),
    }