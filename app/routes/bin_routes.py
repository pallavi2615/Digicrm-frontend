from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, PositiveInt
from sqlalchemy import text
from sqlalchemy.exc import DBAPIError

from app.core.deps import get_current_user
from app.db.database import get_db
from app.models.tenant import Tenant
from app.services.recycle_bin import tabs_for

router = APIRouter(prefix="/bin", tags=["Bin"])


class Selection(BaseModel):
    ids: list[PositiveInt]


def context(user=Depends(get_current_user), db=Depends(get_db)):
    if user.role not in ("admin", "super_admin"):
        raise HTTPException(403, "Administrator access required")
    if not user.tenant_id:
        raise HTTPException(400, "Select a tenant to view its Bin.")
    tenant = db.query(Tenant).filter(Tenant.id == user.tenant_id).first()
    if not tenant:
        raise HTTPException(404, "Tenant unavailable")
    return db, user, tabs_for(db, tenant)


@router.get("")
def listing(ctx=Depends(context)):
    db, user, tabs = ctx
    rows = db.execute(text("""
        SELECT id, source, record_id, label, actor, deleted_at FROM crm_bin
        WHERE tenant_id=:tenant AND restored_at IS NULL AND source=ANY(:sources)
        ORDER BY deleted_at DESC, id DESC
    """), dict(tenant=user.tenant_id, sources=list(tabs))).mappings()
    return {"tabs": tabs, "items": [dict(row) for row in rows], "can_restore": user.role == "admin"}


@router.post("/restore")
def restore(body: Selection, ctx=Depends(context)):
    db, user, tabs = ctx
    if user.role != "admin":
        raise HTTPException(403, "Only tenant admins can restore records")
    ids = sorted(set(body.ids))
    if not ids:
        raise HTTPException(422, "Select at least one record")
    try:
        count = db.execute(text("""
            SELECT count(*) FROM crm_bin WHERE id=ANY(:ids) AND tenant_id=:tenant
            AND source=ANY(:sources) AND restored_at IS NULL
        """), dict(ids=ids, tenant=user.tenant_id, sources=list(tabs))).scalar_one()
        if count != len(ids):
            raise HTTPException(409, "Selection changed. Refresh the Bin.")
        db.execute(text("SELECT crm_bin_restore(CAST(:ids AS bigint[]),:tenant,:actor)"),
                   dict(ids=ids, tenant=user.tenant_id, actor=user.id))
        db.commit()
    except DBAPIError as exc:
        db.rollback()
        code = getattr(exc.orig, "pgcode", None) or getattr(exc.orig, "sqlstate", "")
        if code == "P0001" or (code or "").startswith("23"):
            raise HTTPException(409, "Nothing restored. Check duplicates or include missing parent records.") from exc
        raise
    return {"restored": len(ids)}
