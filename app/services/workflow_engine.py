"""
Workflow Rules executor — Zoho-style trigger → condition → action.
Called from every create/update endpoint.
"""
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models.workflow_rule import (
    WorkflowRule, WorkflowAction, WorkflowExecutionLog,
)
from app.services.condition_engine import evaluate


def _module_name(record) -> str:
    return record.__class__.__name__


def run_rules(db: Session, record, event: str, changed_fields: list = None):
    """
    event: "create" | "edit" | "field_update" | "approval_action"
    """
    module = _module_name(record)
    tenant_id = getattr(record, "tenant_id", None)

    rules = (
        db.query(WorkflowRule)
        .filter(
            WorkflowRule.module == module,
            WorkflowRule.trigger_type == event,
            WorkflowRule.is_active == True,        # noqa: E712
            WorkflowRule.is_sandbox == False,      # noqa: E712
        )
    )
    if tenant_id:
        rules = rules.filter(WorkflowRule.tenant_id == tenant_id)
    rules = rules.order_by(WorkflowRule.priority).all()

    for rule in rules:
        # field_update trigger must match changed field
        if event == "field_update":
            if not rule.trigger_field or rule.trigger_field not in (changed_fields or []):
                continue

        if not evaluate(record, rule.conditions or [], rule.condition_logic or "and"):
            continue

        actions = (
            db.query(WorkflowAction)
            .filter_by(rule_id=rule.id)
            .order_by(WorkflowAction.sequence)
            .all()
        )

        for action in actions:
            _execute_action(db, rule, action, record)


def _execute_action(db: Session, rule, action, record):
    log = WorkflowExecutionLog(
        tenant_id=getattr(record, "tenant_id", None),
        rule_id=rule.id,
        record_module=_module_name(record),
        record_id=record.id,
        status="pending",
        payload_snapshot=_snapshot(record),
    )
    db.add(log); db.flush()

    try:
        if action.is_instant:
            _dispatch(db, action, record)
            log.status = "success"
        else:
            _schedule(db, action, record, log)
            log.status = "success"
        log.finished_at = datetime.utcnow()
    except Exception as e:
        log.status = "failed"
        log.error = str(e)[:2000]
        log.finished_at = datetime.utcnow()

    db.add(log)
    db.commit()


def _snapshot(record) -> dict:
    out = {}
    for col in record.__table__.columns:
        val = getattr(record, col.name, None)
        out[col.name] = val.isoformat() if hasattr(val, "isoformat") else val
    return out


def _dispatch(db: Session, action, record):
    cfg = action.action_config or {}
    kind = action.action_type

    if kind == "field_update":
        field = cfg.get("field")
        if field and hasattr(record, field):
            setattr(record, field, cfg.get("value"))
            db.add(record)

    elif kind == "task":
        _create_task(db, record, cfg)

    elif kind == "email":
        _queue_email(cfg, record)

    elif kind == "webhook":
        _call_webhook(cfg, record)

    elif kind == "approval_submit":
        from app.services.approval_engine import auto_submit
        auto_submit(db, record, cfg.get("approval_process_id"))

    elif kind == "create_record":
        _create_related(db, record, cfg)

    else:
        raise HTTPException(400, f"Unknown action type: {kind}")


def _schedule(db: Session, action, record, log):
    """Store scheduled job. A background worker (APScheduler/Celery) picks it up."""
    from app.models.scheduled_job import ScheduledJob  # see Step 8
    run_at = datetime.utcnow() + timedelta(hours=action.delay_hours or 0)
    db.add(ScheduledJob(
        tenant_id=getattr(record, "tenant_id", None),
        job_type="workflow_action",
        job_payload={
            "action_id": action.id,
            "record_module": _module_name(record),
            "record_id": record.id,
        },
        run_at=run_at,
        status="pending",
        related_log_id=log.id,
    ))


def _create_task(db: Session, record, cfg):
    from app.models.task import Task
    assignee = cfg.get("assignee_field")
    assignee_id = getattr(record, assignee, None) if assignee else None
    due = datetime.utcnow() + timedelta(hours=cfg.get("due_in_hours", 24))
    db.add(Task(
        tenant_id=getattr(record, "tenant_id", None),
        title=cfg.get("title", "Auto task"),
        status="open",
        assigned_to=assignee_id,
        due_date=due,
    ))


def _queue_email(cfg, record):
    # Plug into your existing email service
    print(f"[EMAIL] to={cfg.get('to')} subject={cfg.get('subject')} record={record.id}")


def _call_webhook(cfg, record):
    import requests
    requests.post(
        cfg["url"],
        json={"record_id": record.id, "module": _module_name(record)},
        headers=cfg.get("headers", {}),
        timeout=10,
    )


def _create_related(db: Session, record, cfg):
    # cfg: {"module": "Task", "field_map": {...}}
    print(f"[CREATE_RECORD] {cfg}")