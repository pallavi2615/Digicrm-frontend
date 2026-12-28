from sqlalchemy import (
    Column, LargeBinary, BigInteger, Integer, String, Text, DateTime, Date,
    ForeignKey, JSON, Numeric
)
from sqlalchemy.dialects.postgresql import JSONB, UUID   # ← ⭐ ADD THIS LINE
from sqlalchemy.sql import func

from app.db.database import Base
import uuid


class Lead(Base):
    __tablename__ = "leads"

    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), index=True)

    uuid = Column(
        UUID(as_uuid=True),
        unique=True,
        nullable=False,
        default=uuid.uuid4,
        index=True,
    )

    # Basic
    name = Column(String(200))
    email = Column(String(255), unique=True, nullable=True)
    alternate_phone = Column(String(20))
    phone = Column(String(20), index=True)
    company_name = Column(String(255))
    designation = Column(String(150))
    website = Column(String(500))
    industry = Column(String(100))
    country = Column(String(100))
    city = Column(String(100))
    message = Column(Text)
    contact_person = Column(String(255))

    # Classification
    source = Column(String(100), default="webhook")
    status = Column(String(50), default="new", index=True)
    priority = Column(String(20), default="medium", index=True)
    industry_group = Column(String(50))

    # Values
    estimated_value = Column(Numeric(14, 2), default=0)
    expected_close_date = Column(Date)

    # Linking
    company_id = Column(Integer, ForeignKey("companies.id", ondelete="SET NULL"), index=True)
    contact_id = Column(Integer, ForeignKey("contacts.id", ondelete="SET NULL"), index=True)
    assigned_to = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"))

    affiliate_id = Column(
        UUID(as_uuid=True),
        ForeignKey("affiliates.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    followup_sequence_id = Column(
        Integer,
        ForeignKey("followup_sequences.id", ondelete="SET NULL")
    )

    # Meta
    score = Column(Integer, default=0)
    form_version_id = Column(BigInteger, nullable=True)
    custom_fields = Column(JSONB, default={})
    created_at = Column(DateTime, server_default=func.now(), index=True)
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

class LeadNote(Base):
    __tablename__ = "lead_notes"
    id = Column(BigInteger, primary_key=True)
    lead_id = Column(Integer, ForeignKey("leads.id", ondelete="CASCADE"), nullable=False, index=True)
    body = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())


class LeadStageEvent(Base):
    __tablename__ = "lead_stage_events"
    __table_args__ = {"info": {"skip_create": True}}
    id = Column(BigInteger, primary_key=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    lead_id = Column(Integer, ForeignKey("leads.id", ondelete="CASCADE"), nullable=False)
    stage = Column(Text, nullable=False)
    previous_stage = Column(Text)
    remark = Column(Text)
    amount = Column(Numeric(14, 2))
    previous_amount = Column(Numeric(14, 2))
    actor = Column(Text)
    recorded_at = Column(DateTime(timezone=True), server_default=func.now())


class LeadWonFile(Base):
    __tablename__ = "lead_won_files"
    __table_args__ = {"info": {"skip_create": True}}
    id = Column(BigInteger, primary_key=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False)
    lead_id = Column(Integer, ForeignKey("leads.id", ondelete="CASCADE"), nullable=False)
    kind = Column(Text, nullable=False)
    filename = Column(Text, nullable=False)
    mime = Column(Text, nullable=False)
    content = Column(LargeBinary, nullable=False)
    uploaded_by = Column(Integer)
    uploaded_at = Column(DateTime(timezone=True), server_default=func.now())
