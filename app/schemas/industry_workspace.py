from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime


# ─── Step 1: Describe business ─────────────────────────────
class DescribeBusinessRequest(BaseModel):
    text: str = Field(..., min_length=3, max_length=500)
    create_new: bool = False


class DescribeBusinessResponse(BaseModel):
    matched_template: Optional[str] = None      # "healthcare_crm"
    matched_industry: Optional[str] = None      # "healthcare_dental"
    location_type: Optional[str] = None         # "single" | "multi" | "franchise"
    location_count: Optional[int] = None
    confidence: float = 0.0
    reasoning: Optional[str] = None


# ─── Step 2: Templates gallery ─────────────────────────────
class TemplateCard(BaseModel):
    key: str
    label: str
    description: str
    category: Optional[str] = None
    is_default: bool = False
    status: str = "available"


# ─── Step 3: Template graph ────────────────────────────────
class PipelineStage(BaseModel):
    name: str
    counts_as_won: bool = False
    order: int


class TemplateGraph(BaseModel):
    template_key: str
    label: str
    description: str
    location_types: List[str] = ["single", "multi", "franchise"]
    pipeline_stages: List[PipelineStage]
    modules: List[Dict[str, Any]]           # [{key, label, enabled}]
    fields: List[Dict[str, Any]]            # [{key, label, enabled}]
    automations: List[Dict[str, Any]]       # [{key, label, enabled}]
    ai_agents: List[Dict[str, Any]]         # [{key, label, enabled}]
    defaults: Dict[str, Any] = {}


# ─── Step 4: Customize ─────────────────────────────────────
class CustomizeRequest(BaseModel):
    template_key: str
    location_type: str = "single"
    pipeline_stages: List[PipelineStage]
    modules: Dict[str, bool] = {}
    fields: List[str] = []
    automations: List[str] = []
    ai_agents: List[str] = []
    defaults: Dict[str, Any] = {}


# ─── Step 5: Preview + Create ──────────────────────────────
class PreviewResponse(BaseModel):
    summary: str
    template_label: str
    location_label: str
    module_count: int
    stage_count: int
    field_count: int
    automation_count: int
    ai_agent_count: int


class CreateWorkspaceRequest(CustomizeRequest):
    description: Optional[str] = None
    create_new_tenant: bool = False
    sample_deals: bool = True
    tenant_name: Optional[str] = None
    tenant_slug: Optional[str] = None


class WorkspaceOut(BaseModel):
    id: int
    tenant_id: int
    template_key: str
    industry_key: str
    location_type: str
    pipeline_stages: List[Dict[str, Any]] = []
    modules: Dict[str, Any] = {}
    fields: List[str] = []
    automations: List[str] = []
    ai_agents: List[str] = []
    defaults: Dict[str, Any] = {}
    sample_deals: bool = False
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True