from pydantic import BaseModel, ConfigDict, Field
from typing import Optional, List, Literal
from datetime import datetime, date
from uuid import UUID
from decimal import Decimal


EducationKind = Literal[
    "coaching", "education", "study_abroad",
    "school", "edtech", "skill_training"
]


# ============================================================
# SETUP REQUEST
# ============================================================
class EducationSetupRequest(BaseModel):
    businessType: EducationKind
    name: str = Field("", max_length=255)
    city: str = Field("", max_length=100)
    branches: int = Field(1, ge=1, le=50)
    programs: str = Field(..., min_length=1)
    mode: str = Field("Offline", pattern="^(Offline|Online|Hybrid)$")
    feeRange: str = Field("", max_length=100)
    notes: str = Field("", max_length=1000)


# ============================================================
# AI PLAN OUTPUT
# ============================================================
class BranchPlan(BaseModel):
    name: str
    city: Optional[str] = None


class CoursePlan(BaseModel):
    name: str
    mode: str = "Offline"
    duration_months: int = 6
    fee: Decimal = Decimal("0")


class BatchPlan(BaseModel):
    name: str
    timing: Optional[str] = None
    course: Optional[str] = None


class ExtraField(BaseModel):
    key: str
    label: str
    type: str = "text"


class EducationPlanOut(BaseModel):
    businessType: EducationKind
    templateGroup: str
    subtype: str
    summary: str
    branches: List[BranchPlan]
    courses: List[CoursePlan]
    batches: List[BatchPlan]
    extraFields: List[ExtraField]
    setupId: Optional[int] = None


# ============================================================
# APPLY PLAN → CREATE TENANT + RESOURCES
# ============================================================
class ApplyEducationRequest(BaseModel):
    setupId: int
    templateName: Optional[str] = None
    locationMode: Literal["single", "multi"] = "single"
    locations: List[str] = []
    description: Optional[str] = None
    sample: bool = False


class ApplyEducationResponse(BaseModel):
    tenantId: int
    tenantName: str
    subtype: str
    branches: int
    courses: int
    batches: int
    success: bool = True


# ============================================================
# LIST / GET
# ============================================================
class EducationSetupListOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    business_type: str
    institute_name: Optional[str]
    city: Optional[str]
    status: str
    summary: Optional[str]
    created_at: datetime