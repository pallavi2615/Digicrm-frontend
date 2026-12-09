"""Conservative IMAP ingestion. Mail is data, not a trusted instruction or loan decision."""
import hashlib
import imaplib
import logging
import re
import ssl
from email import policy
from email.parser import BytesParser
from email.utils import parseaddr
from html.parser import HTMLParser
from contextlib import contextmanager
from sqlalchemy import text
from fastapi import HTTPException
from app.core.config import settings
from app.db.database import SessionLocal, engine
from app.models.bank_login import BankLogin, BankLoginQuery, BankerInboundEmail, BankQueryDocument, BankerMailboxCursor
from app.models.fintech import BankerEmail, LoanApplication, Lender
from app.models.tenant import Tenant
from app.services.banker_query_service import create_query, event, document, notify, MAX_TOTAL

log = logging.getLogger(__name__)
MAX_MAIL = 24 * 1024 * 1024


@contextmanager
def job_lock(key):
    # Connection-level lock survives per-message commits and prevents competing workers.
    with engine.connect() as conn:
        locked = conn.execute(text("SELECT pg_try_advisory_lock(:key)"), {"key": key}).scalar()
        try:
            yield locked
        finally:
            if locked:
                conn.execute(text("SELECT pg_advisory_unlock(:key)"), {"key": key})
            conn.rollback()


class HTMLText(HTMLParser):
    def __init__(self):
        super().__init__(); self.parts = []; self.hidden = 0
    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"): self.hidden += 1
        if tag in ("br", "p", "div", "li", "tr", "blockquote"): self.parts.append("\n")
    def handle_endtag(self, tag):
        if tag in ("script", "style"): self.hidden = max(0, self.hidden-1)
        if tag in ("p", "div", "li", "tr", "blockquote"): self.parts.append("\n")
    def handle_data(self, data):
        if not self.hidden: self.parts.append(data)


def plain_body(msg):
    part = msg.get_body(preferencelist=("plain", "html"))
    if not part: return ""
    try:
        content = part.get_content()
        if not isinstance(content, str): return ""
        if part.get_content_type() == "text/html":
            parser = HTMLText(); parser.feed(content); content = "".join(parser.parts)
        return content.replace("\x00", "")[:100000]
    except (LookupError, UnicodeError, ValueError):
        return ""


def reply_text(body):
    lines = []
    for line in body.splitlines():
        if re.match(r"^\s*(?:On .+ wrote:|-{2,}\s*Original Message|From:\s|_{5,})", line, re.I): break
        if not line.lstrip().startswith(">"):
            lines.append(line)
    return "\n".join(lines).strip()


def classify(body, subject=""):
    # Rule-based first pass, intentionally not an LLM. Ambiguous cases go to review.
    text_ = reply_text(body)
    if re.search(r"\b(?:sanctioned|approved|rejected|declined|sanction letter|approval letter|unable to approve)\b", text_, re.I): return "outcome"
    if re.search(r"\b(?:please\s+(?:provide|send|share|submit|upload|clarify|confirm|furnish|attach)|(?:documents?|clarification|information|statement|salary slips?)\s+(?:are\s+|is\s+)?(?:required|needed|missing)|we\s+(?:require|need|request)|kindly\s+(?:provide|share|send|submit|clarify|confirm|furnish|attach))\b", text_, re.I): return "query"
    if re.search(r"\b(?:query resolved|query closed|no further queries|documents received|thank you|thanks)\b", text_, re.I): return "acknowledgement"
    return "uncertain"


def references(msg):
    result = []
    for field in ("In-Reply-To", "References"):
        for value in msg.get_all(field, []):
            refs = re.findall(r"<[^<>\s]+>", str(value))
            result.extend(refs if field == "In-Reply-To" else reversed(refs))
    return list(dict.fromkeys(result))[:50]


