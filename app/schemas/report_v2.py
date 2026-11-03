"""
Pydantic schemas for Module 15 — Reports, Dashboards & MIS.
Kept separate from app/schemas/report.py (legacy).
"""
from pydantic import BaseModel
from typing import Optional, List, Dict, Any, Literal
from datetime import datetime


# ════════════════════════════════════════════════════════════════════
# COMMON
# ════════════════════════════════════════════════════════════════════

class MetricCard(BaseModel):
    key: str
    label: str
    value: float
    delta_pct: Optional[float] = None
    unit: Optional[str] = None


class ChartPoint(BaseModel):
    label: str
    value: float
    meta: Optional[Dict[str, Any]] = None


class TableColumn(BaseModel):
    key: str
    label: str
    type: Literal["string", "number", "currency", "percent", "date"] = "string"


class ReportTable(BaseModel):
    columns: List[TableColumn]
    rows: List[Dict[str, Any]]
    total_rows: int


class FilterMeta(BaseModel):
    date_from: Optional[datetime] = None
    date_to: Optional[datetime] = None
    branch_id: Optional[int] = None
    team_id: Optional[int] = None
    user_id: Optional[int] = None
    product_id: Optional[int] = None
    source: Optional[str] = None
    campaign_id: Optional[int] = None
    tenant_id: Optional[int] = None


class DashboardFilterField(BaseModel):
    field: str
    operator: Literal["in", "before", "after", "between"] = "in"
    values: List[Any]


# ════════════════════════════════════════════════════════════════════
# 1. EXECUTIVE DASHBOARD
# ════════════════════════════════════════════════════════════════════

class ExecutiveDashboard(BaseModel):
    cards: List[MetricCard]
    funnel: List[ChartPoint]
    revenue_trend: List[ChartPoint]
    stage_drop_off: List[Dict[str, Any]]
    approval_breakdown: List[ChartPoint]


# ════════════════════════════════════════════════════════════════════
# 2. FUNNEL
# ════════════════════════════════════════════════════════════════════

class FunnelStage(BaseModel):
    stage: str
    count: int
    conversion_from_prev: float
    drop_off_from_prev: float


class FunnelReport(BaseModel):
    stages: List[FunnelStage]
    overall_conversion: float


# ════════════════════════════════════════════════════════════════════
# 3. ACQUISITION
# ════════════════════════════════════════════════════════════════════

class AcquisitionRow(BaseModel):
    dimension: str
    leads: int
    qualified: int
    applications: int
    disbursed: int
    conversion_rate: float
    revenue: float


class AcquisitionReport(BaseModel):
    dimension_type: Literal["source", "campaign", "product"]
    rows: List[AcquisitionRow]
    totals: Dict[str, Any]


# ════════════════════════════════════════════════════════════════════
# 4. PRODUCTIVITY
# ════════════════════════════════════════════════════════════════════

class ProductivityRow(BaseModel):
    owner_id: Optional[int] = None
    owner_name: str
    branch: Optional[str] = None
    team: Optional[str] = None
    leads: int
    applications: int
    approvals: int
    disbursed_amount: float
    tasks_completed: int
    conversion_rate: float


class ProductivityReport(BaseModel):
    level: Literal["branch", "team", "manager", "employee"]
    rows: List[ProductivityRow]
    totals: Dict[str, Any]


# ════════════════════════════════════════════════════════════════════
# 5. LENDER TAT
# ════════════════════════════════════════════════════════════════════

class LenderTATRow(BaseModel):
    lender_id: int
    lender_name: str
    logins: int
    approvals: int
    rejections: int
    pending: int
    approval_rate: float
    avg_tat_hours: float
    p90_tat_hours: float


class LenderTATReport(BaseModel):
    rows: List[LenderTATRow]
    overall: Dict[str, Any]


# ════════════════════════════════════════════════════════════════════
# 6. PARTNER
# ════════════════════════════════════════════════════════════════════

class PartnerRow(BaseModel):
    partner_id: int
    partner_name: str
    tier: Optional[str] = None
    files_logged: int
    files_disbursed: int
    pending_files: int
    disbursed_amount: float
    commission_earned: float
    commission_pending: float
    conversion_rate: float


class PartnerReport(BaseModel):
    rows: List[PartnerRow]
    totals: Dict[str, Any]


# ════════════════════════════════════════════════════════════════════
# 7. VERIFICATION
# ════════════════════════════════════════════════════════════════════

class VerificationRow(BaseModel):
    provider_id: Optional[int] = None
    provider_name: str
    total: int
    passed: int
    failed: int
    exceptions: int
    pass_rate: float
    avg_tat_hours: float


class VerificationReport(BaseModel):
    by_provider: List[VerificationRow]
    exception_queue_size: int
    overall: Dict[str, Any]


# ════════════════════════════════════════════════════════════════════
# 8. COLLECTIONS
# ════════════════════════════════════════════════════════════════════

class CollectionBucket(BaseModel):
    bucket: str
    accounts: int
    overdue_amount: float
    collected: float
    recovery_pct: float


class PTPRow(BaseModel):
    agent_id: int
    agent_name: str
    ptp_count: int
    ptp_kept: int
    ptp_broken: int
    ptp_conversion: float


class CollectionsReport(BaseModel):
    dpd_buckets: List[CollectionBucket]
    ptp_performance: List[PTPRow]
    agency_performance: List[Dict[str, Any]]
    overall: Dict[str, Any]


# ════════════════════════════════════════════════════════════════════
# 9. MARKETING
# ════════════════════════════════════════════════════════════════════

class MarketingRow(BaseModel):
    campaign_id: int
    campaign_name: str
    spend: float
    leads: int
    qualified: int
    conversions: int
    revenue: float
    cac: float
    roas: float


class MarketingReport(BaseModel):
    rows: List[MarketingRow]
    totals: Dict[str, Any]


# ════════════════════════════════════════════════════════════════════
# 10. SERVICE / SLA
# ════════════════════════════════════════════════════════════════════

class ServiceSLARow(BaseModel):
    team_id: Optional[int] = None
    team_name: str
    total_tickets: int
    resolved_within_sla: int
    breached: int
    sla_compliance_pct: float
    avg_resolution_hours: float


class ServiceReport(BaseModel):
    by_team: List[ServiceSLARow]
    complaint_categories: List[ChartPoint]
    overall: Dict[str, Any]


# ════════════════════════════════════════════════════════════════════
# 11. SAVED REPORTS / EXPORT / DASHBOARDS
# ════════════════════════════════════════════════════════════════════

class SavedReportCreate(BaseModel):
    name: str
    report_key: str
    filters: FilterMeta
    columns: Optional[List[str]] = None
    is_shared: bool = False
    shared_with_roles: Optional[List[str]] = None


class SavedReportOut(SavedReportCreate):
    id: int
    owner_id: int
    created_at: datetime
    class Config:
        from_attributes = True


class ExportRequest(BaseModel):
    report_key: str
    filters: FilterMeta
    format: Literal["csv", "xlsx", "pdf"] = "csv"
    columns: Optional[List[str]] = None


class DashboardCreate(BaseModel):
    name: str
    description: Optional[str] = None
    share_mode: Literal["only_me", "all", "custom"] = "only_me"


class DashboardOut(BaseModel):
    id: int
    name: str
    description: Optional[str]
    share_mode: str
    owner_id: int
    created_at: datetime
    class Config:
        from_attributes = True


class DrilldownRow(BaseModel):
    id: int
    data: Dict[str, Any]