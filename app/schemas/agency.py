from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# ─── Deal stage analytics ──────────────────────────────────
class StageAvgOut(BaseModel):
    stage: str
    avg_days: float
    now: int
    avg_current: float


class StuckDealOut(BaseModel):
    stage: str
    deal_id: int
    deal_name: str
    days_in_stage: int
    is_stuck: bool


class AgencyDeskResponse(BaseModel):
    worst_stage: Optional[str] = None
    worst_avg_days: float = 0.0
    worst_count_now: int = 0
    stage_averages: List[StageAvgOut] = []
    stuck_deals: List[StuckDealOut] = []


# ─── Client portal / shares ────────────────────────────────
class ClientPortalOut(BaseModel):
    id: int
    tenant_id: int
    deal_id: Optional[int] = None
    client_email: str
    contract_type: Optional[str] = None
    title: Optional[str] = None
    notes: Optional[str] = None
    link: Optional[str] = None
    file_path: Optional[str] = None
    kind: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Invoices ──────────────────────────────────────────────
class InvoiceCreate(BaseModel):
    number: str
    amount: float
    currency: str = "USD"
    client_id: Optional[int] = None
    notes: Optional[str] = None


class InvoiceOut(BaseModel):
    id: int
    tenant_id: int
    client_id: Optional[int] = None
    number: str
    amount: float
    currency: str
    status: str
    issued_at: Optional[datetime] = None
    due_at: Optional[datetime] = None
    paid_at: Optional[datetime] = None
    notes: Optional[str] = None

    class Config:
        from_attributes = True