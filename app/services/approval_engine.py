"""
Approval Process engine — auto-submit + lock + multi-level routing.
"""
from datetime import datetime
from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models.approval_process import ApprovalProcess
from app.models.approval import Approval
from app.services.condition_engine import evaluate


def _flatten(criteria: dict) -> list:
    out = []
    for field, ops in (criteria or {}).items():
        if isinstance(ops, dict):
            for op, val in ops.items():
                out.append({"field": field, "op": op, "value": val})
        else:
            out.append({"field": field, "op": "==", "value": ops})
    return out


def auto_submit(db: Session, record, process_id: int = None):
    """Called after create/update — decides whether to open an approval."""
    module = record.__class__.__name__
    tenant_id = getattr(record, "tenant_id", None)

    procs = db.query(ApprovalProcess).filter(
        ApprovalProcess.module == module,
        ApprovalProcess.is_active == True,          # noqa: E712
        ApprovalProcess.is_sandbox == False,        # noqa: E712
    )
    if process_id:
        procs = procs.filter(ApprovalProcess.id == process_id)
    if tenant_id:
        procs = procs.filter(ApprovalProcess.tenant_id == tenant_id)

    for proc in procs.all():
        if proc.entry_criteria and not evaluate(record, _flatten(proc.entry_criteria), "and"):
            continue

        # Already in approval?
        existing = db.query(Approval).filter_by(
            entity_type=module, entity_id=record.id, status="pending",
        ).first()
        if existing:
            continue

        _open_approval(db, proc, record)
        return proc

    return None


def _open_approval(db: Session, proc: ApprovalProcess, record):
    level_cfg = (proc.approval_levels or [{}])[0]
    db.add(Approval(
        tenant_id=getattr(record, "tenant_id", None),
        branch_id=getattr(record, "branch_id", None),
        team_id=getattr(record, "team_id", None),
        entity_type=record.__class__.__name__,
        entity_id=record.id,
        level=level_cfg.get("level", 1),
        status="pending",
    ))
    if proc.lock_record:
        if hasattr(record, "is_locked"):
            record.is_locked = True
        db.add(record)
    db.commit()


def approve(db: Session, approval_id: int, user, comments: str = None):
    a = db.query(Approval).filter_by(id=approval_id).first()
    if not a or a.status != "pending":
        raise HTTPException(400, "Not pending")

    a.status = "approved"
    a.approver_id = user.id
    a.decided_at = datetime.utcnow()
    a.tat_hours = (a.decided_at - a.created_at).total_seconds() / 3600
    a.comments = comments
    db.add(a); db.commit()

    proc = _find_process(db, a)
    if proc:
        # Advance to next level
        next_level = _next_level(proc, a.level)
        if next_level:
            db.add(Approval(
                tenant_id=a.tenant_id, branch_id=a.branch_id, team_id=a.team_id,
                entity_type=a.entity_type, entity_id=a.entity_id,
                level=next_level["level"], status="pending",
            ))
            db.commit()
        else:
            _unlock_record(db, a)

    # Fire workflow rule
    from app.services.workflow_engine import run_rules
    record = _load_record(db, a.entity_type, a.entity_id)
    if record:
        run_rules(db, record, event="approval_action")


def reject(db: Session, approval_id: int, user, reason: str):
    a = db.query(Approval).filter_by(id=approval_id).first()
    if not a or a.status != "pending":
        raise HTTPException(400, "Not pending")

    a.status = "rejected"
    a.approver_id = user.id
    a.decided_at = datetime.utcnow()
    a.tat_hours = (a.decided_at - a.created_at).total_seconds() / 3600
    a.reason = reason
    db.add(a); db.commit()

    _unlock_record(db, a)


def _find_process(db, a):
    return db.query(ApprovalProcess).filter_by(
        module=a.entity_type, is_active=True,
    ).first()


def _next_level(proc, current_level):
    for lvl in (proc.approval_levels or []):
        if lvl.get("level") == current_level + 1:
            return lvl
    return None


def _unlock_record(db, a):
    record = _load_record(db, a.entity_type, a.entity_id)
    if record and hasattr(record, "is_locked"):
        record.is_locked = False
        db.add(record); db.commit()


def _load_record(db, entity_type, entity_id):
    from app.db.database import Base
    for mapper in Base.registry.mappers:
        cls = mapper.class_
        if cls.__name__ == entity_type:
            return db.query(cls).filter_by(id=entity_id).first()
    return None