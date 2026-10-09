"""
Agency Desk API.

Endpoints:
    GET  /agency/desk           — Deals stuck analysis (Admin+)
    POST /agency/share          — Create a client share (Admin+)
    GET  /agency/shares         — List shares ("Portal activity") (Admin+)
    GET  /agency/client-portal  — List all ClientPortalAccess rows (Admin+)
    GET  /agency/invoices       — List invoices (Admin+)
    POST /agency/invoices       — Create invoice (Admin+)
"""

import os
import secrets
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, Form
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import Optional, List
from datetime import datetime, timezone

from app.core.deps import get_current_user
from app.db.database import get_db
from app.core.permissions import require_role
from app.core.constants import SUPER_ADMIN_ROLE, ADMIN_ROLE, MANAGER_ROLE
from app.models.user import User
from app.models.agency import DealStageHistory, Invoice, ClientPortalAccess
from app.schemas.agency import (
    AgencyDeskResponse,
    StageAvgOut,
    StuckDealOut,
    InvoiceOut,
    InvoiceCreate,
    ClientPortalOut,
)


router = APIRouter(prefix="/agency", tags=["Agency Desk"])

UPLOAD_DIR = "uploads/agency"
os.makedirs(UPLOAD_DIR, exist_ok=True)


# ============================================================
# WHERE DEALS GET STUCK
# ============================================================
@router.get("/desk", response_model=AgencyDeskResponse)
def agency_desk(
    tenant_id: Optional[int] = Query(None),
    user: User = Depends(require_role(SUPER_ADMIN_ROLE, ADMIN_ROLE, MANAGER_ROLE)),
    db: Session = Depends(get_db),
):
    # Tenant scoping
    if user.role != SUPER_ADMIN_ROLE:
        if not user.tenant_id:
            raise HTTPException(400, "User has no tenant")
        tid = user.tenant_id
    else:
        tid = tenant_id

    q = db.query(DealStageHistory)
    if tid:
        q = q.filter(DealStageHistory.tenant_id == tid)

    rows = q.all()
    if not rows:
        return AgencyDeskResponse()

    now = datetime.now(timezone.utc)

    # ── Group by stage ─────────────────────────────────────
    stages: dict[str, dict] = {}
    for r in rows:
        entered = r.entered_at
        exited = r.exited_at or now

        if entered and entered.tzinfo is None:
            entered = entered.replace(tzinfo=timezone.utc)
        if exited and exited.tzinfo is None:
            exited = exited.replace(tzinfo=timezone.utc)

        days = max((exited - entered).days, 0) if entered else 0

        s = stages.setdefault(r.stage, {"total": 0, "count": 0, "current": 0})
        s["total"] += days
        s["count"] += 1
        if r.exited_at is None:
            s["current"] += 1

    stage_avgs = [
        StageAvgOut(
            stage=stage,
            avg_days=round(s["total"] / s["count"], 1) if s["count"] else 0.0,
            now=s["current"],
            avg_current=round(s["total"] / s["count"], 1) if s["count"] else 0.0,
        )
        for stage, s in stages.items()
    ]
    stage_avgs.sort(key=lambda x: x.avg_days, reverse=True)

    worst = stage_avgs[0] if stage_avgs else None

    # ── Stuck deals: 7+ days AND 1.5× stage average ────────
    stuck: List[StuckDealOut] = []
    for r in rows:
        if r.exited_at is not None:
            continue

        entered = r.entered_at
        if entered and entered.tzinfo is None:
            entered = entered.replace(tzinfo=timezone.utc)

        days = (now - entered).days if entered else 0
        s = stages.get(r.stage, {})
        avg = (s.get("total", 0) / s["count"]) if s.get("count") else 0

        if days >= 7 and (avg == 0 or days >= avg * 1.5):
            stuck.append(
                StuckDealOut(
                    stage=r.stage,
                    deal_id=r.deal_id or 0,
                    deal_name=f"Deal #{r.deal_id}",
                    days_in_stage=days,
                    is_stuck=True,
                )
            )

    return AgencyDeskResponse(
        worst_stage=worst.stage if worst else None,
        worst_avg_days=worst.avg_days if worst else 0.0,
        worst_count_now=worst.now if worst else 0,
        stage_averages=stage_avgs,
        stuck_deals=stuck[:50],
    )


