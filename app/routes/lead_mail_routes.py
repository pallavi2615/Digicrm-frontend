from datetime import timedelta
from typing import Literal
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, StrictBool
from sqlalchemy import text

from app.core.permissions import require_role
from app.db.database import get_db
from app.services import lead_mail as mail

router = APIRouter(prefix="/lead-report")
admin = require_role("admin")


class Preferences(BaseModel):
    enabled: StrictBool
    frequency: Literal["weekly", "biweekly", "monthly", "half_yearly", "yearly"]


def context(db, user):
    if user.role != "admin" or not user.tenant_id:
        raise HTTPException(403, "Tenant admin required")
    if not db.execute(text("SELECT to_regclass('lead_mail_subscriptions')")).scalar():
        raise HTTPException(503, "Apply the lead_mail.sql migration first")
    owner = mail.recipient(db, user.tenant_id, user.id)
    if not owner:
        raise HTTPException(403, "Active tenant admin required")
    return owner, dict(tenant=user.tenant_id, admin=user.id)


@router.get("")
def read(user=Depends(admin), db=Depends(get_db)):
    owner, key = context(db, user)
    row = mail.one(db, """SELECT enabled,frequency,zone,next_at,last_sent,state,check_at
                           FROM lead_mail_subscriptions WHERE tenant_id=:tenant AND admin_id=:admin""", **key)
    zone = owner["timezone"] or "UTC"
    preview = {}
    try:
        day = mail.now().astimezone(ZoneInfo(zone)).date()
        for freq in ("weekly", "biweekly", "monthly", "half_yearly", "yearly"):
            preview[freq] = mail.delivery(mail.period(day, freq)[1], zone)
    except (ZoneInfoNotFoundError, ValueError):
        pass  # Keep the off switch available while tenant settings are being corrected.
    return dict(email=owner["email"], tenant_zone=zone, preview=preview, **(row or {
        "enabled": False, "frequency": "weekly", "state": "Off", "zone": owner["timezone"] or "UTC"
    }))


@router.put("")
def save(body: Preferences, user=Depends(admin), db=Depends(get_db)):
    owner, key = context(db, user)
    if not body.enabled:
        db.execute(text("""UPDATE lead_mail_subscriptions SET enabled=false,state='Off'
                            WHERE tenant_id=:tenant AND admin_id=:admin"""), key)
    else:
        if not mail.valid(owner["email"]):
            raise HTTPException(422, "Check your registered email address")
        zone = owner["timezone"] or "UTC"
        try:
            day = mail.now().astimezone(ZoneInfo(zone)).date()
        except (ZoneInfoNotFoundError, ValueError):
            raise HTTPException(422, "Set a valid tenant timezone first")
        due = mail.delivery(mail.period(day, body.frequency)[1], zone)
        db.execute(text("""INSERT INTO lead_mail_subscriptions AS s
            (tenant_id,admin_id,enabled,frequency,zone,next_at,check_at)
            VALUES(:tenant,:admin,true,:freq,:zone,:due,:due)
            ON CONFLICT (tenant_id,admin_id) DO UPDATE SET enabled=true,
            frequency=:freq,zone=:zone,next_at=:due,check_at=:due,state='Scheduled'
            WHERE NOT s.enabled OR s.frequency<>:freq OR s.zone<>:zone"""),
            dict(key, freq=body.frequency, zone=zone, due=due))
    db.commit()
    return read(user, db)


@router.post("/test")
def test_report(user=Depends(admin), db=Depends(get_db)):
    owner, key = context(db, user)
    sub = mail.one(db, """UPDATE lead_mail_subscriptions SET last_test=now()
                       WHERE tenant_id=:tenant AND admin_id=:admin AND enabled
                       AND (last_test IS NULL OR last_test<now()-interval '1 minute')
                       RETURNING zone,frequency""", **key)
    if not sub:
        raise HTTPException(429, "Enable the report and wait one minute between tests")
    db.commit()
    zone = sub["zone"]
    day = mail.now().astimezone(ZoneInfo(zone)).date()
    start, _ = mail.period(day, sub["frequency"])
    try:
        summary, file = mail.report(db, user.tenant_id, owner, start, day+timedelta(days=1), zone)
        ok = mail.send(db, user.tenant_id, owner["email"], "Test lead report | period to date", summary, file)
    except Exception:
        ok = False
    if not ok:
        raise HTTPException(502, "Report failed. Check the SMTP configuration and Excel dependencies.")
    return {"sent": True}
