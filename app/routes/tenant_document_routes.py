import os
import uuid
import shutil
from pathlib import Path
from fastapi import (
    APIRouter, Depends, HTTPException, UploadFile, File, Form
)
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timezone

from app.db.database import get_db
from app.core.permissions import require_role
from app.core.constants import SUPER_ADMIN_ROLE as SA_CONST
from app.models.user import User
from app.models.tenant_document import (
    TenantDocument, DocumentType, DocumentStatus,
)
from app.schemas.tenant_document import (
    TenantDocumentResponse,
    TenantDocumentVerifyRequest,
    TenantDocumentUploadResponse,
)

router = APIRouter(prefix="/tenant-documents", tags=["Tenant Documents"])

UPLOAD_DIR = Path("uploads/tenant_documents")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_TYPES = {
    "image/jpeg", "image/png", "image/webp",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}
MAX_SIZE = 10 * 1024 * 1024  # 10 MB


# ════════════════════════════════════════════════════════════
# UPLOAD DOCUMENT
# ════════════════════════════════════════════════════════════
@router.post("/upload", response_model=TenantDocumentResponse)
async def upload_document(
    document_type: DocumentType = Form(...),
    document_number: Optional[str] = Form(None),
    draft_id: Optional[str] = Form(None),   # agar already draft hai
    file: UploadFile = File(...),
    user: User = Depends(require_role(SA_CONST)),
    db: Session = Depends(get_db),
):
    """SuperAdmin document upload kare (tenant create se pehle)."""
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(400, f"File type '{file.content_type}' not allowed")

    contents = await file.read()
    if len(contents) > MAX_SIZE:
        raise HTTPException(400, "File too large (max 10 MB)")

    # Generate draft_id agar nahi hai (multiple documents ko group karne ke liye)
    if not draft_id:
        draft_id = f"draft_{uuid.uuid4().hex[:16]}"

    ext = os.path.splitext(file.filename or "")[1].lower()
    unique_name = f"{draft_id}_{document_type.value}_{uuid.uuid4().hex[:8]}{ext}"
    file_path = UPLOAD_DIR / unique_name

    with file_path.open("wb") as f:
        f.write(contents)

    doc = TenantDocument(
        draft_id=draft_id,
        tenant_id=None,   # tenant baad mein link hoga
        document_type=document_type,
        document_number=document_number,
        file_name=file.filename,
        file_url=f"/uploads/tenant_documents/{unique_name}",
        file_size=len(contents),
        file_type=file.content_type,
        status=DocumentStatus.PENDING,
        uploaded_by=user.id,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    return doc


# ════════════════════════════════════════════════════════════
# GET DOCUMENTS BY DRAFT_ID
# ════════════════════════════════════════════════════════════
@router.get("/draft/{draft_id}", response_model=TenantDocumentUploadResponse)
def get_draft_documents(
    draft_id: str,
    user: User = Depends(require_role(SA_CONST)),
    db: Session = Depends(get_db),
):
    docs = (
        db.query(TenantDocument)
        .filter(TenantDocument.draft_id == draft_id)
        .order_by(TenantDocument.created_at)
        .all()
    )
    return TenantDocumentUploadResponse(draft_id=draft_id, documents=docs)


# ════════════════════════════════════════════════════════════
# VERIFY / REJECT DOCUMENT
# ════════════════════════════════════════════════════════════
@router.patch("/{document_id}/verify", response_model=TenantDocumentResponse)
def verify_document(
    document_id: int,
    payload: TenantDocumentVerifyRequest,
    user: User = Depends(require_role(SA_CONST)),
    db: Session = Depends(get_db),
):
    doc = db.query(TenantDocument).filter(TenantDocument.id == document_id).first()
    if not doc:
        raise HTTPException(404, "Document not found")

    doc.status = payload.status
    doc.verified_by = user.id
    doc.verified_at = datetime.now(timezone.utc)

    if payload.status == DocumentStatus.REJECTED:
        if not payload.rejection_reason:
            raise HTTPException(400, "Rejection reason required")
        doc.rejection_reason = payload.rejection_reason
    else:
        doc.rejection_reason = None

    if payload.document_number:
        doc.document_number = payload.document_number
    if payload.issued_date:
        doc.issued_date = payload.issued_date
    if payload.expiry_date:
        doc.expiry_date = payload.expiry_date

    db.commit()
    db.refresh(doc)
    return doc


# ════════════════════════════════════════════════════════════
# DELETE DOCUMENT
# ════════════════════════════════════════════════════════════
@router.delete("/{document_id}", status_code=204)
def delete_document(
    document_id: int,
    user: User = Depends(require_role(SA_CONST)),
    db: Session = Depends(get_db),
):
    doc = db.query(TenantDocument).filter(TenantDocument.id == document_id).first()
    if not doc:
        raise HTTPException(404, "Document not found")

    file_path = Path(doc.file_url.lstrip("/"))
    if file_path.exists():
        file_path.unlink()

    db.delete(doc)
    db.commit()
    return None


# ════════════════════════════════════════════════════════════
# GET DOCUMENTS BY TENANT_ID (after creation)
# ════════════════════════════════════════════════════════════
@router.get("/tenant/{tenant_id}", response_model=List[TenantDocumentResponse])
def get_tenant_documents(
    tenant_id: int,
    user: User = Depends(require_role(SA_CONST)),
    db: Session = Depends(get_db),
):
    docs = (
        db.query(TenantDocument)
        .filter(TenantDocument.tenant_id == tenant_id)
        .order_by(TenantDocument.created_at)
        .all()
    )
    return docs