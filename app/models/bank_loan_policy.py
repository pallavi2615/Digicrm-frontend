"""Product-level lender policies, independent of negotiated loan terms."""
from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, JSON, String, Text, UniqueConstraint
from sqlalchemy.sql import func
from app.db.database import Base


class BankLoanPolicy(Base):
    __tablename__ = "bank_loan_policies"
    __table_args__ = (UniqueConstraint("tenant_id", "lender_id", "product", name="uq_bank_policy_product"),)

    id = Column(Integer, primary_key=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False, index=True)
    lender_id = Column(Integer, ForeignKey("lenders.id"), nullable=False, index=True)
    product = Column(String(32), nullable=False)
    currency = Column(String(3), nullable=False)
    interest_rate_min = Column(Float, nullable=False)
    interest_rate_max = Column(Float, nullable=False)
    rate_type = Column(String(16), nullable=False)
    processing_fee_pct = Column(Float)
    processing_fee_fixed = Column(Float)
    legal_fee = Column(Float)
    valuation_fee = Column(Float)
    other_charges = Column(Text)
    min_cibil = Column(Integer)
    min_monthly_income = Column(Float)
    min_age = Column(Integer)
    max_age = Column(Integer)
    employment_types = Column(JSON, nullable=False, default=list)
    min_loan_amount = Column(Float)
    max_loan_amount = Column(Float)
    min_tenure_months = Column(Integer)
    max_tenure_months = Column(Integer)
    max_ltv_pct = Column(Float)
    policy_notes = Column(Text)
    source_reference = Column(Text)
    is_active = Column(Boolean, nullable=False, default=True)
    version = Column(Integer, nullable=False, default=1)
    updated_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"))
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now())


class BankLoanPolicyRevision(Base):
    __tablename__ = "bank_loan_policy_revisions"
    __table_args__ = (UniqueConstraint("policy_id", "version", name="uq_bank_policy_revision"),)

    id = Column(Integer, primary_key=True)
    policy_id = Column(Integer, ForeignKey("bank_loan_policies.id", ondelete="CASCADE"), nullable=False, index=True)
    version = Column(Integer, nullable=False)
    snapshot = Column(JSON, nullable=False)
    changed_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"))
    changed_by_name = Column(String(200), nullable=False)
    change_reason = Column(Text, nullable=False)
    changed_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
