from sqlalchemy import (
    Column, Integer, String, DateTime, ForeignKey, Numeric, Text
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.sql import func
from app.db.database import Base


class VerificationCheck(Base):
    __tablename__ = "verification_checks"

    id              = Column(Integer, primary_key=True, index=True)
    tenant_id       = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), index=True, nullable=False)
    user_id         = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), index=True, nullable=False)

    check_type      = Column(String(30), nullable=False, index=True)
    reference_type  = Column(String(50), nullable=True)
    reference_id    = Column(Integer, nullable=True, index=True)

    input_masked    = Column(String(255), nullable=True)

    status          = Column(String(20), nullable=False, default="pending")
    result          = Column(JSONB, default=dict)
    error_message   = Column(Text, nullable=True)

    cost            = Column(Numeric(10, 2), default=0)
    wallet_txn_id   = Column(Integer, ForeignKey("wallet_transactions.id", ondelete="SET NULL"), nullable=True)

    provider        = Column(String(50), nullable=True)
    provider_ref    = Column(String(255), nullable=True)

    created_at      = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    completed_at    = Column(DateTime(timezone=True), nullable=True)