# app/models/reports_module.py
# ═══════════════════════════════════════════════════════════════════
# Module 15 — Saved Reports, Scheduled Exports, Quota
# (Dashboard model REMOVED — already exists elsewhere)
# ═══════════════════════════════════════════════════════════════════

from sqlalchemy import (
    Column, Integer, String, Boolean, DateTime, JSON, ForeignKey,
)
from sqlalchemy.sql import func
from app.db.database import Base


# ═══════════════════════════════════════════════════════════════
# 1. SAVED REPORT
# ═══════════════════════════════════════════════════════════════
class SavedReport(Base):
    __tablename__ = "saved_reports"

    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), index=True, nullable=True)
    owner_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)

    name = Column(String(200), nullable=False)
    report_key = Column(String(100), nullable=False)
    filters = Column(JSON, default=dict)
    columns = Column(JSON, nullable=True)
    sort_by = Column(String(100), nullable=True)
    sort_dir = Column(String(10), default="desc")

    is_shared = Column(Boolean, default=False)
    shared_with_roles = Column(JSON, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


# ═══════════════════════════════════════════════════════════════
# 2. SCHEDULED EXPORT
# ═══════════════════════════════════════════════════════════════
class ScheduledExport(Base):
    __tablename__ = "scheduled_exports"

    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), index=True, nullable=True)
    saved_report_id = Column(Integer, ForeignKey("saved_reports.id", ondelete="CASCADE"), nullable=False)
    owner_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)

    format = Column(String(10), default="xlsx")
    frequency = Column(String(10), default="weekly")
    start_date = Column(String(10), nullable=True)
    start_time = Column(String(5), default="08:00")
    recipients = Column(JSON, default=list)
    max_records = Column(Integer, default=2000)
    is_active = Column(Boolean, default=True)
    last_run_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


# ═══════════════════════════════════════════════════════════════
# 3. EXPORT QUOTA
# ═══════════════════════════════════════════════════════════════
class ExportQuota(Base):
    __tablename__ = "export_quotas"

    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), index=True, nullable=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    date = Column(String(10), index=True, nullable=False)
    count = Column(Integer, default=0)