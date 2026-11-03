# app/api/v1/fintech/commissions.py
# NOTE: static paths (/commissions/summary...) are declared BEFORE /commissions/{id}
#       otherwise FastAPI tries to parse "summary" as an int id.
from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import desc, func
from sqlalchemy.orm import Session

from app.routes.fintech_common_routes import check_feature_access, check_module_access, is_privileged
from app.core.deps import get_current_user
from app.db.database import get_db
from app.models.fintech import Commission, CommissionStatus
from app.models.user import User
from app.schemas.fintech import (
    CommissionDispute, CommissionMarkReceived, CommissionResolve, CommissionResponse,
)
from app.services.fintech_workflow import utc_now

router = APIRouter()


def _base(db: Session, user: User):
    q = db.query(Commission).filter(Commission.tenant_id == user.tenant_id)
    return q if is_privileged(user) else q.filter(Commission.agent_id == user.id)


def _get(db: Session, commission_id: int, user: User) -> Commission:
    c = _base(db, user).filter(Commission.id == commission_id).first()
    if not c:
        raise HTTPException(404, "Commission not found")
    return c


def _status_from_amounts(c: Commission) -> CommissionStatus:
    rec = c.received_amount or 0
    if rec <= 0:
        return CommissionStatus.PENDING
    return CommissionStatus.RECEIVED if rec >= (c.net_expected or 0) else CommissionStatus.PARTIAL


@router.get("/commissions", response_model=List[CommissionResponse])
def list_commissions(
    status: Optional[CommissionStatus] = Query(None),
    agent_id: Optional[int] = Query(None),
    date_from: Optional[datetime] = Query(None),
    date_to: Optional[datetime] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    check_module_access(db, user, "commissions")
    q = _base(db, user)
    if status:
        q = q.filter(Commission.status == status)
    if agent_id:
        q = q.filter(Commission.agent_id == agent_id)
    if date_from:
        q = q.filter(Commission.created_at >= date_from)
    if date_to:
        q = q.filter(Commission.created_at <= date_to)
    return q.order_by(desc(Commission.created_at)).offset(skip).limit(limit).all()


@router.get("/commissions/summary")
def commission_summary(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    check_module_access(db, user, "commissions")
    q = db.query(
        func.count(Commission.id),
        func.coalesce(func.sum(Commission.expected_amount), 0),
        func.coalesce(func.sum(Commission.net_expected), 0),
        func.coalesce(func.sum(Commission.received_amount), 0),
    ).filter(Commission.tenant_id == user.tenant_id)
    if not is_privileged(user):
        q = q.filter(Commission.agent_id == user.id)
    n, exp, net, rec = q.first()
    return {"total_commissions": n, "total_expected": round(float(exp), 2),
            "total_net_expected": round(float(net), 2), "total_received": round(float(rec), 2),
            "total_pending": round(float(net) - float(rec), 2)}


@router.get("/commissions/summary/agent")
def commission_summary_by_agent(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    check_module_access(db, user, "commissions")
    q = db.query(
        Commission.agent_id,
        func.count(Commission.id).label("n"),
        func.coalesce(func.sum(Commission.expected_amount), 0).label("exp"),
        func.coalesce(func.sum(Commission.net_expected), 0).label("net"),
        func.coalesce(func.sum(Commission.received_amount), 0).label("rec"),
    ).filter(Commission.tenant_id == user.tenant_id)
    if not is_privileged(user):
        q = q.filter(Commission.agent_id == user.id)
    return [{
        "agent_id": r.agent_id, "total_commissions": r.n,
        "total_expected": round(float(r.exp), 2), "total_net_expected": round(float(r.net), 2),
        "total_received": round(float(r.rec), 2), "total_pending": round(float(r.net) - float(r.rec), 2),
    } for r in q.group_by(Commission.agent_id).all()]


@router.get("/commissions/{commission_id}", response_model=CommissionResponse)
def get_commission(commission_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    check_module_access(db, user, "commissions")
    return _get(db, commission_id, user)


@router.patch("/commissions/{commission_id}/received", response_model=CommissionResponse)
def mark_commission_received(commission_id: int, payload: CommissionMarkReceived,
                             db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    """received_amount is the TOTAL received so far (send the new cumulative figure for part-payments)."""
    check_feature_access(db, user, "commissions", "mark_received")
    c = _get(db, commission_id, user)
    if c.status == CommissionStatus.DISPUTED:
        raise HTTPException(409, "Commission is disputed – resolve the dispute first")
    c.received_amount = payload.received_amount
    c.received_date = payload.received_date or utc_now()
    for f in ("bank_reference", "invoice_number", "invoice_url"):
        v = getattr(payload, f)
        if v:
            setattr(c, f, v)
    c.status = _status_from_amounts(c)
    db.commit()
    db.refresh(c)
    return c


@router.patch("/commissions/{commission_id}/dispute", response_model=CommissionResponse)
def dispute_commission(commission_id: int, payload: CommissionDispute, db: Session = Depends(get_db),
                       user: User = Depends(get_current_user)):
    check_feature_access(db, user, "commissions", "dispute")
    c = _get(db, commission_id, user)
    if c.status == CommissionStatus.RECEIVED:
        raise HTTPException(409, "Fully received commission cannot be disputed")
    c.status = CommissionStatus.DISPUTED
    c.dispute_reason = payload.reason
    c.dispute_date = utc_now()
    db.commit()
    db.refresh(c)
    return c


@router.patch("/commissions/{commission_id}/resolve", response_model=CommissionResponse)
def resolve_dispute(commission_id: int, payload: CommissionResolve, db: Session = Depends(get_db),
                    user: User = Depends(get_current_user)):
    check_feature_access(db, user, "commissions", "dispute")
    c = _get(db, commission_id, user)
    if c.status != CommissionStatus.DISPUTED:
        raise HTTPException(409, "Commission is not disputed")
    c.resolution_notes = payload.resolution_notes
    c.status = _status_from_amounts(c)
    db.commit()
    db.refresh(c)
    return c