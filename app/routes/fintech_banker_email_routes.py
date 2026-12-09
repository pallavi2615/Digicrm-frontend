
import mimetypes

from pathlib import Path
from datetime import datetime, timezone
from app.models.bank_login import BankLogin
from app.models.fintech import LoanStage
from app.services.fintech_workflow import submission_readiness, record_history
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException

from pydantic import (
    BaseModel,
    EmailStr,
    Field,
    TypeAdapter,
    ValidationError,
    field_validator,
)

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.db.database import get_db

from app.models.fintech import BankerEmail, DocStatus, KYCDocument
from app.models.tenant import Tenant
from app.models.user import User

from app.routes.fintech_common_routes import (
    check_feature_access,
    check_module_access,
    get_tenant_lender_or_404,
    get_tenant_loan_or_404,
    stored_path,
    UPLOAD_ROOT,
)

from app.services.banker_email import (
    build_message,
    deliver_message,
    MAX_ATTACHMENT_BYTES,
)


router = APIRouter()


# =========================================================
# REQUEST SCHEMA
# =========================================================

class SendBankerEmail(BaseModel):

    request_id: UUID
    lender_id: int
    recipient: EmailStr

    subject: str = Field(
        min_length=1,
        max_length=250,
    )

    body: str = Field(
        min_length=1,
        max_length=15000,
    )

    document_ids: list[int] = Field(
        min_length=1,
        max_length=20,
    )

    confirmed: bool = False

    @field_validator("subject", "body")
    @classmethod
    def nonblank(cls, value: str) -> str:

        if not value.strip():
            raise ValueError("Must not be blank")

        return value.strip()

    @field_validator("subject")
    @classmethod
    def single_line(cls, value: str) -> str:

        if any(ord(c) < 32 or ord(c) == 127 for c in value):
            raise ValueError("Subject must be a single line")

        return value


# =========================================================
# HELPER FUNCTIONS
# =========================================================

def banker_address(lender, bank=None):

    raw = (bank.banker_email if bank else None) or (lender.rm_email if lender else None)
    if not raw:
        return None
    value = raw.strip()

    if any(c in value for c in "<>\r\n,;"):
        return None

    try:
        return str(
            TypeAdapter(EmailStr).validate_python(value)
        )

    except ValidationError:
        return None


def access(db, user, loan_id):

    check_module_access(db, user, "loans")
    check_module_access(db, user, "kyc")

    check_feature_access(
        db, user, "loans", "submit"
    )

    return get_tenant_loan_or_404(
        db, loan_id, user
    )


def documents(db, user, loan_id):

    return db.query(KYCDocument).filter(
        KYCDocument.tenant_id == user.tenant_id,
        KYCDocument.loan_id == loan_id,
    )


def serialize(row):

    return {
        key: getattr(row, key)
        for key in (
            "id",
            "lender_name",
            "recipient",
            "subject",
            "body",
            "attachments",
            "status",
            "sender_name",
            "created_at",
            "sent_at",
            "error",
            "message_id",
            "query_id",
        )
    }


def history_query(db, user, loan_id):

    return db.query(BankerEmail).filter(
        BankerEmail.tenant_id == user.tenant_id,
        BankerEmail.loan_id == loan_id,
    )


# =========================================================
# API 1: GENERATE EMAIL PREVIEW
# =========================================================

def bank_for_email(db, loan, lender_id):
    if not lender_id:
        return None
    return db.query(BankLogin).filter_by(tenant_id=loan.tenant_id, loan_id=loan.id, lender_id=lender_id).first()


