"""Per-admin lead reporting. All reporting boundaries are tenant-local, end exclusive."""
import logging
import re
import smtplib
import ssl
from datetime import date, datetime, time, timedelta, timezone
from email.message import EmailMessage
from html import escape
from importlib.util import find_spec
from io import BytesIO
from zoneinfo import ZoneInfo

from sqlalchemy import text

log = logging.getLogger(__name__)
MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"


def now():
    return datetime.now(timezone.utc)


def period(day, frequency):
    if frequency in ("weekly", "biweekly"):
        days = 7 if frequency == "weekly" else 14
        start = day - timedelta(days=(day - date(1970, 1, 5)).days % days)
        return start, start + timedelta(days=days)
    months = {"monthly": 1, "half_yearly": 6, "yearly": 12}[frequency]
    month = (day.month - 1) // months * months + 1
    start = date(day.year, month, 1)
    return start, date(day.year + (month + months - 1) // 12, (month + months - 1) % 12 + 1, 1)


def delivery(day, zone):
    return datetime.combine(day, time(9), ZoneInfo(zone))


def one(db, sql, **params):
    return db.execute(text(sql), params).mappings().first()


def recipient(db, tenant, admin):
    return one(db, """
        SELECT u.email,t.name,t.timezone,t.base_currency FROM users u
        JOIN tenants t ON t.id=u.tenant_id
        WHERE u.id=:admin AND t.id=:tenant AND u.role='admin'
        AND u.status='active' AND t.status='active'
    """, tenant=tenant, admin=admin)


def valid(email):
    return bool(re.fullmatch(r"[^\s,;<>@]+@[^\s,;<>@]+", email or ""))


PERFORMANCE_SQL = """
WITH history AS (
    SELECT h.*, lag(stage) OVER sequence AS prior_stage,
           lag(executive_id) OVER sequence AS prior_owner,
           lag(executive_name) OVER sequence AS prior_name,
           min(created_on) OVER (PARTITION BY lead_id) AS created,
           min(id) FILTER (WHERE stage='won') OVER (PARTITION BY lead_id) AS first_win,
           row_number() OVER (PARTITION BY lead_id ORDER BY happened DESC,id DESC) AS last_row
    FROM lead_mail_history h
    WHERE tenant_id=:tenant AND happened<:hi
    WINDOW sequence AS (PARTITION BY lead_id ORDER BY happened,id)
), changes AS (
    SELECT *, NOT initial AND happened>=:lo AS in_period,
           prior_stage='open' AND executive_id IS DISTINCT FROM prior_owner AS transferred
    FROM history
), workload AS (
    -- A lead belongs to its closing owner. Earlier closed leads only return
    -- to this period if reopened or explicitly moved to a different outcome.
    SELECT executive_id AS uid, executive_name AS label, lead_id,
           created>=:lo AND created<:hi AS fresh,
           stage='lost' AS lost, stage='open' AS pending,
           false AS win, NULL::numeric AS amount
    FROM changes
    WHERE last_row=1 AND (stage='open' OR (in_period AND stage IN ('won','lost')))
    UNION ALL
    -- Keep the original win credit, even after a later reopening.
    SELECT executive_id,executive_name,lead_id,false,false,false,true,amount
    FROM changes WHERE in_period AND id=first_win
), performance AS (
    SELECT uid,max(label) AS label,count(DISTINCT lead_id) AS total,
           count(*) FILTER (WHERE fresh) AS fresh,
           count(*) FILTER (WHERE win) AS wins,
           count(*) FILTER (WHERE lost) AS losses,
           count(*) FILTER (WHERE pending) AS pending,
           coalesce(sum(amount) FILTER (WHERE win),0) AS revenue,
           count(*) FILTER (WHERE win AND amount IS NULL) AS missing
    FROM workload WHERE uid IS NOT NULL GROUP BY uid
), movements AS (
    SELECT executive_id AS uid,executive_name AS label,
           CASE WHEN transferred AND stage<>'removed' THEN 1 ELSE 0 END AS incoming,
           0 AS outgoing,
           CASE WHEN prior_stage IN ('won','lost') AND stage='open' THEN 1 ELSE 0 END AS reopened
    FROM changes WHERE in_period
    UNION ALL
    SELECT prior_owner,prior_name,0,1,0 FROM changes WHERE in_period AND transferred
), flow AS (
    SELECT uid,max(label) AS label,sum(incoming) AS incoming,sum(outgoing) AS outgoing,
           sum(reopened) AS reopened FROM movements
    WHERE uid IS NOT NULL AND incoming+outgoing+reopened>0 GROUP BY uid
), staff AS (
    SELECT id AS uid,full_name AS label FROM users
    WHERE tenant_id=:tenant AND status='active' AND role IN ('executive','sales_executive')
)
SELECT uid,coalesce(s.label,p.label,f.label) AS name,coalesce(total,0) AS total,
       coalesce(fresh,0) AS fresh,coalesce(wins,0) AS wins,coalesce(losses,0) AS losses,
       coalesce(pending,0) AS pending,coalesce(revenue,0) AS revenue,
       coalesce(incoming,0) AS incoming,coalesce(outgoing,0) AS outgoing,
       coalesce(reopened,0) AS reopened,coalesce(missing,0) AS missing
FROM staff s FULL JOIN performance p USING(uid) FULL JOIN flow f USING(uid)
ORDER BY name,uid
"""


def report(db, tenant, owner, start, end, zone):
    lo = datetime.combine(start, time.min, ZoneInfo(zone))
    hi = datetime.combine(end, time.min, ZoneInfo(zone))
    rows = db.execute(text(PERFORMANCE_SQL), dict(tenant=tenant, lo=lo, hi=hi)).all()
    since = one(db, "SELECT tracking_from FROM lead_mail_config")["tracking_from"]
    notes = []
    if lo < since:
        notes.append(f"Partial history. Reliable tracking began {since.astimezone(ZoneInfo(zone)):%d %b %Y %H:%M}.")
    missing = sum(r[11] for r in rows)
    if missing:
        notes.append(f"{missing} wins had no amount and contributed zero to revenue.")
    reclosed = sum(max(0, r[2]-r[4]-r[5]-r[6]) for r in rows)
    if reclosed:
        notes.append(f"Previously won leads closed again: {reclosed}. Included in workload without additional win credit or revenue.")
    totals = [sum(row[i] for row in rows) for i in range(2, 11)]
    currency = owner["base_currency"] or "INR"
    span = f"{start:%d %b %Y} – {end - timedelta(days=1):%d %b %Y}"
    summary = (f"{span}\nExecutives: {len(rows)}\nTotal leads: {totals[0]}\n"
               f"New leads: {totals[1]}\nWon: {totals[2]}\nLost: {totals[3]}\n"
               f"In progress: {totals[4]}\nWon revenue: {currency} {totals[5]:,.2f}\n" + "\n".join(notes))
    file = workbook(currency, rows, totals)
    return summary, (f"Lead_Performance_{start}_{end-timedelta(days=1)}.xlsx", MIME, file)


def workbook(currency, rows, totals):
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill, Alignment
    from openpyxl.cell.cell import ILLEGAL_CHARACTERS_RE
    from openpyxl.utils import get_column_letter
    book = Workbook()
    book.remove(book.active)

    def literal(cell, value):
        cell.value = ILLEGAL_CHARACTERS_RE.sub("", str(value))
        cell.data_type = "s"

    def band(sheet, index, color):
        for cell in sheet[index]:
            cell.fill = PatternFill("solid", fgColor=color)
            cell.font = Font(bold=True, color="FFFFFF")
            cell.alignment = Alignment(vertical="center")
        sheet.row_dimensions[index].height = 25

    def tab(title, headers, widths, fields):
        sheet = book.create_sheet(title)
        sheet.sheet_view.showGridLines = False
        header = 1
        sheet.append(["Executive ID", "Executive name", *headers])
        band(sheet, header, "126C72")
        for row in rows:
            sheet.append([row[0], None, *row[fields]])
            literal(sheet.cell(sheet.max_row, 2), row[1])
        sheet.auto_filter.ref = f"A{header}:{get_column_letter(len(widths))}{sheet.max_row}"
        sheet.freeze_panes = f"C{header+1}"
        sheet.append([None, "Grand total", *totals[fields.start-2:fields.stop-2]])
        band(sheet, sheet.max_row, "12304B")
        for col, width in enumerate(widths, 1):
            sheet.column_dimensions[get_column_letter(col)].width = width
        return sheet, header

    sheet, header = tab("Lead performance",
        ["Total Leads", "New Leads", "Won", "Lost", "In Progress", f"Won Revenue ({currency})"],
        [17, 34, 16, 16, 12, 12, 17, 26], slice(2, 8))
    for i in range(header+1, sheet.max_row+1):
        sheet.cell(i, 8).number_format = '#,##0.00'
    tab("Workload changes", ["Incoming", "Outgoing", "Reopened"],
        [17, 36, 18, 18, 18], slice(8, 11))
    data = BytesIO()
    book.save(data)
    return data.getvalue()


def send(db, tenant, email, subject, summary, attachment):
    if not valid(email):
        raise ValueError("Invalid admin email")
    if find_spec("app.services.tenant_email_service") is not None:
        from app.services.tenant_email_service import get_tenant_smtp_config
        from app.utils.email import send_tenant_email
        config = get_tenant_smtp_config(db, tenant, allow_platform_fallback=True)
        return send_tenant_email(to_email=email, subject=subject, text_body=summary,
                                 html_body=f"<pre>{escape(summary)}</pre>", smtp_config=config,
                                 attachment=attachment)
    # Original backend has only platform SMTP and no attachment argument.
    from app.core.config import settings
    msg = EmailMessage()
    msg["From"], msg["To"], msg["Subject"] = settings.SMTP_FROM_EMAIL, email, subject
    msg.set_content(summary)
    name, mime, data = attachment
    msg.add_attachment(data, maintype="application", subtype=mime.split("/")[1], filename=name)
    with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=30) as smtp:
        if settings.SMTP_USE_TLS:
            smtp.starttls(context=ssl.create_default_context())
        smtp.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
        return not smtp.send_message(msg, to_addrs=[email])


