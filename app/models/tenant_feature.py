from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, UniqueConstraint, DateTime
from sqlalchemy.sql import func
from app.db.database import Base


class TenantFeature(Base):
    """Per-tenant enabled features, derived from selected modules."""
    __tablename__ = "tenant_features"

    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), nullable=False, index=True)
    
    feature_key = Column(String(50), nullable=False)   # "leads", "calendar", "pipeline"
    module_key = Column(String(50), nullable=False)    # "crm_core", "sales_pipeline"
    
    label = Column(String(100), nullable=False)
    route = Column(String(200), nullable=False)
    icon = Column(String(50), nullable=True)
    
    is_active = Column(Boolean, default=True, nullable=False)
    order = Column(Integer, default=0, nullable=False)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    __table_args__ = (
        UniqueConstraint("tenant_id", "feature_key", name="uq_tenant_feature"),
    )