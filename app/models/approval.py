"""
Runtime Approval table.
One row per approval step (level 1, level 2, etc.) for any entity
(Application, Disbursal, Lead, etc.).

The ApprovalProcess model defines the TEMPLATE.
This Approval model records the ACTUAL approval events.
"""
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime, ForeignKey,
)
from sqlalchemy.sql import func
from app.db.database import Base


class Approval(Base):
    __tablename__ = "approvals"

    id = Column(Integer, primary_key=True, index=True)

    # ── Tenancy / routing ──
    tenant_id = Column(Integer, ForeignKey("tenants.id"), index=True, nullable=True)
    branch_id = Column(Integer, nullable=True, index=True)
    team_id = Column(Integer, nullable=True, index=True)
    assigned_to = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)

    # ── Which record is being approved ──
    entity_type = Column(String(50), nullable=False, index=True)
    # e.g. "Application", "Disbursal", "Lead"

    entity_id = Column(Integer, nullable=False, index=True)

    # Convenience FK (used by reports)
    application_id = Column(Integer, ForeignKey("applications.id"), nullable=True, index=True)

    # ── Multi-level approval ──
    level = Column(Integer, default=1, nullable=False)
    # 1 = maker, 2 = checker, 3 = manager, ...

    approver_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)

    status = Column(String(20), default="pending", nullable=False, index=True)
    # pending | approved | rejected | escalated | cancelled

    # ── Decision metadata ──
    decided_at = Column(DateTime(timezone=True), nullable=True)
    tat_hours = Column(Float, nullable=True)      # decided_at - created_at in hours
    comments = Column(String(1000), nullable=True)
    reason = Column(String(500), nullable=True)   # for rejection/override audit

    # ── SLA / escalation ──
    sla_deadline = Column(DateTime(timezone=True), nullable=True)
    is_escalated = Column(Boolean, default=False)
    escalated_at = Column(DateTime(timezone=True), nullable=True)

    # ── Record lock (set by ApprovalProcess.lock_record) ──
    is_record_locked = Column(Boolean, default=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())