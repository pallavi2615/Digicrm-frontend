# # app/api/v1/fintech/kyc.py
# import mimetypes
# import os
# from typing import List, Optional

# from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile
# from fastapi.responses import FileResponse
# from sqlalchemy import desc
# from sqlalchemy.orm import Session

# from app.routes.fintech_common_routes import (
#     check_feature_access, check_module_access, get_tenant_loan_or_404, save_upload, scope_loans, stored_path,
# )
# from app.core.deps import get_current_user
# from app.db.database import get_db
# from app.models.fintech import DocStatus, DocType, KYCDocument, LoanApplication, LoanStage
# from app.models.user import User
# from app.schemas.fintech import KYCListItem, KYCUploadResponse, KYCVerifyRequest
# from app.services.fintech_workflow import document_checklist, utc_now

# router = APIRouter()
# KYC_DIR = "kyc"


# def _get_doc(db: Session, doc_id: int, user: User) -> KYCDocument:
#     doc = db.query(KYCDocument).filter(
#         KYCDocument.id == doc_id, KYCDocument.tenant_id == user.tenant_id).first()
#     if not doc:
#         raise HTTPException(404, "Document not found")
#     get_tenant_loan_or_404(db, doc.loan_id, user)     # enforces agent scoping too
#     return doc


# @router.post("/kyc/upload", response_model=KYCUploadResponse, status_code=201)
# async def upload_kyc(
#     loan_id: int = Form(...),
#     doc_type: DocType = Form(...),
#     doc_label: Optional[str] = Form(None),
#     file: UploadFile = File(...),
#     db: Session = Depends(get_db),
#     user: User = Depends(get_current_user),
# ):
#     check_feature_access(db, user, "kyc", "upload")
#     loan = get_tenant_loan_or_404(db, loan_id, user)
#     if loan.stage == LoanStage.DISBURSED:
#         raise HTTPException(409, "Loan already disbursed")
#     unique, size, ext = await save_upload(file, KYC_DIR)
#     doc = KYCDocument(
#         tenant_id=user.tenant_id, loan_id=loan_id, doc_type=doc_type, doc_label=doc_label,
#         file_name=file.filename, file_url=unique, file_size=size, file_type=ext,
#         uploaded_by=user.id, status=DocStatus.PENDING,
#     )
#     db.add(doc)
#     db.commit()
#     db.refresh(doc)
#     return doc


# @router.get("/kyc", response_model=List[KYCListItem])
# def list_kyc(
#     status: Optional[DocStatus] = Query(None),          # /kyc?status=pending  → verification queue
#     doc_type: Optional[DocType] = Query(None),
#     loan_id: Optional[int] = Query(None),
#     skip: int = Query(0, ge=0),
#     limit: int = Query(100, ge=1, le=500),
#     db: Session = Depends(get_db),
#     user: User = Depends(get_current_user),
# ):
#     check_module_access(db, user, "kyc")
#     q = scope_loans(
#         db.query(KYCDocument, LoanApplication.applicant_name, LoanApplication.application_number)
#         .join(LoanApplication, LoanApplication.id == KYCDocument.loan_id)
#         .filter(KYCDocument.tenant_id == user.tenant_id), user)
#     if status:
#         q = q.filter(KYCDocument.status == status)
#     if doc_type:
#         q = q.filter(KYCDocument.doc_type == doc_type)
#     if loan_id:
#         q = q.filter(KYCDocument.loan_id == loan_id)
#     rows = q.order_by(desc(KYCDocument.created_at)).offset(skip).limit(limit).all()
#     out = []
#     for doc, name, app_no in rows:
#         d = KYCUploadResponse.model_validate(doc).model_dump()
#         d.update(applicant_name=name, application_number=app_no)
#         out.append(d)
#     return out


# @router.get("/kyc/loan/{loan_id}", response_model=List[KYCUploadResponse])
# def list_kyc_for_loan(loan_id: int, status: Optional[DocStatus] = Query(None),
#                       db: Session = Depends(get_db), user: User = Depends(get_current_user)):
#     check_module_access(db, user, "kyc")
#     get_tenant_loan_or_404(db, loan_id, user)
#     q = db.query(KYCDocument).filter(KYCDocument.loan_id == loan_id, KYCDocument.tenant_id == user.tenant_id)
#     if status:
#         q = q.filter(KYCDocument.status == status)
#     return q.order_by(desc(KYCDocument.created_at)).all()


