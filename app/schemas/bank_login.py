from datetime import date, datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator

BankStatus = Literal["draft", "logged_in", "under_review", "sanctioned", "rejected", "withdrawn"]


class BankLoginFields(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid", allow_inf_nan=False)
    login_date: date
    bank_application_number: str | None = Field(None, max_length=100)
    banker_name: str | None = Field(None, max_length=100)
    banker_email: EmailStr | None = Field(None, max_length=150)
    banker_phone: str | None = Field(None, max_length=30)
    status: BankStatus = "draft"
    sanction_date: date | None = None
    sanctioned_amount: float | None = Field(None, gt=0)
    interest_rate: float | None = Field(None, ge=0, le=50)
    tenure_months: int | None = Field(None, gt=0, le=360)
    processing_fee: float | None = Field(None, ge=0)
    rejection_date: date | None = None
    rejection_reason: str | None = Field(None, max_length=5000)
    notes: str | None = Field(None, max_length=5000)

    @field_validator("bank_application_number", "banker_name", "banker_email", "banker_phone", "rejection_reason", "notes", mode="before")
    @classmethod
    def normalize(cls, value):
        return (value.strip() or None) if isinstance(value, str) else value

    @model_validator(mode="after")
    def validate_outcome(self):
        if self.status == "sanctioned":
            if any(v is None for v in (self.sanction_date, self.sanctioned_amount, self.interest_rate, self.tenure_months)):
                raise ValueError("Sanction date, amount, interest rate and tenure are required")
            if self.sanction_date < self.login_date:
                raise ValueError("Sanction date cannot precede login date")
        elif any(v is not None for v in (self.sanction_date, self.sanctioned_amount, self.interest_rate, self.tenure_months, self.processing_fee)):
            raise ValueError("Sanction terms are only valid for sanctioned bank applications")
        if self.status == "rejected":
            if not self.rejection_date or not self.rejection_reason:
                raise ValueError("Rejection date and reason are required")
            if self.rejection_date < self.login_date:
                raise ValueError("Rejection date cannot precede login date")
        elif self.rejection_date is not None or self.rejection_reason is not None:
            raise ValueError("Rejection details are only valid for rejected bank applications")
        return self


class BankLoginCreate(BankLoginFields):
    lender_id: int = Field(gt=0)


class QueryCreate(BaseModel):
    priority: Literal["low", "medium", "high"] = "medium"
    due_at: datetime | None = None
    assigned_to: int | None = Field(None, gt=0)
    @field_validator("due_at")
    @classmethod
    def aware(cls, value):
        if value is not None and value.utcoffset() is None:
            raise ValueError("Deadline requires a timezone")
        return value

    question: str = Field(min_length=1, max_length=5000)
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")


class QueryResolve(BaseModel):
    resolution: str = Field(min_length=1, max_length=5000)
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