def match(db, tenant_id, msg, sender):
    """Require an exact thread ID and expected sender for auto processing."""
    refs = references(msg)
    candidates = []
    for ref in refs:
        outgoing = db.query(BankerEmail).filter(BankerEmail.tenant_id == tenant_id, BankerEmail.message_id == ref,
            BankerEmail.status.in_(["sent", "unknown", "sending"])).all()
        for out in outgoing:
            if out.recipient.lower() != sender: continue
            bank = db.query(BankLogin).filter_by(tenant_id=tenant_id, loan_id=out.loan_id, lender_id=out.lender_id).first()
            if bank: candidates.append((bank, out.query_id))
        incoming = db.query(BankerInboundEmail).filter_by(tenant_id=tenant_id, message_id=ref, sender=sender, status="processed").all()
        for old in incoming:
            if old.bank_login_id:
                bank = db.query(BankLogin).filter_by(id=old.bank_login_id, tenant_id=tenant_id).first()
                if bank: candidates.append((bank, old.query_id))
    if candidates and len({b.id for b, _ in candidates}) == 1:
        bank = candidates[0][0]
        query_ids = {qid for _, qid in candidates if qid}
        return bank, next(iter(query_ids)) if len(query_ids) == 1 else None, len(query_ids) <= 1
    # Reference-only fallback is review-only; never auto-create from a subject guess.
    if not candidates:
        subject = str(msg.get("Subject", ""))
        rows = db.query(BankLogin, LoanApplication, Lender).join(LoanApplication, LoanApplication.id == BankLogin.loan_id).join(Lender, Lender.id == BankLogin.lender_id).filter(BankLogin.tenant_id == tenant_id, LoanApplication.tenant_id == tenant_id, Lender.tenant_id == tenant_id, BankLogin.status != "draft").all()
        found = [b for b, l, lender in rows if (b.banker_email or lender.rm_email or "").lower() == sender and re.search(r"(?<![\w-])"+re.escape(l.application_number)+r"(?![\w-])", subject, re.I)]
        if len(found) == 1: return found[0], None, False
    return None, None, False


def attach_inbound(db, mail, q):
    mail.query_id = q.id; mail.status = "processed"
    for d in db.query(BankQueryDocument).filter_by(inbound_id=mail.id).all(): d.query_id = q.id
    event(db, q, "banker_email_received", f"{mail.subject}\n{mail.body}")


def ingest(db, tenant_id, mailbox_key, validity, uid, raw, oversized=False):
    msg = BytesParser(policy=policy.default).parsebytes(raw)
    sender = parseaddr(str(msg.get("From", "")))[1].strip().lower().replace("\x00", "")[:254]
    mid = str(msg.get("Message-ID", "")).strip().replace("\x00", "")[:998] or None
    dedup = hashlib.sha256((sender+"\n"+mid).encode() if mid else raw).hexdigest()
    if db.query(BankerInboundEmail.id).filter_by(tenant_id=tenant_id, mailbox_key=mailbox_key, dedup_key=dedup).first(): return
    refs = references(msg)
    if refs and db.query(BankerEmail.id).filter(BankerEmail.tenant_id != tenant_id, BankerEmail.message_id.in_(refs)).first():
        return
    body = plain_body(msg); subject = str(msg.get("Subject", "")).replace("\x00", "")[:5000]
    bank, query_id, confident = match(db, tenant_id, msg, sender)
    kind = classify(body, subject)
    mail = BankerInboundEmail(tenant_id=tenant_id, mailbox_key=mailbox_key, uid_validity=validity, uid=str(uid), dedup_key=dedup, message_id=mid,
        sender=sender, subject=subject, body=body, classification=kind, status="review", bank_login_id=bank.id if bank else None,
        note="Awaiting manual review" if not confident else None)
    db.add(mail); db.flush()
    total = 0; warnings = []
    if oversized: warnings.append("Email exceeds 24 MiB; header only. Retrieve original from mailbox.")
    for part in msg.iter_attachments():
        try:
            data = part.get_payload(decode=True)
            if not isinstance(data, bytes) or total+len(data)>MAX_TOTAL: raise HTTPException(413, "Attachment limit exceeded")
            document(db, part.get_filename(), data, inbound_id=mail.id); total += len(data)
        except (HTTPException, ValueError, TypeError) as exc:
            warnings.append(f"Attachment not imported: {part.get_filename() or 'unnamed'} ({getattr(exc, 'detail', 'invalid attachment')})")
    if warnings: mail.note = "\n".join(([mail.note] if mail.note else [])+warnings)[:10000]
    if not bank: return
    loan = db.query(LoanApplication).filter_by(id=bank.loan_id, tenant_id=tenant_id).first()
    if not loan: return
    if confident and not oversized and not warnings and settings.BANKER_EMAIL_AUTO_CREATE_QUERIES and bank.status != "draft" and kind == "query":
        # Query-level replies are appended, not duplicated. Reopening remains human-confirmed.
        q = db.query(BankLoginQuery).filter_by(id=query_id, bank_login_id=bank.id).with_for_update().first() if query_id else None
        if not q and reply_text(body):
            q = create_query(db, bank, loan, reply_text(body)[:5000], source="email")
        if q and q.status != "resolved":
            attach_inbound(db, mail, q)
            if query_id: notify(db, bank, loan, q, "Banker replied to query", f"Application {loan.application_number}: new banker response.")
            return
    # Outcome, acknowledgment, ambiguous/oversized or reply to resolved query requires review.
    notify(db, bank, loan, None, "Banker email requires review", f"Application {loan.application_number}: review the incoming banker email.")


