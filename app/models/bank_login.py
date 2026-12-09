"""Independent lender submissions for an existing master loan file."""
from sqlalchemy import Column, Date, DateTime, Float, ForeignKey, Integer, String, Text, UniqueConstraint, Index, BigInteger, LargeBinary, CheckConstraint
from sqlalchemy.sql import func
from sqlalchemy.orm import deferred
from app.db.database import Base


class BankLogin(Base):
    __tablename__ = "loan_bank_logins"
    __table_args__ = (
        UniqueConstraint("loan_id", "lender_id", name="uq_loan_bank_login"),
        UniqueConstraint("tenant_id", "lender_id", "bank_application_number", name="uq_bank_application_reference"),
    )
    id = Column(Integer, primary_key=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False, index=True)
    loan_id = Column(Integer, ForeignKey("loan_applications.id", ondelete="CASCADE"), nullable=False, index=True)
    lender_id = Column(Integer, ForeignKey("lenders.id", ondelete="RESTRICT"), nullable=False, index=True)
    login_date = Column(Date, nullable=False)
    bank_application_number = Column(String(100))
    banker_name = Column(String(100))
    banker_email = Column(String(150))
    banker_phone = Column(String(30))
    status = Column(String(24), nullable=False, default="draft")
    sanction_date = Column(Date)
    sanctioned_amount = Column(Float)
    interest_rate = Column(Float)
    tenure_months = Column(Integer)
    processing_fee = Column(Float)
    rejection_date = Column(Date)
    rejection_reason = Column(Text)
    notes = Column(Text)
    created_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"))
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now())


class BankLoginQuery(Base):
    __tablename__ = "loan_bank_login_queries"
    id = Column(Integer, primary_key=True)
    bank_login_id = Column(Integer, ForeignKey("loan_bank_logins.id", ondelete="CASCADE"), nullable=False, index=True)
    question = Column(Text, nullable=False)
    resolution = Column(Text)
    raised_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    resolved_at = Column(DateTime(timezone=True))
    created_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"))
    resolved_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"))

    status = Column(String(16), nullable=False, default="pending", server_default="pending")
    priority = Column(String(12), nullable=False, default="medium", server_default="medium")
    assigned_to = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"))
    due_at = Column(DateTime(timezone=True))
    next_reminder_at = Column(DateTime(timezone=True), index=True)
    last_reminder_at = Column(DateTime(timezone=True))
    updated_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now())
    source = Column(String(16), nullable=False, default="manual", server_default="manual")


class BankerInboundEmail(Base):
    __tablename__ = "banker_inbound_emails"
    __table_args__ = (UniqueConstraint("tenant_id", "mailbox_key", "uid_validity", "uid", name="uq_banker_inbound_uid"),
                      UniqueConstraint("tenant_id", "mailbox_key", "dedup_key", name="uq_banker_inbound_dedup"))
    id = Column(Integer, primary_key=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False, index=True)
    bank_login_id = Column(Integer, ForeignKey("loan_bank_logins.id", ondelete="SET NULL"), index=True)
    query_id = Column(Integer, ForeignKey("loan_bank_login_queries.id", ondelete="SET NULL"))
    mailbox_key = Column(String(64), nullable=False)
    uid_validity = Column(String(32), nullable=False)
    uid = Column(String(32), nullable=False)
    dedup_key = Column(String(64), nullable=False)
    message_id = Column(String(998))
    sender = Column(String(254), nullable=False)
    subject = Column(Text, nullable=False)
    body = Column(Text, nullable=False)
    classification = Column(String(24), nullable=False)
    status = Column(String(24), nullable=False, default="review")
    note = Column(Text)
    received_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())


class BankQueryHistory(Base):
    __tablename__ = "bank_query_history"
    id = Column(Integer, primary_key=True)
    query_id = Column(Integer, ForeignKey("loan_bank_login_queries.id", ondelete="CASCADE"), nullable=False, index=True)
    action = Column(String(40), nullable=False)
    message = Column(Text)
    created_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"))
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())


class BankQueryDocument(Base):
    __tablename__ = "bank_query_documents"
    __table_args__ = (CheckConstraint("query_id IS NOT NULL OR inbound_id IS NOT NULL", name="ck_bank_query_document_parent"),)
    id = Column(Integer, primary_key=True)
    query_id = Column(Integer, ForeignKey("loan_bank_login_queries.id", ondelete="CASCADE"), index=True)
    inbound_id = Column(Integer, ForeignKey("banker_inbound_emails.id", ondelete="CASCADE"), index=True)
    file_name = Column(String(255), nullable=False)
    content_type = Column(String(100), nullable=False)
    size = Column(Integer, nullable=False)
    data = deferred(Column(LargeBinary, nullable=False))
    uploaded_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"))
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())


class BankerMailboxCursor(Base):
    __tablename__ = "banker_mailbox_cursors"
    tenant_id = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), primary_key=True)
    mailbox_key = Column(String(64), primary_key=True)
    uid_validity = Column(String(32), nullable=False)
    last_uid = Column(BigInteger, nullable=False, default=0)
