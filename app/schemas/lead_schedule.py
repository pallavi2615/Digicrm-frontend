from pydantic import BaseModel, Field, field_validator
from typing import Optional
from datetime import datetime
from app.models.lead_schedule import ScheduleStatus, SchedulePriority


class LeadScheduleCreate(BaseModel):
    configured_fields: Optional[dict] = None
    lead_id: int
    activity_type: str = Field(..., min_length=1, max_length=50)
    activity_label: Optional[str] = Field(None, max_length=100)

    title: str = Field(..., min_length=1, max_length=255)
    notes: Optional[str] = None

    attachment_url: Optional[str] = None
    attachment_name: Optional[str] = None

    scheduled_at: datetime
    duration_minutes: int = 30
    reminder_minutes_before: int = 15
    priority: SchedulePriority = SchedulePriority.MEDIUM

    @field_validator("activity_type")
    @classmethod
    def normalize_type(cls, v: str) -> str:
        return v.strip().lower().replace(" ", "_")


class LeadScheduleUpdate(BaseModel):
    configured_fields: Optional[dict] = None
    activity_type: Optional[str] = None
    activity_label: Optional[str] = None
    title: Optional[str] = None
    notes: Optional[str] = None
    attachment_url: Optional[str] = None
    attachment_name: Optional[str] = None
    scheduled_at: Optional[datetime] = None
    duration_minutes: Optional[int] = None
    reminder_minutes_before: Optional[int] = None
    status: Optional[ScheduleStatus] = None
    priority: Optional[SchedulePriority] = None


class LeadScheduleResponse(BaseModel):
    custom_fields: Optional[dict] = None
    id: int
    tenant_id: int
    lead_id: int
    user_id: int
    activity_type: str
    activity_label: Optional[str] = None
    display_type: Optional[str] = None
    status: ScheduleStatus
    priority: SchedulePriority
    title: str
    notes: Optional[str] = None
    attachment_url: Optional[str] = None
    attachment_name: Optional[str] = None
    scheduled_at: datetime
    duration_minutes: int
    reminder_minutes_before: int
    reminder_sent: bool
    completed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    lead_name: Optional[str] = None
    lead_company: Optional[str] = None
    user_name: Optional[str] = None

    class Config:
        from_attributes = True