# @router.get("/kyc/loan/{loan_id}/checklist")
# def kyc_checklist(loan_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
#     """Which required documents are missing / pending / verified for this applicant."""
#     check_module_access(db, user, "kyc")
#     return document_checklist(db, get_tenant_loan_or_404(db, loan_id, user))


# @router.get("/kyc/{doc_id}", response_model=KYCUploadResponse)
# def get_kyc_doc(doc_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
#     check_module_access(db, user, "kyc")
#     return _get_doc(db, doc_id, user)


# @router.get("/kyc/{doc_id}/download")
# def download_kyc_doc(doc_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
#     check_module_access(db, user, "kyc")
#     doc = _get_doc(db, doc_id, user)
#     path = stored_path(KYC_DIR, doc.file_url or "")
#     if not os.path.isfile(path):
#         raise HTTPException(404, "File not found on disk")
#     media = mimetypes.guess_type(doc.file_name or "")[0] or "application/octet-stream"
#     return FileResponse(path, media_type=media, filename=doc.file_name)


# @router.patch("/kyc/{doc_id}/verify", response_model=KYCUploadResponse)
# def verify_kyc(doc_id: int, payload: KYCVerifyRequest, db: Session = Depends(get_db),
#                user: User = Depends(get_current_user)):
#     check_feature_access(db, user, "kyc", "verify")
#     doc = _get_doc(db, doc_id, user)
#     doc.status = payload.status
#     doc.verified_by = user.id
#     doc.verified_at = utc_now()
#     doc.rejection_reason = payload.rejection_reason if payload.status == DocStatus.REJECTED else None
#     db.commit()
#     db.refresh(doc)
#     return doc


# @router.delete("/kyc/{doc_id}")
# def delete_kyc(doc_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
#     check_feature_access(db, user, "kyc", "delete")
#     doc = _get_doc(db, doc_id, user)
#     loan = get_tenant_loan_or_404(db, doc.loan_id, user)
#     if loan.stage in (LoanStage.SANCTIONED, LoanStage.DISBURSED):
#         raise HTTPException(409, "Documents of a sanctioned/disbursed loan cannot be deleted")
#     path = stored_path(KYC_DIR, doc.file_url or "")
#     db.delete(doc)
#     db.commit()
#     if os.path.isfile(path):
#         try:
#             os.remove(path)
#         except OSError:
#             pass
#     return {"message": "Document deleted"}


# app/api/v1/fintech/kyc.py
import mimetypes
import os
from typing import List, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.routes.fintech_common_routes import (
    check_feature_access, check_module_access, get_tenant_loan_or_404, save_upload, scope_loans, stored_path,
)
from app.core.deps import get_current_user
from app.db.database import get_db
from app.models.fintech import DocStatus, KYCDocument, LoanApplication, LoanStage
from app.models.user import User
from app.schemas.fintech import KYCListItem, KYCUploadResponse, KYCVerifyRequest
from app.services.fintech_workflow import document_checklist, utc_now

router = APIRouter()
KYC_DIR = "kyc"

def _get_doc(db: Session, doc_id: int, user: User) -> KYCDocument:
    doc = db.query(KYCDocument).filter(
        KYCDocument.id == doc_id, KYCDocument.tenant_id == user.tenant_id).first()
    if not doc:
        raise HTTPException(404, "Document not found")
    get_tenant_loan_or_404(db, doc.loan_id, user)     
    return doc