def process(db, sid):
    # Commit a claim before SMTP. A worker crash after submission must not
    # automatically resend an attachment whose delivery is uncertain.
    sub = one(db, """SELECT * FROM lead_mail_subscriptions WHERE id=:id AND enabled
                     AND check_at<=now() FOR UPDATE SKIP LOCKED""", id=sid)
    if not sub:
        return
    zone = sub["zone"]
    end = sub["next_at"].astimezone(ZoneInfo(zone)).date()
    start, _ = period(end - timedelta(days=1), sub["frequency"])
    key = dict(id=sid, start=start, end=end)
    db.execute(text("""INSERT INTO lead_mail_runs(subscription_id,period_start,period_end)
                       VALUES(:id,:start,:end) ON CONFLICT DO NOTHING"""), key)
    where = " WHERE subscription_id=:id AND period_start=:start AND period_end=:end"
    run = one(db, "SELECT * FROM lead_mail_runs" + where, **key)
    state = run["state"]
    if state in ("Pending", "Retry"):
        db.execute(text("UPDATE lead_mail_runs SET state='Sending',attempts=attempts+1,updated_at=now()" + where), key)
        db.execute(text("""UPDATE lead_mail_subscriptions SET state='Sending',
                           check_at=now()+interval '20 minutes' WHERE id=:id"""), key)
        db.commit()
        current = one(db, "SELECT * FROM lead_mail_subscriptions WHERE id=:id FOR UPDATE", id=sid)
        if not current or not current["enabled"] or current["next_at"] != sub["next_at"] or current["frequency"] != sub["frequency"]:
            db.execute(text("UPDATE lead_mail_runs SET state='Pending',updated_at=now()" + where), key)
            db.commit()
            return
        owner = recipient(db, sub["tenant_id"], sub["admin_id"])
        if not owner:
            db.execute(text("UPDATE lead_mail_subscriptions SET enabled=false,state='Access revoked' WHERE id=:id"), key)
            db.execute(text("UPDATE lead_mail_runs SET state='Pending',updated_at=now()" + where), key)
            db.commit()
            return
        try:
            with db.begin_nested():
                summary, file = report(db, sub["tenant_id"], owner, start, end, zone)
                subject = f"{sub['frequency'].replace('_',' ').title()} lead report | {start} to {end-timedelta(days=1)}"
                ok = send(db, sub["tenant_id"], owner["email"], subject, summary, file)
        except Exception as exc:
            log.error("Lead report %s failed (%s)", sid, type(exc).__name__)
            ok = False
        state = "Sent" if ok else ("Retry" if run["attempts"] < 2 else "Failed")
    elif state == "Sending":
        state = "Unconfirmed"
    db.execute(text("UPDATE lead_mail_runs SET state=:state, updated_at=now()" + where), dict(key, state=state))
    due = delivery(period(end, sub["frequency"])[1], zone)
    if state == "Retry":
        due = sub["next_at"]
    db.execute(text("""UPDATE lead_mail_subscriptions SET next_at=:due, check_at=:check,
                        last_sent=CASE WHEN :state='Sent' THEN now() ELSE last_sent END,
                        state=:state WHERE id=:id"""),
               dict(id=sid, due=due, state=state,
                    check=now()+timedelta(minutes=15) if state=="Retry" else due))
    db.commit()


def poll():
    from app.db.database import SessionLocal
    with SessionLocal() as db:
        if not db.execute(text("SELECT to_regclass('lead_mail_subscriptions')")).scalar():
            log.warning("Apply app/migrations/lead_mail.sql to enable lead reports")
            return
        ids = db.execute(text("""SELECT id FROM lead_mail_subscriptions WHERE enabled AND check_at<=now()
                                 ORDER BY check_at LIMIT 100""")).scalars().all()
    for sid in ids:
        try:
            with SessionLocal() as db:
                process(db, sid)
        except Exception as exc:
            log.error("Unable to process lead subscription %s (%s)", sid, type(exc).__name__)
