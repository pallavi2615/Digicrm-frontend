from sqlalchemy import (
    Column, Integer, String, Text, DateTime,
    ForeignKey, Boolean, Numeric, Index
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.db.database import Base
import uuid


class PayoutAccount(Base):
    __tablename__ = "payout_accounts"

    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(
        Integer,
        ForeignKey("tenants.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )

    uuid = Column(
        UUID(as_uuid=True),
        unique=True,
        nullable=False,
        default=uuid.uuid4,
        index=True,
    )

    # Ownership
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    affiliate_id = Column(
        UUID(as_uuid=True),
        ForeignKey("affiliates.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    # Bank details
    holder_name = Column(String(255), nullable=False)
    bank_name = Column(String(255))
    account_number = Column(String(50))
    ifsc = Column(String(20))
    upi_id = Column(String(100))

    # Money
    balance = Column(Numeric(14, 2), default=0, nullable=False)

    # Flags
    is_demo = Column(Boolean, default=True, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)

    # Meta
    created_at = Column(DateTime, server_default=func.now(), index=True)
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    # Relationships
    transfers = relationship(
        "PayoutTransfer",
        back_populates="account",
        cascade="all, delete-orphan",
        order_by="desc(PayoutTransfer.created_at)",
    )

    __table_args__ = (
        Index("ix_payout_accounts_tenant_user", "tenant_id", "user_id"),
    )


class PayoutTransfer(Base):
    __tablename__ = "payout_transfers"

    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(
        Integer,
        ForeignKey("tenants.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )

    uuid = Column(
        UUID(as_uuid=True),
        unique=True,
        nullable=False,
        default=uuid.uuid4,
        index=True,
    )

    account_id = Column(
        Integer,
        ForeignKey("payout_accounts.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )

    # Money
    amount = Column(Numeric(14, 2), nullable=False)

    # Reference
    utr = Column(String(100), index=True)
    note = Column(Text, default="Manual transfer")

    # Who did it
    created_by = Column(
        Integer,
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )

    # Meta
    created_at = Column(DateTime, server_default=func.now(), index=True)

    # Relationship
    account = relationship("PayoutAccount", back_populates="transfers")

    __table_args__ = (
        Index("ix_payout_transfers_account_created", "account_id", "created_at"),
    )