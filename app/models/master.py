# app/models/master.py
from sqlalchemy import Column, Integer, String, JSON, Boolean, ForeignKey, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.db.database import Base

class ModuleMaster(Base):
    __tablename__ = "module_master"

    id = Column(Integer, primary_key=True, index=True)
    key = Column(String(50), unique=True, index=True)
    name = Column(String(100))
    description = Column(String(500))
    icon = Column(String(50), default="Circle")
    category = Column(String(50))
    is_core = Column(Boolean, default=False)
    default_enabled = Column(Boolean, default=False)
    dependencies = Column(JSON, default=list)
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)
    parent_key = Column(String(50), nullable=True, index=True)
    url_path = Column(String(100), nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    is_always_on = Column(Boolean, default=False) 

class FeatureMaster(Base):
    __tablename__ = "feature_master"

    id = Column(Integer, primary_key=True, index=True)
    module_id = Column(Integer, ForeignKey("module_master.id", ondelete="CASCADE"))
    key = Column(String(50), index=True)
    name = Column(String(100))
    description = Column(String(300))
    is_active = Column(Boolean, default=True)

class CountryMaster(Base):
    __tablename__ = "country_master"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    currency = Column(String)
    timezone = Column(String)
    timezones = Column(JSON, default=list)
    language = Column(String)
    languages = Column(JSON, default=list)
    phone_code = Column(String)
    date_format = Column(String, default="DD/MM/YYYY")
    is_active = Column(Boolean, default=True)

# ⭐ NEW: Industry Templates Setup (Fully Dynamic)
class IndustryTemplate(Base):
    __tablename__ = "industry_templates"

    id = Column(Integer, primary_key=True, index=True)
    key = Column(String(50), unique=True, index=True)
    label = Column(String(100))
    module_category = Column(String(50), nullable=True)
    is_active = Column(Boolean, default=True)

    modules = relationship("IndustryTemplateModule", back_populates="template", cascade="all, delete-orphan")
    stages = relationship("IndustryTemplateStage", back_populates="template", cascade="all, delete-orphan")

class IndustryTemplateModule(Base):
    __tablename__ = "industry_template_modules"

    id = Column(Integer, primary_key=True, index=True)
    template_id = Column(Integer, ForeignKey("industry_templates.id", ondelete="CASCADE"))
    module_key = Column(String(50))
    is_default = Column(Boolean, default=True)

    template = relationship("IndustryTemplate", back_populates="modules")

class IndustryTemplateStage(Base):
    __tablename__ = "industry_template_stages"

    id = Column(Integer, primary_key=True, index=True)
    template_id = Column(Integer, ForeignKey("industry_templates.id", ondelete="CASCADE"))
    name = Column(String(100))
    sort_order = Column(Integer, default=0)

    template = relationship("IndustryTemplate", back_populates="stages")