def fetch_bytes(client, uid, item):
    status, payload = client.uid("fetch", str(uid), item)
    if status != "OK": raise RuntimeError("IMAP fetch failed")
    for part in payload:
        if isinstance(part, tuple): return part[1]
    raise RuntimeError("IMAP response missing body")


def sync_banker_email():
    if not settings.BANKER_EMAIL_SYNC_ENABLED: return
    tenant_id = settings.BANKER_EMAIL_SYNC_TENANT_ID
    if tenant_id <= 0 or not settings.IMAP_USER or not settings.IMAP_PASSWORD:
        log.warning("Banker IMAP disabled in practice: configure tenant and mailbox credentials"); return
    key = hashlib.sha256(f"{settings.IMAP_HOST}:{settings.IMAP_PORT}/{settings.IMAP_USER}/{settings.IMAP_MAILBOX}".encode()).hexdigest()
    try:
        with job_lock(617200000000+tenant_id) as locked:
            if not locked: return
            with SessionLocal() as db:
                tenant = db.get(Tenant, tenant_id)
                if not tenant or "loans" not in (tenant.enabled_modules or []): return
                with imaplib.IMAP4_SSL(settings.IMAP_HOST, settings.IMAP_PORT, ssl_context=ssl.create_default_context(), timeout=30) as client:
                    client.login(settings.IMAP_USER, settings.IMAP_PASSWORD)
                    if client.select(settings.IMAP_MAILBOX, readonly=True)[0] != "OK": raise RuntimeError("IMAP mailbox not available")
                    validity_data = client.response("UIDVALIDITY")[1]
                    if not validity_data or not validity_data[0]: raise RuntimeError("Missing UIDVALIDITY")
                    validity = validity_data[0].decode()
                    cursor = db.get(BankerMailboxCursor, (tenant_id, key))
                    if not cursor:
                        cursor = BankerMailboxCursor(tenant_id=tenant_id, mailbox_key=key, uid_validity=validity, last_uid=0); db.add(cursor); db.commit()
                    if cursor.uid_validity != validity:
                        cursor.uid_validity = validity; cursor.last_uid = 0; db.commit()
                    last = cursor.last_uid
                    status, values = client.uid("search", None, f"UID {last+1}:*")
                    if status != "OK": raise RuntimeError("IMAP search failed")
                    for uid in sorted(int(v) for v in (values[0] or b"").split() if int(v)>last)[:30]:
                        status, size_data = client.uid("fetch", str(uid), "(RFC822.SIZE)")
                        if status != "OK": raise RuntimeError("IMAP size fetch failed")
                        size_match = re.search(rb"RFC822.SIZE (\d+)", b" ".join(v for v in size_data if isinstance(v, bytes)))
                        if not size_match: raise RuntimeError("IMAP size missing")
                        oversized = int(size_match.group(1)) > MAX_MAIL
                        raw = fetch_bytes(client, uid, "(BODY.PEEK[HEADER])" if oversized else "(BODY.PEEK[])")
                        ingest(db, tenant_id, key, validity, uid, raw, oversized)
                        cursor.last_uid = uid; db.commit()
    except Exception as exc:
        # Avoid logging mailbox content, credentials or database parameters.
        log.warning("Banker IMAP sync failed (%s); will retry", type(exc).__name__)
