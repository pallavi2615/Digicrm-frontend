"""
ScheduledJob — persistent queue for scheduled workflow actions,
scheduled reports, and SLA escalations. Picked up by a worker.
"""
from sqlalchemy import (
    Column, Integer, String, JSON, DateTime, Boolean, ForeignKey,
)
from sqlalchemy.sql import func
from app.db.database import Base


class ScheduledJob(Base):
    __tablename__ = "scheduled_jobs"

    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id"), index=True, nullable=True)

    job_type = Column(String(30), nullable=False, index=True)
    # workflow_action | scheduled_export | sla_escalation | approval_reminder

    job_payload = Column(JSON, nullable=False)
    run_at = Column(DateTime(timezone=True), nullable=False, index=True)
    status = Column(String(20), default="pending", index=True)
    # pending | running | completed | failed

    attempt = Column(Integer, default=0)
    max_attempts = Column(Integer, default=3)
    last_error = Column(String(2000), nullable=True)

    related_log_id = Column(Integer, ForeignKey("workflow_execution_logs.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())