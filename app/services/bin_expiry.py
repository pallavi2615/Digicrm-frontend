import logging

from sqlalchemy import text
from app.db.database import SessionLocal

log = logging.getLogger(__name__)


def purge_expired():
    with SessionLocal() as db:
        entries = db.execute(text("""
            SELECT tenant_id,id FROM crm_bin WHERE restored_at IS NULL
            AND deleted_at <= clock_timestamp()-interval '720 hours' ORDER BY id
        """)).all()
        db.commit()
        for tenant, entry in entries:
            try:
                db.execute(text("SET LOCAL lock_timeout = '3s'"))
                db.execute(text("SELECT public.crm_purge_entry(:tenant,:entry,true)"),
                           dict(tenant=tenant, entry=entry))
                db.commit()
            except Exception as exc:
                db.rollback()
                log.warning("Bin cleanup blocked for tenant %s entry %s (%s)",
                            tenant, entry, type(exc).__name__)
