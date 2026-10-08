from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List
from datetime import datetime
from decimal import Decimal
from uuid import UUID


# ==================== ACCOUNTS ====================

class PayoutAccountCreate(BaseModel):
    holder_name: str = Field(..., min_length=1, max_length=255)
    bank_name: Optional[str] = Field(None, max_length=255)
    account_number: Optional[str] = Field(None, max_length=50)
    ifsc: Optional[str] = Field(None, max_length=20)
    upi_id: Optional[str] = Field(None, max_length=100)


class PayoutAccountUpdate(BaseModel):
    holder_name: Optional[str] = Field(None, min_length=1, max_length=255)
    bank_name: Optional[str] = None
    account_number: Optional[str] = None
    ifsc: Optional[str] = None
    upi_id: Optional[str] = None
    is_active: Optional[bool] = None


class PayoutAccountOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    uuid: UUID
    tenant_id: int
    user_id: int
    affiliate_id: Optional[UUID] = None
    holder_name: str
    bank_name: Optional[str] = None
    account_number: Optional[str] = None
    ifsc: Optional[str] = None
    upi_id: Optional[str] = None
    balance: Decimal
    is_demo: bool
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None


# ==================== TRANSFERS ====================

class PayoutTransferCreate(BaseModel):
    account_id: int
    amount: Decimal = Field(..., gt=0)
    utr: Optional[str] = Field(None, max_length=100)
    note: Optional[str] = Field("Manual transfer", max_length=500)


class PayoutTransferOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    uuid: UUID
    tenant_id: int
    account_id: int
    amount: Decimal
    utr: Optional[str] = None
    note: Optional[str] = None
    created_by: Optional[int] = None
    created_at: datetime


# ==================== COMBINED ====================

class PayoutDashboardOut(BaseModel):
    accounts: List[PayoutAccountOut]
    transfers: List[PayoutTransferOut]