"""
Approval Process — Zoho-style auto-submission + record locking.
The existing `Approval` model records runtime approval steps.
This model defines the PROCESS template.
"""
from sqlalchemy import (
    Column, Integer, String, Boolean, JSON, DateTime, ForeignKey,
)
from sqlalchemy.sql import func
from app.db.database import Base


class ApprovalProcess(Base):
    __tablename__ = "approval_processes"

    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id"), index=True, nullable=True)
    name = Column(String(200), nullable=False)
    module = Column(String(50), nullable=False, index=True)      # "Application" | "Disbursal"

    entry_criteria = Column(JSON, nullable=False, default=dict)
    # {"amount": {">": 500000}}

    # Multi-level:
    # [
    #   {"level": 1, "approver_role": "manager",   "sla_hours": 24},
    #   {"level": 2, "approver_role": "admin",     "sla_hours": 48},
    # ]
    approval_levels = Column(JSON, nullable=False)

    lock_record = Column(Boolean, default=True)
    escalate_on_breach = Column(Boolean, default=True)
    escalation_role = Column(String(30), nullable=True)          # "admin"

    is_sandbox = Column(Boolean, default=False, index=True)
    deployed_from = Column(Integer, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())