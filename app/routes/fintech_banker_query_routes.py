"""Bank-specific query history, responses, documents and manual email review."""
from datetime import datetime
from typing import Literal
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, File, UploadFile
from pydantic import BaseModel, Field, ConfigDict, field_validator, EmailStr
from sqlalchemy.orm import Session
from app.core.deps import get_current_user
from app.db.database import get_db
from app.models.bank_login import BankLogin, BankLoginQuery, BankQueryHistory, BankQueryDocument, BankerInboundEmail
from app.models.fintech import BankerEmail, LoanStage
from app.models.user import User
from app.routes.fintech_bank_login_routes import access, get_row, rows, BASE
from app.routes.fintech_common_routes import is_privileged, check_feature_access
from app.routes.fintech_banker_email_routes import banker_address
from app.services.banker_email import build_message, deliver_message
from app.services.banker_query_service import (now, event, create_query, reopen, schedule, query_json, document, doc_json, download, MAX_FILE, MAX_TOTAL, notify)
from app.services.banker_inbound_email import attach_inbound

router = APIRouter(tags=["Banker queries"])
Q = BASE + "/{bank_id}/queries"
L = "/loans/{loan_id}/banker-queries"
I = L + "/inbox"


class Note(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    message: str = Field(min_length=1, max_length=15000)


class Reopen(Note):
    due_at: datetime | None = None
    @field_validator("due_at")
    @classmethod
    def aware(cls, v):
        if v is not None and v.utcoffset() is None: raise ValueError("Deadline needs a timezone")
        return v


class Update(BaseModel):
    model_config = ConfigDict(extra="forbid")
    priority: Literal["low", "medium", "high"]
    due_at: datetime
    assigned_to: int = Field(gt=0)
    @field_validator("due_at")
    @classmethod
    def aware(cls, v):
        if v.utcoffset() is None: raise ValueError("Deadline needs a timezone")
        return v


class Send(Note):
    recipient: EmailStr
    request_id: UUID
    document_ids: list[int] = Field(default_factory=list, max_length=20)
    confirmed: bool = False


class Review(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    action: Literal["create", "attach", "dismiss"]
    bank_id: int | None = None
    query_id: int | None = None
    question: str | None = Field(None, max_length=5000)
    note: str | None = Field(None, max_length=5000)


def get_query(db, user, loan_id, bank_id, query_id, edit=False):
    loan = access(db, user, loan_id, "edit" if edit else None)
    bank, lender = get_row(db, user, loan_id, bank_id, lock=edit)
    statement = db.query(BankLoginQuery).filter_by(id=query_id, bank_login_id=bank.id)
    if edit: statement = statement.with_for_update()
    q = statement.first()
    if not q: raise HTTPException(404, "Query not found")
    return loan, bank, lender, q


def mail_json(db, m):
    return {**{k: getattr(m, k) for k in ("id", "bank_login_id", "query_id", "sender", "subject", "body", "classification", "status", "note", "received_at")},
            "documents": [doc_json(d) for d in db.query(BankQueryDocument).filter_by(inbound_id=m.id).order_by(BankQueryDocument.id).all()]}


def query_detail(db, q):
    return {**query_json(q), "history": [{k: getattr(h,k) for k in ("id", "action", "message", "created_by", "created_at")} for h in db.query(BankQueryHistory).filter_by(query_id=q.id).order_by(BankQueryHistory.id).all()],
            "documents": [doc_json(d) for d in db.query(BankQueryDocument).filter_by(query_id=q.id).order_by(BankQueryDocument.id).all()]}


def eligible_users(db, loan):
    from sqlalchemy import or_
    return db.query(User).filter(User.tenant_id == loan.tenant_id, User.status == "active", or_(User.id == loan.agent_id, User.role.in_(["admin", "owner", "manager", "tenant_admin", "super_admin", "superadmin"]))).order_by(User.full_name).all()


@router.get(L)
def list_queries(loan_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    loan = access(db, user, loan_id)
    try:
        check_feature_access(db,user,"loans","edit"); can_edit = True
    except HTTPException as exc:
        if exc.status_code != 403: raise
        can_edit = False
    try:
        check_feature_access(db,user,"loans","submit"); can_send = can_edit
    except HTTPException as exc:
        if exc.status_code != 403: raise
        can_send = False
    banks = []
    for b, lender in rows(db,user,loan_id).order_by(BankLogin.id).all():
        banks.append({"id":b.id,"name":lender.name,"status":b.status,"recipient":banker_address(lender,b),"queries":[query_json(q) for q in db.query(BankLoginQuery).filter_by(bank_login_id=b.id).order_by(BankLoginQuery.id.desc()).all()]})
    return {"banks":banks,"can_edit":can_edit,"can_send":can_send,"can_review_unmatched":is_privileged(user) and can_edit,"assignees":[{"id":u.id,"name":u.full_name} for u in eligible_users(db,loan)]}


@router.get(Q)
def bank_queries(loan_id:int, bank_id:int, db:Session=Depends(get_db), user:User=Depends(get_current_user)):
    access(db,user,loan_id); bank,_=get_row(db,user,loan_id,bank_id)
    return [query_json(q) for q in db.query(BankLoginQuery).filter_by(bank_login_id=bank.id).order_by(BankLoginQuery.id.desc()).all()]


@router.get(Q+"/{query_id}")
def detail(loan_id:int,bank_id:int,query_id:int,db:Session=Depends(get_db),user:User=Depends(get_current_user)):
    *_,q=get_query(db,user,loan_id,bank_id,query_id)
    return query_detail(db,q)


@router.get(Q+"/{query_id}/history")
def history(loan_id:int,bank_id:int,query_id:int,db:Session=Depends(get_db),user:User=Depends(get_current_user)):
    *_,q=get_query(db,user,loan_id,bank_id,query_id)
    return query_detail(db,q)["history"]


@router.patch(Q+"/{query_id}")
def update(loan_id:int,bank_id:int,query_id:int,payload:Update,db:Session=Depends(get_db),user:User=Depends(get_current_user)):
    loan,bank,_,q=get_query(db,user,loan_id,bank_id,query_id,True)
    if q.status == "resolved": raise HTTPException(409,"Reopen this query before editing")
    if payload.assigned_to not in {u.id for u in eligible_users(db,loan)}: raise HTTPException(400,"Assignee cannot access this loan")
    previous=f"Priority: {q.priority}; deadline: {q.due_at}; assignee: {q.assigned_to}"
    for k,v in payload.model_dump().items(): setattr(q,k,v)
    schedule(q); event(db,q,"updated",previous+f" → Priority: {q.priority}; deadline: {q.due_at}; assignee: {q.assigned_to}",user.id)
    db.commit(); db.refresh(q); return query_json(q)


@router.post(Q+"/{query_id}/responses")
def record_response(loan_id:int,bank_id:int,query_id:int,payload:Note,db:Session=Depends(get_db),user:User=Depends(get_current_user)):
    *_,q=get_query(db,user,loan_id,bank_id,query_id,True)
    event(db,q,"response_recorded",payload.message,user.id); db.commit(); return {"ok":True}


@router.patch(Q+"/{query_id}/reopen")
def reopen_query(loan_id:int,bank_id:int,query_id:int,payload:Reopen,db:Session=Depends(get_db),user:User=Depends(get_current_user)):
    loan,bank,_,q=get_query(db,user,loan_id,bank_id,query_id,True)
    reopen(db,q,payload.message,user.id,payload.due_at)
    notify(db,bank,loan,q,"Banker query reopened",f"Application {loan.application_number}: query #{q.id} reopened.")
    db.commit(); db.refresh(q); return query_json(q)


@router.post(Q+"/{query_id}/documents",status_code=201)
def upload(loan_id:int,bank_id:int,query_id:int,file:UploadFile=File(...),db:Session=Depends(get_db),user:User=Depends(get_current_user)):
    *_,q=get_query(db,user,loan_id,bank_id,query_id,True)
    data=file.file.read(MAX_FILE+1)
    d=document(db,file.filename,data,query_id=q.id,actor=user.id)
    event(db,q,"document_uploaded",d.file_name,user.id); db.commit(); db.refresh(d); return doc_json(d)


@router.get(Q+"/{query_id}/documents/{doc_id}/download")
def download_query(loan_id:int,bank_id:int,query_id:int,doc_id:int,db:Session=Depends(get_db),user:User=Depends(get_current_user)):
    *_,q=get_query(db,user,loan_id,bank_id,query_id)
    d=db.query(BankQueryDocument).filter_by(id=doc_id,query_id=q.id).first()
    if not d: raise HTTPException(404,"Document not found")
    return download(d)


@router.post(Q+"/{query_id}/send",status_code=201)
def send_response(loan_id:int,bank_id:int,query_id:int,payload:Send,db:Session=Depends(get_db),user:User=Depends(get_current_user)):
    loan,bank,lender,q=get_query(db,user,loan_id,bank_id,query_id,True)
    check_feature_access(db,user,"loans","submit")
    if not payload.confirmed: raise HTTPException(400,"Confirm document sharing and recipient")
    existing=db.query(BankerEmail).filter_by(tenant_id=user.tenant_id,loan_id=loan_id,request_id=str(payload.request_id)).first()
    if existing:
        if existing.query_id!=q.id: raise HTTPException(409,"Request ID already used")
        return {"id":existing.id,"status":existing.status,"error":existing.error}
    recipient=banker_address(lender,bank)
    if not recipient or not lender.is_active or bank.status in ("draft","rejected","withdrawn") or loan.stage in (LoanStage.REJECTED,LoanStage.DISBURSED): raise HTTPException(409,"Bank is unavailable for email")
    if recipient != str(payload.recipient): raise HTTPException(409,"Banker email changed; reload and confirm the new recipient")
    if len(set(payload.document_ids))!=len(payload.document_ids): raise HTTPException(400,"Duplicate documents")
    docs=db.query(BankQueryDocument).filter(BankQueryDocument.query_id==q.id,BankQueryDocument.id.in_(payload.document_ids)).all()
    if len(docs)!=len(payload.document_ids): raise HTTPException(404,"Document not found in this query")
    if sum(d.size for d in docs)>MAX_TOTAL: raise HTTPException(413,"Attachments exceed 15 MiB")
    subject=f"Loan {loan.application_number} - Query #{q.id} response"[:250]
    message=build_message(recipient,subject,payload.message,[(d.file_name,d.content_type,d.data) for d in docs], tenant_id=user.tenant_id)
    latest=db.query(BankerInboundEmail).filter_by(bank_login_id=bank.id,query_id=q.id,sender=recipient.lower()).order_by(BankerInboundEmail.id.desc()).first()
    if latest and latest.message_id and len(latest.message_id)<255 and '\r' not in latest.message_id and '\n' not in latest.message_id:
        message["In-Reply-To"]=latest.message_id; message["References"]=latest.message_id
    row=BankerEmail(tenant_id=user.tenant_id,loan_id=loan_id,lender_id=lender.id,lender_name=lender.name,recipient=recipient,subject=subject,body=payload.message,attachments=[{"id":d.id,"file_name":d.file_name,"size":d.size,"source":"query"} for d in docs],sender_id=user.id,sender_name=user.full_name,status="sending",request_id=str(payload.request_id),message_id=message["Message-ID"],query_id=q.id)
    db.add(row); db.flush(); event(db,q,"email_queued",f"To: {recipient}\n{payload.message}\nAttachments: {', '.join(d.file_name for d in docs) or 'None'}",user.id); db.commit()
    result,error=deliver_message(message,recipient)
    row.status=result; row.error=error
    if result=="sent": row.sent_at=now()
    event(db,q,"email_"+result,error or "SMTP accepted the message",user.id); db.commit(); return {"id":row.id,"status":result,"error":error}


def get_mail(db,user,loan_id,mail_id,edit=False):
    access(db,user,loan_id,"edit" if edit else None)
    stmt=db.query(BankerInboundEmail).filter_by(id=mail_id,tenant_id=user.tenant_id)
    if edit: stmt=stmt.with_for_update()
    m=stmt.first()
    if not m: raise HTTPException(404,"Email not found")
    if m.bank_login_id: get_row(db,user,loan_id,m.bank_login_id)
    elif not is_privileged(user): raise HTTPException(404,"Email not found")
    return m


@router.get(I)
def inbox(loan_id:int,include_unmatched:bool=False,db:Session=Depends(get_db),user:User=Depends(get_current_user)):
    access(db,user,loan_id)
    ids=[b.id for b,_ in rows(db,user,loan_id).all()]
    from sqlalchemy import or_
    condition=BankerInboundEmail.bank_login_id.in_(ids)
    if include_unmatched:
        if not is_privileged(user): raise HTTPException(403,"Unmatched inbox requires manager access")
        condition=or_(condition,(BankerInboundEmail.bank_login_id.is_(None)) & (BankerInboundEmail.status=="review"))
    result=db.query(BankerInboundEmail).filter(BankerInboundEmail.tenant_id==user.tenant_id,condition).order_by(BankerInboundEmail.id.desc()).limit(100).all()
    return [mail_json(db,m) for m in result]


@router.get(I+"/{mail_id}/documents/{doc_id}/download")
def download_inbound(loan_id:int,mail_id:int,doc_id:int,db:Session=Depends(get_db),user:User=Depends(get_current_user)):
    m=get_mail(db,user,loan_id,mail_id)
    d=db.query(BankQueryDocument).filter_by(id=doc_id,inbound_id=m.id).first()
    if not d: raise HTTPException(404,"Document not found")
    return download(d)


@router.post(I+"/{mail_id}/review")
def review(loan_id:int,mail_id:int,payload:Review,db:Session=Depends(get_db),user:User=Depends(get_current_user)):
    m=get_mail(db,user,loan_id,mail_id,True)
    if m.status!="review": raise HTTPException(409,"Email already reviewed")
    if payload.action=="dismiss":
        if not payload.note: raise HTTPException(400,"Record a review note")
        m.status="dismissed"; m.note=f"{m.note or ''}\nReviewed by #{user.id}: {payload.note}"; db.commit(); return {"ok":True}
    bank_id=m.bank_login_id or payload.bank_id
    if not bank_id or (m.bank_login_id and payload.bank_id and m.bank_login_id!=payload.bank_id): raise HTTPException(400,"Choose the correct bank application")
    loan=access(db,user,loan_id,"edit"); bank,_=get_row(db,user,loan_id,bank_id,lock=True)
    if bank.status=="draft": raise HTTPException(409,"Bank application is not submitted")
    if payload.action=="create":
        if not payload.question: raise HTTPException(400,"Enter the extracted query")
        q=create_query(db,bank,loan,payload.question,user.id,source="email")
    else:
        q=db.query(BankLoginQuery).filter_by(id=payload.query_id,bank_login_id=bank.id).with_for_update().first()
        if not q: raise HTTPException(404,"Query not found")
    m.bank_login_id=bank.id; attach_inbound(db,m,q); m.note=f"{m.note or ''}\nLinked by #{user.id}"; db.commit(); return {"query_id":q.id}