@router.get("/loans/{loan_id}/banker-emails/preview")
def preview(
    loan_id: int,
    lender_id: int | None = None,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):

    loan = access(db, user, loan_id)

    banks = db.query(BankLogin).filter_by(tenant_id=loan.tenant_id, loan_id=loan.id).order_by(BankLogin.id).all()
    targets = []
    for b in banks:
        l = get_tenant_lender_or_404(db, b.lender_id, loan.tenant_id)
        if l.is_active and b.status not in ("rejected", "withdrawn"):
            targets.append({"id": l.id, "name": l.name, "status": b.status})
    ids = {x["id"] for x in targets}
    chosen = lender_id if lender_id is not None else (loan.lender_id if loan.lender_id in ids else (targets[0]["id"] if targets else None))
    if chosen is not None and chosen not in ids:
        raise HTTPException(409, "Choose an active bank application belonging to this loan")
    bank = bank_for_email(db, loan, chosen)
    lender = get_tenant_lender_or_404(db, chosen, loan.tenant_id) if chosen else None

    tenant = db.get(Tenant, user.tenant_id)

    currency = tenant.base_currency or "GBP"

    amount = (
        loan.requested_amount
        if loan.requested_amount is not None
        else loan.loan_amount
    )

    amount_text = (
        f"{currency} {amount:,.2f}"
        if amount is not None
        else "Not specified"
    )

    def clean(value):
        return " ".join(str(value or "").split())

    subject = (
        f"Loan application - "
        f"{clean(loan.application_number)} - "
        f"{clean(loan.applicant_name)}"
    )[:250]

    employment = getattr(
        loan.employment_type,
        "value",
        loan.employment_type,
    )

    banker_name = (
        (bank.banker_name if bank else None) or (lender.rm_name if lender else None) or "Banking Team"
    )

    # Standard email template
    body = (
        f"Dear {banker_name},\n\n"
        "Please review the following loan application "
        "and the selected supporting documents.\n\n"

        f"Application reference: {loan.application_number}\n"
        f"Applicant: {loan.applicant_name or 'Not specified'}\n"
        f"Loan type: {loan.loan_type or 'Not specified'}\n"
        f"Requested amount: {amount_text}\n"
        f"Tenure (months): {loan.tenure_months or 'Not specified'}\n"
        f"Purpose: {loan.purpose or 'Not specified'}\n"
        f"Employment: {employment or 'Not specified'}\n\n"

        "Please confirm receipt and advise on the next steps.\n\n"

        f"Kind regards,\n"
        f"{user.full_name}\n"
        f"{tenant.name}"
    )

    docs = (
        documents(db, user, loan_id)
        .order_by(KYCDocument.id)
        .all()
    )

    return {
        "lender_id": lender.id if lender else None,

        "lender_name": lender.name if lender else None,

        "recipient": banker_address(lender, bank),
        "targets": targets,
        "bank_status": bank.status if bank else None,

        "can_send": bool(
            lender
            and lender.is_active
            and banker_address(lender, bank)
            and loan.stage not in (LoanStage.REJECTED, LoanStage.DISBURSED)
        ),

        "subject": subject,
        "body": body,

        "documents": [
            {
                "id": d.id,
                "file_name": d.file_name,
                "doc_type": d.doc_type,
                "status": d.status,
                "file_size": d.file_size,

                "selectable": bool(
                    d.file_url
                    and d.status == DocStatus.VERIFIED
                    and not d.is_encrypted
                ),
            }
            for d in docs
        ],
    }


# =========================================================
# API 2: EMAIL HISTORY
# =========================================================

@router.get("/loans/{loan_id}/banker-emails")
def history(
    loan_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):

    access(db, user, loan_id)

    rows = (
        history_query(db, user, loan_id)
        .order_by(BankerEmail.id.desc())
        .all()
    )

    return [serialize(row) for row in rows]


# =========================================================
# API 3: SEND EMAIL
# =========================================================

