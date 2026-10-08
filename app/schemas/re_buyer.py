"""
Real Estate CRM — buyer portal schemas.

Read-only projections of CRM entities as exposed to buyers.
"""

from datetime import date, datetime
from decimal import Decimal
from typing import List, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class BuyerDealOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    uuid: UUID
    stage: str
    doc_status: str
    property_title: Optional[str] = None
    property_tower: Optional[str] = None
    property_unit_no: Optional[str] = None
    property_location: Optional[str] = None
    property_city: Optional[str] = None
    expected_value: Decimal
    final_value: Decimal
    booking_amount: Decimal
    booking_date: Optional[date] = None
    created_at: datetime


class BuyerPaymentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    deal_id: int
    milestone: str
    amount: Decimal
    paid_amount: Decimal
    due_date: Optional[date] = None
    paid_on: Optional[date] = None
    status: str
    reported_at: Optional[datetime] = None
    reported_amount: Optional[Decimal] = None
    reported_ref: Optional[str] = None
    confirmed_at: Optional[datetime] = None


class BuyerDocumentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    deal_id: int
    doc_type: str
    file_url: Optional[str] = None
    file_name: Optional[str] = None
    file_size: Optional[int] = None
    status: str
    verified_at: Optional[datetime] = None
    rejection_reason: Optional[str] = None
    created_at: datetime


class BuyerPortalOut(BaseModel):
    deals: List[BuyerDealOut]
    payments: List[BuyerPaymentOut]
    documents: List[BuyerDocumentOut]


class BuyerPaymentReportRequest(BaseModel):
    payment_id: int
    amount: Decimal = Field(..., gt=0)
    reference: Optional[str] = Field(None, max_length=100)


class BuyerDocumentUploadRequest(BaseModel):
    deal_id: int
    doc_type: str = Field(..., min_length=1, max_length=100)
    file_url: Optional[str] = None
    file_name: Optional[str] = None
    file_size: Optional[int] = None