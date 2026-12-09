from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, model_validator

Product = Literal["fresh_home_loan", "balance_transfer", "top_up", "loan_against_property"]
Employment = Literal["salaried", "self_employed", "business", "student", "retired"]


class PolicyTerms(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    interest_rate_min: float = Field(gt=0, le=100)
    interest_rate_max: float = Field(gt=0, le=100)
    rate_type: Literal["fixed", "floating", "mixed"]
    processing_fee_pct: float | None = Field(None, ge=0, le=100)
    processing_fee_fixed: float | None = Field(None, ge=0)
    legal_fee: float | None = Field(None, ge=0)
    valuation_fee: float | None = Field(None, ge=0)
    other_charges: str | None = Field(None, max_length=4000)
    min_cibil: int | None = Field(None, ge=300, le=900)
    min_monthly_income: float | None = Field(None, ge=0)
    min_age: int | None = Field(None, ge=18, le=100)
    max_age: int | None = Field(None, ge=18, le=100)
    employment_types: list[Employment] = Field(default_factory=list)
    min_loan_amount: float | None = Field(None, gt=0)
    max_loan_amount: float | None = Field(None, gt=0)
    min_tenure_months: int | None = Field(None, ge=1, le=600)
    max_tenure_months: int | None = Field(None, ge=1, le=600)
    max_ltv_pct: float | None = Field(None, gt=0, le=100)
    policy_notes: str | None = Field(None, max_length=10000)
    source_reference: str | None = Field(None, max_length=2000)
    is_active: bool = True

    @model_validator(mode="after")
    def check_ranges(self):
        for low, high in [("interest_rate_min", "interest_rate_max"), ("min_age", "max_age"),
                          ("min_loan_amount", "max_loan_amount"), ("min_tenure_months", "max_tenure_months")]:
            a, b = getattr(self, low), getattr(self, high)
            if a is not None and b is not None and a > b:
                raise ValueError(f"{low} cannot exceed {high}")
        return self


class PolicyCreate(PolicyTerms):
    lender_id: int = Field(gt=0)
    product: Product
    change_reason: str = Field(min_length=1, max_length=1000)


class PolicyUpdate(PolicyTerms):
    expected_version: int = Field(gt=0)
    change_reason: str = Field(min_length=1, max_length=1000)


class PolicyResponse(PolicyTerms):
    model_config = ConfigDict(from_attributes=True)
    id: int
    lender_id: int
    lender_name: str
    lender_active: bool
    product: Product
    currency: str
    version: int
    updated_by: int | None
    created_at: datetime
    updated_at: datetime


class PolicyList(BaseModel):
    can_manage: bool
    default_currency: str
    policies: list[PolicyResponse]


class RevisionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    version: int
    snapshot: dict
    changed_by: int | None
    changed_by_name: str
    change_reason: str
    changed_at: datetime
