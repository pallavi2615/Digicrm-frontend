from sqlalchemy import (
    Column, Integer, String, DateTime, ForeignKey, Boolean, Text
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.sql import func
from app.db.database import Base


class IndustryWorkspace(Base):
    __tablename__ = "industry_workspaces"

    id              = Column(Integer, primary_key=True, index=True)
    tenant_id       = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), index=True, nullable=False)
    template_key    = Column(String(80), nullable=False)       # "default_crm", "agency_crm", ...
    industry_key    = Column(String(80), nullable=False)       # "healthcare_dental", ...
    location_type   = Column(String(20), default="single")     # single | multi | franchise
    pipeline_stages = Column(JSONB, default=list)              # [{"name": "...", "counts_as_won": false, "order": 1}]
    modules         = Column(JSONB, default=dict)              # {"sales_revenue": true, ...}
    fields          = Column(JSONB, default=list)              # ["company", "email", ...]
    automations     = Column(JSONB, default=list)              # ["new_deal_reply", ...]
    ai_agents       = Column(JSONB, default=list)              # ["lead_scoring", ...]
    defaults        = Column(JSONB, default=dict)              # {"lead_source": "Website", ...}
    description     = Column(Text, nullable=True)              # raw user text from step 1
    sample_deals    = Column(Boolean, default=False)
    is_active       = Column(Boolean, default=True, index=True)
    created_at      = Column(DateTime(timezone=True), server_default=func.now())
    updated_at      = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())