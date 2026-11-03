"""
Workflow Rules — Zoho-style trigger/condition/action automation.
"""
from sqlalchemy import (
    Column, Integer, String, Boolean, JSON, DateTime, ForeignKey, Float,
)
from sqlalchemy.sql import func
from app.db.database import Base


class WorkflowRule(Base):
    __tablename__ = "workflow_rules"

    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id"), index=True, nullable=True)
    name = Column(String(200), nullable=False)
    module = Column(String(50), nullable=False, index=True)

    # Trigger
    trigger_type = Column(String(30), nullable=False, index=True)
    # create | edit | field_update | date_field | approval_action
    trigger_field = Column(String(50), nullable=True)             # for field_update
    trigger_offset_hours = Column(Integer, nullable=True)         # for date_field (e.g. -24 = 1 day before)

    # Condition
    conditions = Column(JSON, nullable=False, default=list)
    # [{"field": "amount", "op": ">", "value": 100000}]
    condition_logic = Column(String(5), default="and")            # and | or

    # Metadata
    priority = Column(Integer, default=100)                       # lower = runs first
    is_sandbox = Column(Boolean, default=False, index=True)
    deployed_from = Column(Integer, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class WorkflowAction(Base):
    __tablename__ = "workflow_actions"

    id = Column(Integer, primary_key=True, index=True)
    rule_id = Column(Integer, ForeignKey("workflow_rules.id"), index=True, nullable=False)

    action_type = Column(String(30), nullable=False)
    # email | task | field_update | webhook | function | create_record | approval_submit

    action_config = Column(JSON, nullable=False)
    # email:     {"to": "assigned_to.email", "subject": "...", "body": "..."}
    # task:      {"title": "...", "assignee_field": "assigned_to", "due_in_hours": 24}
    # field_update: {"field": "priority", "value": "high"}
    # webhook:   {"url": "...", "method": "POST", "headers": {...}, "secret_ref": "..."}
    # approval_submit: {"approval_process_id": 5}

    is_instant = Column(Boolean, default=True)                    # False = scheduled
    delay_hours = Column(Integer, nullable=True)                  # used when is_instant=False
    sequence = Column(Integer, default=100)                       # execution order within rule


class WorkflowExecutionLog(Base):
    __tablename__ = "workflow_execution_logs"

    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id"), index=True, nullable=True)
    rule_id = Column(Integer, ForeignKey("workflow_rules.id"), index=True)
    record_module = Column(String(50), nullable=False)
    record_id = Column(Integer, nullable=False, index=True)

    status = Column(String(20), default="pending", index=True)    # pending | success | failed | retrying
    attempt = Column(Integer, default=1)
    error = Column(String(2000), nullable=True)
    payload_snapshot = Column(JSON, nullable=True)                # record state at trigger time

    started_at = Column(DateTime(timezone=True), server_default=func.now())
    finished_at = Column(DateTime(timezone=True), nullable=True)