@router.post("/kyc/upload", response_model=KYCUploadResponse, status_code=201)
async def upload_kyc(
    loan_id: int = Form(...),
    doc_type: str = Form(...),
    doc_label: Optional[str] = Form(None),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    check_feature_access(db, user, "kyc", "upload")
    loan = get_tenant_loan_or_404(db, loan_id, user)
    if loan.stage == LoanStage.DISBURSED:
        raise HTTPException(409, "Loan already disbursed")
    unique, size, ext = await save_upload(file, KYC_DIR)
    doc = KYCDocument(
        tenant_id=user.tenant_id, loan_id=loan_id, doc_type=doc_type, doc_label=doc_label,
        file_name=file.filename, file_url=unique, file_size=size, file_type=ext,
        uploaded_by=user.id, status=DocStatus.PENDING,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc

@router.get("/kyc", response_model=List[KYCListItem])
def list_kyc(
    status: Optional[DocStatus] = Query(None),
    doc_type: Optional[str] = Query(None),
    loan_id: Optional[int] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    check_module_access(db, user, "kyc")
    q = scope_loans(
        db.query(KYCDocument, LoanApplication.applicant_name, LoanApplication.application_number)
        .join(LoanApplication, LoanApplication.id == KYCDocument.loan_id)
        .filter(KYCDocument.tenant_id == user.tenant_id), user)
    if status:
        q = q.filter(KYCDocument.status == status)
    if doc_type:
        q = q.filter(KYCDocument.doc_type == doc_type)
    if loan_id:
        q = q.filter(KYCDocument.loan_id == loan_id)
    rows = q.order_by(desc(KYCDocument.created_at)).offset(skip).limit(limit).all()
    out = []
    for doc, name, app_no in rows:
        d = KYCUploadResponse.model_validate(doc).model_dump()
        d.update(applicant_name=name, application_number=app_no)
        out.append(d)
    return out

@router.get("/kyc/loan/{loan_id}", response_model=List[KYCUploadResponse])
def list_kyc_for_loan(loan_id: int, status: Optional[DocStatus] = Query(None),
                      db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    check_module_access(db, user, "kyc")
    get_tenant_loan_or_404(db, loan_id, user)
    q = db.query(KYCDocument).filter(KYCDocument.loan_id == loan_id, KYCDocument.tenant_id == user.tenant_id)
    if status:
        q = q.filter(KYCDocument.status == status)
    return q.order_by(desc(KYCDocument.created_at)).all()

@router.get("/kyc/loan/{loan_id}/checklist")
def kyc_checklist(loan_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    check_module_access(db, user, "kyc")
    return document_checklist(db, get_tenant_loan_or_404(db, loan_id, user))

@router.get("/kyc/{doc_id}", response_model=KYCUploadResponse)
def get_kyc_doc(doc_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    check_module_access(db, user, "kyc")
    return _get_doc(db, doc_id, user)

@router.get("/kyc/{doc_id}/download")
def download_kyc_doc(
    doc_id: int, 
    inline: bool = Query(False), 
    db: Session = Depends(get_db), 
    user: User = Depends(get_current_user)
):
    check_module_access(db, user, "kyc")
    doc = _get_doc(db, doc_id, user)
    path = stored_path(KYC_DIR, doc.file_url or "")
    if not os.path.isfile(path):
        raise HTTPException(404, "File not found on disk")
    media = mimetypes.guess_type(doc.file_name or "")[0] or "application/octet-stream"
    
    if inline:
        return FileResponse(path, media_type=media, headers={"Content-Disposition": "inline"})
    return FileResponse(path, media_type=media, filename=doc.file_name)

@router.patch("/kyc/{doc_id}/verify", response_model=KYCUploadResponse)
def verify_kyc(doc_id: int, payload: KYCVerifyRequest, db: Session = Depends(get_db),
               user: User = Depends(get_current_user)):
    check_feature_access(db, user, "kyc", "verify")
    doc = _get_doc(db, doc_id, user)
    doc.status = payload.status
    doc.verified_by = user.id
    doc.verified_at = utc_now()
    doc.rejection_reason = payload.rejection_reason if payload.status == DocStatus.REJECTED else None
    db.commit()
    db.refresh(doc)
    return doc

@router.delete("/kyc/{doc_id}")
def delete_kyc(doc_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    check_feature_access(db, user, "kyc", "delete")
    doc = _get_doc(db, doc_id, user)
    loan = get_tenant_loan_or_404(db, doc.loan_id, user)
    if loan.stage in (LoanStage.SANCTIONED, LoanStage.DISBURSED):
        raise HTTPException(409, "Documents of a sanctioned/disbursed loan cannot be deleted")
    path = stored_path(KYC_DIR, doc.file_url or "")
    db.delete(doc)
    db.commit()
    if os.path.isfile(path):
        try:
            os.remove(path)
        except OSError:
            pass
    return {"message": "Document deleted"}