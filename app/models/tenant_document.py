from sqlalchemy import (
    Column, Integer, String, Text, DateTime, ForeignKey, Boolean, Enum
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.database import Base
import enum


class DocumentType(str, enum.Enum):
    GST = "gst"
    CIN = "cin"
    PAN = "pan"
    AADHAAR = "aadhaar"
    INCORPORATION = "incorporation"
    TAX_ID = "tax_id"
    OTHER = "other"


class DocumentStatus(str, enum.Enum):
    PENDING = "pending"        # upload ho gaya, verify nahi hua
    VERIFIED = "verified"      # admin ne verify kiya
    REJECTED = "rejected"      # admin ne reject kiya
    EXPIRED = "expired"        # validity khatam


class TenantDocument(Base):
    __tablename__ = "tenant_documents"

    id = Column(Integer, primary_key=True, index=True)

    # ⭐ Tenant se pehle — `tenant_id` nullable hai (document pehle, tenant baad mein)
    tenant_id = Column(Integer, ForeignKey("tenants.id"), nullable=True, index=True)

    # ⭐ Draft ID — jab tenant create nahi hua, tab bhi document trace ho
    draft_id = Column(String(64), nullable=True, index=True)

    document_type = Column(Enum(DocumentType), nullable=False)
    document_number = Column(String(100), nullable=True)   # GST number, CIN number

    file_name = Column(String(255), nullable=False)
    file_url = Column(String(500), nullable=False)
    file_size = Column(Integer, nullable=True)
    file_type = Column(String(100), nullable=True)

    status = Column(
        Enum(DocumentStatus), default=DocumentStatus.PENDING, nullable=False
    )

    # Verification
    verified_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    verified_at = Column(DateTime(timezone=True), nullable=True)
    rejection_reason = Column(Text, nullable=True)

    # Validity
    issued_date = Column(DateTime(timezone=True), nullable=True)
    expiry_date = Column(DateTime(timezone=True), nullable=True)

    # Audit
    uploaded_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    tenant = relationship("Tenant")
    verifier = relationship("User", foreign_keys=[verified_by])
    uploader = relationship("User", foreign_keys=[uploaded_by])