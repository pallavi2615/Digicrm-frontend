# from sqlalchemy import (
#     Column, Integer, String, DateTime, ForeignKey, Numeric, Text
# )
# from sqlalchemy.sql import func
# from app.db.database import Base


# class Wallet(Base):
#     """One wallet per user. Tracks current balance."""
#     __tablename__ = "wallets"

#     id          = Column(Integer, primary_key=True, index=True)
#     user_id     = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
#     tenant_id   = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), index=True)
#     balance     = Column(Numeric(14, 2), default=0, nullable=False)         # available balance
#     allocated   = Column(Numeric(14, 2), default=0, nullable=False)         # total received from parent
#     spent       = Column(Numeric(14, 2), default=0, nullable=False)         # total spent (API calls, etc.)
#     currency    = Column(String(10), default="INR", nullable=False)
#     is_active   = Column(Integer, default=1)                                 # 1=active, 0=disabled
#     created_at  = Column(DateTime(timezone=True), server_default=func.now())
#     updated_at  = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


# class WalletTransaction(Base):
#     """Every allocation, deduction, or refund is logged here."""
#     __tablename__ = "wallet_transactions"

#     id              = Column(Integer, primary_key=True, index=True)
#     tenant_id       = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), index=True, nullable=False)
#     from_user_id    = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)   # NULL = system/topup
#     to_user_id      = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=False, index=True)
#     amount          = Column(Numeric(14, 2), nullable=False)
#     transaction_type = Column(String(30), nullable=False, index=True)
#     # transaction_type values:
#     #   "allocate"     — parent → child
#     #   "spend"        — user consumed for API call
#     #   "refund"       — spent refunded back
#     #   "topup"        — superadmin → admin
#     #   "revoke"       — balance pulled back
#     balance_after   = Column(Numeric(14, 2), nullable=False)    # snapshot for auditing
#     reference_type  = Column(String(50), nullable=True)         # "pan_check", "manual", etc.
#     reference_id    = Column(Integer, nullable=True)
#     notes           = Column(Text, nullable=True)
#     created_at      = Column(DateTime(timezone=True), server_default=func.now(), index=True)






from sqlalchemy import (
    Column, Integer, String, DateTime, ForeignKey, Numeric, Text
)
from sqlalchemy.sql import func
from app.db.database import Base


class Wallet(Base):
    __tablename__ = "wallets"

    id          = Column(Integer, primary_key=True, index=True)
    user_id     = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    tenant_id   = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), index=True)
    balance     = Column(Numeric(14, 2), default=0, nullable=False)
    allocated   = Column(Numeric(14, 2), default=0, nullable=False)
    spent       = Column(Numeric(14, 2), default=0, nullable=False)
    currency    = Column(String(10), default="INR", nullable=False)
    is_active   = Column(Integer, default=1)
    created_at  = Column(DateTime(timezone=True), server_default=func.now())
    updated_at  = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class WalletTransaction(Base):
    __tablename__ = "wallet_transactions"

    id                = Column(Integer, primary_key=True, index=True)
    tenant_id         = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), index=True, nullable=False)
    from_user_id      = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    to_user_id        = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=False, index=True)
    amount            = Column(Numeric(14, 2), nullable=False)
    transaction_type  = Column(String(30), nullable=False, index=True)
    balance_after     = Column(Numeric(14, 2), nullable=False)
    reference_type    = Column(String(50), nullable=True)
    reference_id      = Column(Integer, nullable=True)
    notes             = Column(Text, nullable=True)
    created_at        = Column(DateTime(timezone=True), server_default=func.now(), index=True)