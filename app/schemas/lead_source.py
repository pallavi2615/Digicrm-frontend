"""Pydantic schemas for Lead Sources + Affiliates."""
from uuid import UUID
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


# ═══════════ CHANNELS ═══════════
class LeadChannelCreate(BaseModel):
    configured_fields: Optional[dict] = None
    name: str
    slug: Optional[str] = None
    kind: str = "manual"
    default_group_slug: Optional[str] = None
    default_pack_slug: Optional[str] = None
    monthly_cost: float = 0
    is_active: bool = True


class LeadChannelResponse(BaseModel):
    custom_fields: Optional[dict] = None
    id: UUID                          # 👈 str → UUID
    name: str
    slug: str
    kind: str
    default_group_slug: Optional[str] = None
    default_pack_slug: Optional[str] = None
    monthly_cost: Optional[float] = 0
    is_active: bool
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ═══════════ CAMPAIGNS ═══════════
class LeadCampaignCreate(BaseModel):
    configured_fields: Optional[dict] = None
    name: str
    code: Optional[str] = None
    channel_id: Optional[UUID] = None     # 👈 UUID
    budget: float = 0
    is_active: bool = True


class LeadCampaignResponse(BaseModel):
    custom_fields: Optional[dict] = None
    id: UUID                              # 👈 UUID
    name: str
    code: str
    channel_id: Optional[UUID] = None     # 👈 UUID
    budget: Optional[float] = 0
    is_active: bool
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ═══════════ CONVERSIONS ═══════════
class LeadConversionResponse(BaseModel):
    id: UUID                              # 👈 UUID
    channel_id: Optional[UUID] = None     # 👈 UUID
    campaign_id: Optional[UUID] = None    # 👈 UUID
    industry_group: Optional[str] = None
    stage: str
    status: str
    revenue: float
    occurred_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ═══════════ AFFILIATES ═══════════
class AffiliateResponse(BaseModel):
    id: UUID                              # 👈 UUID
    name: str
    email: str
    company: Optional[str] = None
    audience: Optional[str] = None
    status: str
    commission_pct: float
    referral_code: Optional[str] = None
    notes: Optional[str] = None
    approved_at: Optional[datetime] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class AffiliateUpdate(BaseModel):
    status: Optional[str] = None
    commission_pct: Optional[float] = None
    referral_code: Optional[str] = None
    notes: Optional[str] = None


class AffiliatePayoutResponse(BaseModel):
    id: UUID
    affiliate_id: UUID
    referral_code: Optional[str] = None
    amount: float
    status: str
    method: Optional[str] = None
    reference: Optional[str] = None
    notes: Optional[str] = None
    decision_reason: Optional[str] = None
    processed_by: Optional[int] = None
    processed_at: Optional[datetime] = None
    approved_at: Optional[datetime] = None
    paid_at: Optional[datetime] = None
    created_at: Optional[datetime] = None
    # Nested display data
    affiliate_name: Optional[str] = None
    affiliate_email: Optional[str] = None
    tenant_name: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class AffiliatePayoutUpdate(BaseModel):
    status: Optional[str] = None
    reference: Optional[str] = None
    decision_reason: Optional[str] = None


# ═══════════ AFFILIATE SETTINGS ═══════════
class AffiliateSettingsResponse(BaseModel):
    default_commission_pct: float = 20
    cookie_days: int = 60
    payout_terms: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class AffiliateSettingsUpdate(BaseModel):
    default_commission_pct: Optional[float] = None
    cookie_days: Optional[int] = None
    payout_terms: Optional[str] = None


# ═══════════ PARTNER PORTAL ═══════════

class PartnerSummaryRow(BaseModel):
    tenantId: Optional[str] = None
    tenantName: str
    referrals: int = 0
    wonReferrals: int = 0
    baseAmount: float = 0
    earned: float = 0
    requested: float = 0
    paid: float = 0
    payable: float = 0


class PartnerAffiliateInfo(BaseModel):
    id: str
    name: str
    email: str
    status: str
    referralCode: Optional[str] = None
    commissionPct: float
    payoutMethod: Optional[str] = None


class PartnerSummaryTotals(BaseModel):
    earned: float = 0
    requested: float = 0
    paid: float = 0
    payable: float = 0
    referrals: int = 0


class PartnerSummaryResponse(BaseModel):
    affiliate: Optional[PartnerAffiliateInfo] = None
    rows: List[PartnerSummaryRow] = []
    totals: PartnerSummaryTotals = PartnerSummaryTotals()


class PartnerPayoutRequestCreate(BaseModel):
    amount: float
    method: str = "bank_transfer"
    notes: Optional[str] = None
    tenantId: Optional[str] = None