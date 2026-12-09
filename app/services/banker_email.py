
import smtplib
import ssl

from email.message import EmailMessage
from email.utils import formataddr, make_msgid

from fastapi import HTTPException
from app.core.config import settings


MAX_ATTACHMENT_BYTES = 15 * 1024 * 1024


def build_message(recipient, subject, body, attachments, tenant_id=None):

    if not (
        settings.SMTP_HOST
        and settings.SMTP_USER
        and settings.SMTP_PASSWORD
        and settings.SMTP_FROM_EMAIL
    ):
        raise HTTPException(
            503, "CRM SMTP is not configured"
        )

    if not settings.SMTP_USE_TLS and settings.SMTP_PORT != 465:
        raise HTTPException(
            503, "Encrypted SMTP is required for loan documents"
        )

    if settings.BANKER_EMAIL_SYNC_ENABLED and tenant_id != settings.BANKER_EMAIL_SYNC_TENANT_ID:
        raise HTTPException(403, "This dedicated banker mailbox is configured for a different tenant")

    msg = EmailMessage()

    msg["From"] = formataddr((
        settings.SMTP_FROM_NAME,
        settings.SMTP_FROM_EMAIL,
    ))

    msg["To"] = recipient
    if settings.BANKER_EMAIL_SYNC_ENABLED and settings.IMAP_USER:
        msg["Reply-To"] = settings.IMAP_USER
    msg["Subject"] = subject
    msg["Message-ID"] = make_msgid()

    msg.set_content(body)

    # Attach selected documents
    for name, media, data in attachments:

        main, sub = media.split("/", 1)

        msg.add_attachment(
            data,
            maintype=main,
            subtype=sub,
            filename=name,
        )

    return msg


def deliver_message(message, recipient):

    server = None
    attempted = False

    try:
        context = ssl.create_default_context()

        # Implicit TLS connection
        if settings.SMTP_PORT == 465:

            server = smtplib.SMTP_SSL(
                settings.SMTP_HOST,
                settings.SMTP_PORT,
                timeout=30,
                context=context,
            )

        # STARTTLS connection
        else:

            server = smtplib.SMTP(
                settings.SMTP_HOST,
                settings.SMTP_PORT,
                timeout=30,
            )

            server.starttls(context=context)

        # Authenticate sender
        server.login(
            settings.SMTP_USER,
            settings.SMTP_PASSWORD,
        )

        attempted = True

        # Send email
        refused = server.send_message(
            message,
            from_addr=settings.SMTP_FROM_EMAIL,
            to_addrs=[recipient],
        )

        if refused:
            return "failed", "SMTP rejected the recipient."

        return "sent", None

    except (
        smtplib.SMTPRecipientsRefused,
        smtplib.SMTPSenderRefused,
        smtplib.SMTPDataError,
    ):
        return (
            "failed",
            "SMTP rejected the message. Check the mailbox "
            "and attachment limits.",
        )

    except Exception:

        if attempted:
            return (
                "unknown",
                "SMTP outcome uncertain. Verify with the "
                "sender mailbox before resending.",
            )

        return (
            "failed",
            "SMTP connection or authentication failed. "
            "Check the CRM mail configuration.",
        )

    finally:

        if server is not None:

            try:
                server.close()
            except Exception:
                pass
