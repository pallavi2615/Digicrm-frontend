# app/schemas/onboarding.py
from pydantic import BaseModel, Field
from typing import List, Optional

class BusinessRegionSchema(BaseModel):
    workspace_name: str = Field(..., min_length=2)
    legal_name: Optional[str] = None
    country: str
    currency: Optional[str] = None
    timezone: Optional[str] = None
    date_format: str = "DD/MM/YYYY"
    preferred_language: Optional[str] = None
    phone: Optional[str] = None
    postal_code: Optional[str] = None
    configured_tax: int = 0
    business_address: Optional[str] = None

class IndustrySchema(BaseModel):
    industry: str
    business_type: str

class ModulesSchema(BaseModel):
    modules: List[str]

class BrandSchema(BaseModel):
    primary_color: str
    secondary_color: str
    record_name: str
    record_name_plural: str
    logo: Optional[str] = None

class TeamAutomationSchema(BaseModel):
    requested_seats: int
    initial_team_name: Optional[str] = None
    pipeline_stages: List[str]
    enable_followup_workflows: bool
    integrations: List[str]

class LaunchWorkspaceResponse(BaseModel):
    status: str
    message: str
    redirect_url: str

class ModuleCreate(BaseModel):
    key: str
    name: str
    description: str = ""
    icon: str = "Circle"
    category: str = "core"
    is_core: bool = False
    default_enabled: bool = False
    dependencies: List[str] = []
    sort_order: int = 0
    parent_key: Optional[str] = None
    url_path: Optional[str] = None

class FeatureCreate(BaseModel):
    module_key: str
    key: str
    name: str
    description: str = ""