# ============================================================
# SHARES — CREATE
# ============================================================
@router.post("/share", response_model=ClientPortalOut, status_code=201)
async def create_share(
    client_email: str = Form(...),
    deal_id: Optional[int] = Form(None),
    contract_type: Optional[str] = Form(None),
    title: Optional[str] = Form(None),
    notes: Optional[str] = Form(None),
    link: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
    user: User = Depends(require_role(SUPER_ADMIN_ROLE, ADMIN_ROLE, MANAGER_ROLE)),
    db: Session = Depends(get_db),
):
    if user.role != SUPER_ADMIN_ROLE and not user.tenant_id:
        raise HTTPException(400, "User has no tenant")

    # Save uploaded file (if any)
    file_path: Optional[str] = None
    if file is not None and file.filename:
        safe_name = f"{secrets.token_hex(8)}_{file.filename}"
        file_path = os.path.join(UPLOAD_DIR, safe_name)
        with open(file_path, "wb") as f:
            f.write(await file.read())

    row = ClientPortalAccess(
        tenant_id=user.tenant_id or 0,
        deal_id=deal_id,
        client_email=client_email,
        contract_type=contract_type,
        title=title,
        notes=notes,
        link=link,
        file_path=file_path,
        kind="share",
        status="pending",
        created_by=user.id,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


# ============================================================
# SHARES — LIST  (Portal activity)
# ============================================================
@router.get("/shares", response_model=List[ClientPortalOut])
def list_shares(
    user: User = Depends(require_role(SUPER_ADMIN_ROLE, ADMIN_ROLE, MANAGER_ROLE)),
    db: Session = Depends(get_db),
):
    q = db.query(ClientPortalAccess).filter(ClientPortalAccess.kind == "share")
    if user.role != SUPER_ADMIN_ROLE:
        if not user.tenant_id:
            raise HTTPException(400, "User has no tenant")
        q = q.filter(ClientPortalAccess.tenant_id == user.tenant_id)
    return q.order_by(ClientPortalAccess.created_at.desc()).limit(100).all()


# ============================================================
# CLIENT PORTAL — LIST ALL (no is_active filter)
# ============================================================
@router.get("/client-portal", response_model=List[ClientPortalOut])
def list_client_portal(
    user: User = Depends(require_role(SUPER_ADMIN_ROLE, ADMIN_ROLE, MANAGER_ROLE)),
    db: Session = Depends(get_db),
):
    q = db.query(ClientPortalAccess)
    if user.role != SUPER_ADMIN_ROLE:
        if not user.tenant_id:
            raise HTTPException(400, "User has no tenant")
        q = q.filter(ClientPortalAccess.tenant_id == user.tenant_id)
    return q.order_by(desc(ClientPortalAccess.created_at)).limit(200).all()


# ============================================================
# INVOICES — LIST
# ============================================================
@router.get("/invoices", response_model=List[InvoiceOut])
def list_invoices(
    tenant_id: Optional[int] = Query(None),
    status: Optional[str] = Query(None),
    user: User = Depends(require_role(SUPER_ADMIN_ROLE, ADMIN_ROLE, MANAGER_ROLE)),
    db: Session = Depends(get_db),
):
    q = db.query(Invoice)
    if user.role != SUPER_ADMIN_ROLE:
        if not user.tenant_id:
            raise HTTPException(400, "User has no tenant")
        q = q.filter(Invoice.tenant_id == user.tenant_id)
    elif tenant_id:
        q = q.filter(Invoice.tenant_id == tenant_id)

    if status:
        q = q.filter(Invoice.status == status)

    return q.order_by(desc(Invoice.issued_at)).limit(200).all()


# ============================================================
# INVOICES — CREATE
# ============================================================
@router.post("/invoices", response_model=InvoiceOut, status_code=201)
def create_invoice(
    payload: InvoiceCreate,
    user: User = Depends(require_role(SUPER_ADMIN_ROLE, ADMIN_ROLE, MANAGER_ROLE)),
    db: Session = Depends(get_db),
):
    if not user.tenant_id:
        raise HTTPException(400, "User has no tenant")

    row = Invoice(
        tenant_id=user.tenant_id,
        client_id=payload.client_id,
        number=payload.number,
        amount=payload.amount,
        currency=payload.currency,
        status="draft",
        notes=payload.notes,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row

# ============================================================
# MY SHARED ITEMS — Agency Client Portal (client-facing)
# ============================================================

@router.get("/my-shares", response_model=List[ClientPortalOut])
def my_shares(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Return all shares sent TO the currently logged-in user's email.
    This is what the client sees in their portal.
    """
    if not user.email:
        raise HTTPException(400, "User has no email")

    q = (
        db.query(ClientPortalAccess)
        .filter(
            ClientPortalAccess.client_email == user.email,
            ClientPortalAccess.kind == "share",
        )
        .order_by(ClientPortalAccess.created_at.desc())
    )
    return q.all()