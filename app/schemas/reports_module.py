# app/schemas/reports_module.py
# ═══════════════════════════════════════════════════════════════════
# Schemas — Saved Reports, Scheduled Exports, Quota
# (Dashboard schemas REMOVED)
# ═══════════════════════════════════════════════════════════════════

from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime


# ── SAVED REPORT ──
class SavedReportBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=200)
    report_key: str = Field(..., max_length=100)
    filters: Dict[str, Any] = Field(default_factory=dict)
    columns: Optional[List[str]] = None
    sort_by: Optional[str] = None
    sort_dir: str = Field("desc", pattern="^(asc|desc)$")
    is_shared: bool = False
    shared_with_roles: Optional[List[str]] = None


class SavedReportCreate(SavedReportBase):
    pass


class SavedReportUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=200)
    filters: Optional[Dict[str, Any]] = None
    columns: Optional[List[str]] = None
    sort_by: Optional[str] = None
    sort_dir: Optional[str] = Field(None, pattern="^(asc|desc)$")
    is_shared: Optional[bool] = None
    shared_with_roles: Optional[List[str]] = None


class SavedReportResponse(SavedReportBase):
    id: int
    tenant_id: Optional[int] = None
    owner_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ── SCHEDULED EXPORT ──
class ScheduledExportBase(BaseModel):
    saved_report_id: int
    format: str = Field("xlsx", pattern="^(csv|xlsx|pdf)$")
    frequency: str = Field("weekly", pattern="^(daily|weekly|monthly|yearly)$")
    start_date: Optional[str] = Field(None, max_length=10)
    start_time: str = Field("08:00", max_length=5)
    recipients: List[str] = Field(default_factory=list)
    max_records: int = Field(2000, ge=1, le=100000)
    is_active: bool = True


class ScheduledExportCreate(ScheduledExportBase):
    pass


class ScheduledExportUpdate(BaseModel):
    format: Optional[str] = Field(None, pattern="^(csv|xlsx|pdf)$")
    frequency: Optional[str] = Field(None, pattern="^(daily|weekly|monthly|yearly)$")
    start_date: Optional[str] = None
    start_time: Optional[str] = None
    recipients: Optional[List[str]] = None
    max_records: Optional[int] = Field(None, ge=1, le=100000)
    is_active: Optional[bool] = None


class ScheduledExportResponse(ScheduledExportBase):
    id: int
    tenant_id: Optional[int] = None
    owner_id: int
    last_run_at: Optional[datetime] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ── EXPORT QUOTA ──
class ExportQuotaResponse(BaseModel):
    id: int
    tenant_id: Optional[int] = None
    user_id: int
    date: str
    count: int

    model_config = ConfigDict(from_attributes=True)


class ExportQuotaStatus(BaseModel):
    date: str
    used: int
    limit: int
    remaining: int
    reset_at: str