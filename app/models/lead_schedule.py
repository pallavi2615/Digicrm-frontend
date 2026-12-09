from sqlalchemy import JSON
from sqlalchemy import (
    Column, Integer, String, Text, DateTime, ForeignKey,
    Boolean, Enum,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.database import Base
import enum


class ScheduleStatus(str, enum.Enum):
    PENDING = "pending"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    MISSED = "missed"


class SchedulePriority(str, enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"


COMMON_ACTIVITY_TYPES = [
    "call",
    "email",
    "meeting",
    "proposal",
    "demo",
    "followup",
    "contract",
    "site_visit",
    "reminder",
    "other",
]


class LeadSchedule(Base):
    __tablename__ = "lead_schedules"
    custom_fields = Column(JSON, default=dict)

    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id"), nullable=False, index=True)
    lead_id = Column(
        Integer, ForeignKey("leads.id", ondelete="CASCADE"), nullable=False, index=True
    )
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)

    activity_type = Column(String(50), nullable=False, default="call")
    activity_label = Column(String(100), nullable=True)

    status = Column(
        Enum(ScheduleStatus), default=ScheduleStatus.PENDING, nullable=False
    )
    priority = Column(
        Enum(SchedulePriority), default=SchedulePriority.MEDIUM, nullable=False
    )

    title = Column(String(255), nullable=False)
    notes = Column(Text, nullable=True)
    

    attachment_url = Column(String(500), nullable=True)
    attachment_name = Column(String(255), nullable=True)

    scheduled_at = Column(DateTime(timezone=True), nullable=False, index=True)
    duration_minutes = Column(Integer, default=30)
    reminder_minutes_before = Column(Integer, default=5)

    reminder_sent = Column(Boolean, default=False, nullable=False)
    completed_at = Column(DateTime(timezone=True), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    lead = relationship("Lead", backref="schedules")
    user = relationship("User")

    @property
    def display_type(self) -> str:
        if self.activity_label:
            return self.activity_label
        return (self.activity_type or "other").replace("_", " ").title()