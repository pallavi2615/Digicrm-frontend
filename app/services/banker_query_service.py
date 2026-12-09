"""Shared query lifecycle, notification and private document helpers."""
from datetime import datetime, timedelta, timezone
from pathlib import PurePosixPath
from urllib.parse import quote
from fastapi import HTTPException, Response
from app.models.bank_login import BankLoginQuery, BankQueryHistory, BankQueryDocument
from app.models.notification import Notification
from app.models.user import User

MAX_FILE = 10 * 1024 * 1024
MAX_TOTAL = 15 * 1024 * 1024
TYPES = {"pdf": ("application/pdf", b"%PDF"), "png": ("image/png", b"\x89PNG\r\n\x1a\n"),
         "jpg": ("image/jpeg", b"\xff\xd8\xff"), "jpeg": ("image/jpeg", b"\xff\xd8\xff")}


def now():
    return datetime.now(timezone.utc)


def event(db, q, action, message=None, actor=None):
    db.add(BankQueryHistory(query_id=q.id, action=action, message=message, created_by=actor))


def recipient_id(db, bank, loan, preferred=None):
    for uid in dict.fromkeys([preferred, loan.agent_id, bank.created_by]):
        if uid and db.query(User.id).filter_by(id=uid, tenant_id=loan.tenant_id, status="active").first():
            return uid
    fallback = db.query(User.id).filter(User.tenant_id == loan.tenant_id, User.status == "active", User.role.in_(["admin", "owner", "tenant_admin", "manager", "super_admin", "superadmin"])).order_by(User.id).first()
    return fallback[0] if fallback else None


def notify(db, bank, loan, q, title, message):
    uid = recipient_id(db, bank, loan, q.assigned_to if q else None)
    if uid:
        db.add(Notification(user_id=uid, tenant_id=loan.tenant_id, type="banker_query", title=title,
                            message=message, entity_type="loan", entity_id=loan.id,
                            extra_data={"query_id": q.id if q else None, "bank_login_id": bank.id}))
    return bool(uid)


def schedule(q):
    q.next_reminder_at = max(now(), q.due_at - timedelta(days=1))
    q.last_reminder_at = None


def create_query(db, bank, loan, question, actor=None, due_at=None, priority="medium", assigned_to=None, source="manual"):
    if bank.status == "draft":
        raise HTTPException(409, "Submit the bank application before recording queries")
    q = BankLoginQuery(bank_login_id=bank.id, question=question, created_by=actor, status="pending", priority=priority,
                       assigned_to=assigned_to or recipient_id(db, bank, loan, actor), due_at=due_at or now()+timedelta(days=2), source=source)
    schedule(q)
    db.add(q); db.flush()
    event(db, q, "created", question, actor)
    notify(db, bank, loan, q, "New banker query", f"Application {loan.application_number}: a new bank query needs attention.")
    return q


def resolve(db, q, resolution, actor):
    if q.status == "resolved":
        raise HTTPException(409, "Query already resolved")
    q.status = "resolved"; q.resolution = resolution; q.resolved_by = actor; q.resolved_at = now(); q.next_reminder_at = None
    event(db, q, "resolved", resolution, actor)


def reopen(db, q, reason, actor, due_at=None):
    if q.status != "resolved":
        raise HTTPException(409, "Only resolved queries can be reopened")
    q.status = "reopened"; q.resolved_at = None; q.resolved_by = None; q.resolution = None
    q.due_at = due_at or now()+timedelta(days=2); schedule(q)
    event(db, q, "reopened", reason, actor)


def document(db, name, data, query_id=None, inbound_id=None, actor=None):
    name = PurePosixPath((name or "").replace("\\", "/")).name
    name = "".join(c for c in name if ord(c) >= 32 and ord(c) != 127)[:255]
    ext = name.rsplit(".", 1)[-1].lower()
    if ext not in TYPES or not data or not data.startswith(TYPES[ext][1]):
        raise HTTPException(400, "Only genuine PDF, PNG and JPEG documents are accepted")
    if len(data) > MAX_FILE:
        raise HTTPException(413, "Document exceeds 10 MiB")
    doc = BankQueryDocument(query_id=query_id, inbound_id=inbound_id, file_name=name, content_type=TYPES[ext][0],
                            size=len(data), data=data, uploaded_by=actor)
    db.add(doc); db.flush()
    return doc


def download(doc):
    return Response(doc.data, media_type="application/octet-stream", headers={"Content-Disposition": "attachment; filename*=UTF-8''"+quote(doc.file_name, safe=""), "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store"})


def doc_json(d):
    return {k: getattr(d, k) for k in ("id", "file_name", "size", "content_type", "created_at", "uploaded_by")}


def query_json(q):
    return {k: getattr(q, k) for k in ("id", "question", "resolution", "raised_at", "resolved_at", "status", "priority", "assigned_to", "due_at", "last_reminder_at", "next_reminder_at", "updated_at", "source")}
