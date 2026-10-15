from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class WalletOut(BaseModel):
    id: int
    user_id: int
    tenant_id: Optional[int] = None
    balance: float
    allocated: float
    spent: float
    currency: str
    is_active: bool = True

    class Config:
        from_attributes = True


class WalletTransactionOut(BaseModel):
    id: int
    from_user_id: Optional[int] = None
    to_user_id: int
    amount: float
    transaction_type: str
    balance_after: float
    reference_type: Optional[str] = None
    reference_id: Optional[int] = None
    notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class AllocateRequest(BaseModel):
    to_user_id: int
    amount: float = Field(..., gt=0)
    notes: Optional[str] = None


class TopupRequest(BaseModel):
    to_user_id: int
    amount: float = Field(..., gt=0)
    notes: Optional[str] = None


class SpendRequest(BaseModel):
    amount: float = Field(..., gt=0)
    reference_type: str
    reference_id: Optional[int] = None
    notes: Optional[str] = None


class WalletSummary(BaseModel):
    user_id: int
    full_name: str
    email: str
    role: str
    wallet_balance: float
    wallet_allocated: float
    wallet_spent: float
    currency: str
    children_allocated: float
    children_balance: float


class PlatformBalanceOut(BaseModel):
    balance: float
    last_synced_at: Optional[datetime] = None