@router.post(
    "/loans/{loan_id}/banker-emails",
    status_code=201,
)
def send(
    loan_id: int,
    payload: SendBankerEmail,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):

    loan = access(db, user, loan_id)

    # Confirmation is mandatory
    if not payload.confirmed:

        raise HTTPException(
            400,
            "Confirm the recipient and document sharing "
            "before sending",
        )

    # Prevent duplicate emails
    key = str(payload.request_id)

    existing = (
        history_query(db, user, loan_id)
        .filter_by(request_id=key)
        .first()
    )

    if existing:
        return serialize(existing)

    # A recipient must belong to a bank application of this master loan.
    bank = bank_for_email(db, loan, payload.lender_id)
    if not bank or bank.status in ("rejected", "withdrawn") or loan.stage in (LoanStage.REJECTED, LoanStage.DISBURSED):
        raise HTTPException(409, "This bank application is unavailable for email")
    lender = get_tenant_lender_or_404(db, payload.lender_id, user.tenant_id)
    if not lender.is_active or banker_address(lender, bank) != str(payload.recipient):
        raise HTTPException(409, "Banker email changed or is unavailable. Reload the preview.")
    if bank.status == "draft":
        if loan.stage not in (LoanStage.DOCS_PENDING, LoanStage.SUBMITTED_TO_BANK):
            raise HTTPException(409, "Initial submissions are closed after final lender review")
        readiness = submission_readiness(db, loan, require_submission=False)
        if not readiness["ready"]:
            raise HTTPException(409, {"message": "Loan preparation incomplete", "blockers": readiness["blockers"]})
        for group in readiness["checklist"]:
            if group.get("is_required", True) and not set(group["doc_ids"]).intersection(payload.document_ids):
                raise HTTPException(400, "Attach a verified document for every required category: " + group["label"])

    # Validate selected documents
    ids = payload.document_ids

    if len(set(ids)) != len(ids):

        raise HTTPException(
            400,
            "Duplicate document selection",
        )

    found = {
        d.id: d
        for d in documents(db, user, loan_id)
        .filter(KYCDocument.id.in_(ids))
        .all()
    }

    if len(found) != len(ids):

        raise HTTPException(
            404,
            "One or more documents are not part of this application",
        )

    attachments = []
    manifest = []
    total = 0

    root = (
        Path(UPLOAD_ROOT) / "kyc"
    ).resolve()

    # Read selected documents from file storage
    for doc_id in ids:

        doc = found[doc_id]

        if (
            not doc.file_url
            or doc.status != DocStatus.VERIFIED
            or doc.is_encrypted
        ):

            raise HTTPException(
                400,
                "A selected document is not verified, "
                "encrypted or unavailable",
            )

        path = Path(
            stored_path("kyc", doc.file_url)
        ).resolve()

        # Prevent access outside KYC storage
        if path.parent != root or not path.is_file():

            raise HTTPException(
                404,
                "A selected document is missing from storage",
            )

        try:

            with path.open("rb") as stream:

                data = stream.read(
                    MAX_ATTACHMENT_BYTES - total + 1
                )

        except OSError:

            raise HTTPException(
                404,
                "A selected document could not be read",
            )

        total += len(data)

        if total > MAX_ATTACHMENT_BYTES:

            raise HTTPException(
                413,
                "Combined attachments exceed 15 MiB",
            )

        if not data:

            raise HTTPException(
                400,
                "A selected document is empty",
            )

        # Clean attachment file name
        name = (
            doc.file_name or f"document-{doc.id}"
        ).replace("\\", "/").split("/")[-1]

        name = "".join(
            c for c in name
            if ord(c) >= 32 and ord(c) != 127
        ) or f"document-{doc.id}"

        # Determine file MIME type
        media = (
            mimetypes.guess_type(name)[0]
            or "application/octet-stream"
        )

        attachments.append(
            (name, media, data)
        )

        manifest.append({
            "id": doc.id,
            "file_name": name,
            "size": len(data),
        })

    # Generate email with attachments
    message = build_message(
        str(payload.recipient),
        payload.subject,
        payload.body,
        attachments,
        tenant_id=user.tenant_id,
    )

    # Create audit record before sending
    row = BankerEmail(
        tenant_id=user.tenant_id,
        loan_id=loan_id,
        lender_id=lender.id,
        lender_name=lender.name,
        recipient=str(payload.recipient),
        subject=payload.subject,
        body=payload.body,
        attachments=manifest,
        sender_id=user.id,
        sender_name=user.full_name,
        status="sending",
        request_id=key,
        message_id=message["Message-ID"],
    )

    db.add(row)

    try:
        db.commit()

    except IntegrityError:

        db.rollback()

        existing = (
            history_query(db, user, loan_id)
            .filter_by(request_id=key)
            .first()
        )

        if existing:
            return serialize(existing)

        raise

    # Send actual email through SMTP
    result, error = deliver_message(
        message,
        str(payload.recipient),
    )

    # Update email history
    row.status = result
    row.error = error

    if result == "sent":

        row.sent_at = datetime.now(timezone.utc)
        # SMTP acceptance is recorded as submission, not proof of receipt or sanction.
        current = db.query(BankLogin).filter_by(id=bank.id, tenant_id=loan.tenant_id, loan_id=loan.id).with_for_update().populate_existing().first()
        if current and current.status == "draft":
            current.status = "logged_in"
            current.login_date = row.sent_at.date()
            record_history(db, loan, loan.stage.value, loan.stage.value, user.id, f"{lender.name}: loan documents sent by email (SMTP accepted)")

    db.commit()
    db.refresh(row)

    return serialize(row)
