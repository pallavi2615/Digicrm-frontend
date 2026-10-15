from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime


class PANCheckRequest(BaseModel):
    pan: str = Field(..., min_length=10, max_length=10)
    name: Optional[str] = None
    reference_type: Optional[str] = None
    reference_id: Optional[int] = None


class AadhaarCheckRequest(BaseModel):
    aadhaar: str = Field(..., min_length=12, max_length=14)
    reference_type: Optional[str] = None
    reference_id: Optional[int] = None


class GSTINCheckRequest(BaseModel):
    gstin: str = Field(..., min_length=15, max_length=15)
    reference_type: Optional[str] = None
    reference_id: Optional[int] = None


class BankCheckRequest(BaseModel):
    account_number: str
    ifsc: str = Field(..., min_length=11, max_length=11)
    reference_type: Optional[str] = None
    reference_id: Optional[int] = None


class CreditBureauRequest(BaseModel):
    pan: str = Field(..., min_length=10, max_length=10)
    name: str
    mobile: str = Field(..., min_length=10, max_length=10)
    reference_type: Optional[str] = None
    reference_id: Optional[int] = None


class VerificationCheckOut(BaseModel):
    id: int
    check_type: str
    status: str
    input_masked: Optional[str] = None
    result: Dict[str, Any] = {}
    error_message: Optional[str] = None
    cost: float
    provider: Optional[str] = None
    created_at: datetime
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class CheckResponse(BaseModel):
    success: bool
    check: VerificationCheckOut
    wallet_balance_after: float
    message: str


class RecentChecksResponse(BaseModel):
    checks: List[VerificationCheckOut]
    total: int


class WalletBalanceOut(BaseModel):
    balance: float
    currency: str