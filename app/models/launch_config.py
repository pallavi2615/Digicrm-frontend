from sqlalchemy import Column, Integer, String, JSON, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.database import Base

class LaunchConfiguration(Base):
    __tablename__ = "launch_configurations"

    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id", ondelete="CASCADE"), unique=True)
    
    industry_key = Column(String(50), nullable=False) # "finance", "it"
    template_name = Column(String(100))
    
    # Saara config JSON me save hoga (stages, modules, fields, etc.)
    configuration = Column(JSON, nullable=False) 
    enabled_modules = Column(JSON, nullable=False) # ["core", "sales", "finance"]

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    tenant = relationship("Tenant", backref="launch_record")