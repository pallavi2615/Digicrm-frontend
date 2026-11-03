from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from app.models.tenant_document import DocumentType, DocumentStatus


class TenantDocumentResponse(BaseModel):
    id: int
    tenant_id: Optional[int]
    draft_id: Optional[str]
    document_type: DocumentType
    document_number: Optional[str]
    file_name: str
    file_url: str
    file_size: Optional[int]
    file_type: Optional[str]
    status: DocumentStatus
    verified_by: Optional[int]
    verified_at: Optional[datetime]
    rejection_reason: Optional[str]
    issued_date: Optional[datetime]
    expiry_date: Optional[datetime]
    uploaded_by: Optional[int]
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True


class TenantDocumentVerifyRequest(BaseModel):
    status: DocumentStatus
    rejection_reason: Optional[str] = None
    document_number: Optional[str] = None
    issued_date: Optional[datetime] = None
    expiry_date: Optional[datetime] = None


class TenantDocumentUploadResponse(BaseModel):
    draft_id: Optional[str] = Field( None, description="Draft ID from document upload. Optional — skip document verification if not provided.")
    documents: List[TenantDocumentResponse]