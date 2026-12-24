"""Tenant invitation delivery and durable creator reminders."""
import asyncio
import json
import logging
import os
import smtplib
import ssl
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from email.utils import formataddr
from urllib.parse import urlsplit

from cryptography.fernet import Fernet
from dotenv import dotenv_values
from fastapi import HTTPException
from sqlalchemy import text

from app.db.database import SessionLocal
from app.models.lead import Lead
from app.models.notification import Notification
from app.core.scoping import ensure_can_view_lead

log = logging.getLogger(__name__)
env = {**dotenv_values(".env"), **os.environ}


def utc(value):
    return value.astimezone(timezone.utc).replace(tzinfo=None) if value.tzinfo else value


def prepare(db, user, payload):
    payload.scheduled_at = utc(payload.scheduled_at)
    lead = None
    if payload.lead_id is not None:
        lead = db.query(Lead).filter_by(id=payload.lead_id, tenant_id=user.tenant_id).first()
        if not lead:
            raise HTTPException(404, "Lead not found")
        ensure_can_view_lead(user, lead, db)
    if payload.meeting_type not in ("online", "offline"):
        if payload.remind_minutes is not None:
            raise HTTPException(422, "Choose online or offline")
        return None  # Legacy clients do not request invitations.
    if not lead or payload.remind_minutes is None or not payload.title.strip():
        raise HTTPException(422, "Title, lead and reminder required")
    if not 5 <= (payload.duration_minutes or 0) <= 1440:
        raise HTTPException(422, "Duration must be 5–1440 minutes")
    if payload.scheduled_at - timedelta(minutes=payload.remind_minutes) <= datetime.utcnow():
        raise HTTPException(422, "Choose a future meeting and reminder time")
    if payload.meeting_type == "offline":
        payload.location = (payload.location or "").strip()
        if not 1 <= len(payload.location) <= 255:
            raise HTTPException(422, "Location required (max 255 characters)")
        payload.meeting_link = None
    else:
        payload.location = None
        link = (payload.meeting_link or "").strip()
        try:
            url = urlsplit(link)
            if url.scheme != "https" or not url.hostname or url.username or any(c.isspace() for c in link):
                raise ValueError
        except ValueError:
            raise HTTPException(422, "Enter an HTTPS meeting URL")
        payload.meeting_link = link
    return lead.email or ""


def invite(db, meeting, recipient):
    if not recipient:
        return "missing_email"
    try:
        row = db.execute(text("""
            SELECT settings, credentials_encrypted FROM tenant_communication_integrations
            WHERE tenant_id=:tenant AND provider='smtp' AND is_enabled
              AND connection_status='connected' AND last_verified_at IS NOT NULL
        """), {"tenant": meeting.tenant_id}).first()
        if not row:
            return "unconfigured"
        cipher = Fernet(env["COMMUNICATION_ENCRYPTION_KEY"].strip().encode())
        cfg = {**(row.settings or {}), **json.loads(cipher.decrypt(row.credentials_encrypted.encode()))}
        message = EmailMessage()
        message["From"] = formataddr((cfg.get("from_name") or "", cfg.get("from_email") or cfg["username"]))
        message["To"] = recipient
        message["Subject"] = "Meeting invitation: " + meeting.title
        message.set_content(
            f"{meeting.title}\n{meeting.scheduled_at:%d %b %Y, %H:%M} UTC "
            f"({meeting.duration_minutes} minutes)\n{meeting.location or meeting.meeting_link}\n"
            f"{meeting.description or ''}\nAgenda: {meeting.agenda or ''}"
        )
        mode = (cfg.get("encryption") or "tls").lower().strip()
        if mode not in ("ssl", "smtps", "tls", "starttls", "plain", "none"):
            return "unconfigured"
        ctx = ssl.create_default_context()
        secure = mode in ("ssl", "smtps")
        client = smtplib.SMTP_SSL if secure else smtplib.SMTP
        with client(cfg["host"], int(cfg["port"]), timeout=10,
                    **({"context": ctx} if secure else {})) as smtp:
            if mode in ("tls", "starttls"):
                smtp.starttls(context=ctx)
            smtp.login(cfg["username"], cfg["password"])
            smtp.send_message(message, to_addrs=[recipient])
        return "sent"
    except Exception as exc:
        db.rollback()
        log.warning("Meeting invitation failed (%s)", type(exc).__name__)
        return "failed"


DUE = """
UPDATE meetings m SET reminded_at=timezone('UTC',now())
WHERE m.id IN (
 SELECT id FROM meetings
 WHERE status='scheduled' AND reminded_at IS NULL AND remind_minutes IS NOT NULL
 AND created_by IS NOT NULL
 AND scheduled_at - remind_minutes * interval '1 minute' <= timezone('UTC',now())
 AND scheduled_at + duration_minutes * interval '1 minute' > timezone('UTC',now())
 ORDER BY scheduled_at LIMIT 100 FOR UPDATE SKIP LOCKED
)
RETURNING id,created_by,tenant_id,title,scheduled_at,location,meeting_link
"""


def dispatch():
    with SessionLocal() as db:
        for row in db.execute(text(DUE)):
            db.add(Notification(user_id=row.created_by, tenant_id=row.tenant_id,
                                type="meeting_reminder", title=("Meeting: " + row.title)[:255],
                                message=f"{row.scheduled_at:%d %b %Y %H:%M} UTC · {row.location or row.meeting_link}",
                                entity_type="meeting", entity_id=row.id, action_url="/meetings"))
        db.commit()


async def reminder_loop():
    while True:
        try:
            await asyncio.to_thread(dispatch)
        except Exception as exc:
            log.error("Meeting reminder worker failed (%s)", type(exc).__name__)
        await asyncio.sleep(10)
