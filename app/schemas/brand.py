from pydantic import BaseModel, ConfigDict, Field
from decimal import Decimal
from typing import Optional, List
from datetime import datetime, date
from uuid import UUID


# ============================================================
# ACCOUNT
# ============================================================
class BrandAccountOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    company: str
    contact_name: Optional[str] = None
    website: Optional[str] = None
    category: Optional[str] = None


class BrandAccountUpsert(BaseModel):
    company: str = Field(..., min_length=1, max_length=255)
    contact_name: Optional[str] = None
    website: Optional[str] = None
    category: Optional[str] = None


class BrandAccountResponse(BaseModel):
    account: Optional[BrandAccountOut]
    email: str


# ============================================================
# CREATORS
# ============================================================
class CreatorOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    display_name: str
    handle: str
    niche: Optional[str] = None
    location: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
    categories: List[str] = []
    followers: int
    engagement_rate: Decimal


class MarketplaceResponse(BaseModel):
    creators: List[CreatorOut]
    categories: List[str]


# ============================================================
# CAMPAIGNS (from brand index)
# ============================================================
class CreatorProfileMini(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    display_name: str
    handle: str


class BrandCampaignCardOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    campaign: str
    platform: Optional[str] = None
    stage: str
    value: Decimal
    approved: int
    total: int
    pending: int
    creator_profiles: Optional[CreatorProfileMini] = None


# ============================================================
# MY CAMPAIGNS (post campaign page)
# ============================================================
class BrandCampaignMineOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    title: str
    status: str
    budget: Optional[Decimal] = None
    brief: Optional[str] = None
    platform: Optional[str] = None
    category: Optional[str] = None
    min_followers: int = 0
    deadline: Optional[date] = None
    created_at: datetime


class ApplicationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    campaign_id: str
    status: str
    pitch: Optional[str] = None
    quote: Optional[Decimal] = None
    deal_id: Optional[str] = None
    creator_profiles: Optional[CreatorOut] = None


class MyCampaignsResponse(BaseModel):
    campaigns: List[BrandCampaignMineOut]
    applications: List[ApplicationOut]


class CreateCampaignRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    brief: Optional[str] = None
    budget: Optional[Decimal] = None
    platform: Optional[str] = ""
    category: Optional[str] = ""
    min_followers: int = 0
    deadline: Optional[date] = None


class SetCampaignStatusRequest(BaseModel):
    id: str
    status: str = Field(..., pattern="^(Open|Closed)$")


class DecideApplicationRequest(BaseModel):
    id: str
    decision: str = Field(..., pattern="^(Accepted|Shortlisted|Declined)$")


# ============================================================
# BRIEFS (from marketplace)
# ============================================================
class SendMarketplaceBriefRequest(BaseModel):
    creatorId: str
    campaign: str = Field(..., min_length=1)
    budget: Optional[Decimal] = None
    platform: Optional[str] = None
    deadline: Optional[date] = None
    brief: Optional[str] = None


class SendBriefResponse(BaseModel):
    dealId: str


# ============================================================
# DEAL (single campaign detail page)
# ============================================================
class DealDeliverableOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    content_type: Optional[str] = None
    quantity: int = 1
    platform: Optional[str] = None
    due_date: Optional[date] = None
    status: str
    revision_count: int = 0
    posted_at: Optional[date] = None
    caption: Optional[str] = None
    script: Optional[str] = None
    draft_url: Optional[str] = None
    reach: int = 0
    views: int = 0
    engagements: int = 0
    clicks: int = 0
    conversions: int = 0


class DealCommentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    deliverable_id: Optional[str] = None
    author_role: str
    author_name: Optional[str] = None
    body: str
    created_at: datetime


class DealInvoiceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    number: str
    amount: Decimal
    tax_pct: Decimal
    due_date: Optional[date] = None
    status: str


class DealDetailOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    campaign: str
    platform: Optional[str] = None
    value: Decimal
    stage: str
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    objective: Optional[str] = None
    usage_rights: Optional[str] = None
    exclusivity: Optional[str] = None
    creator_profiles: Optional[CreatorProfileMini] = None


class DealDetailResponse(BaseModel):
    deal: DealDetailOut
    deliverables: List[DealDeliverableOut]
    comments: List[DealCommentOut]
    invoices: List[DealInvoiceOut]


class DeliverableActionRequest(BaseModel):
    dealId: str
    deliverableId: str
    action: str = Field(..., pattern="^(approve|revise)$")
    comment: Optional[str] = ""


class CommentRequest(BaseModel):
    dealId: str
    deliverableId: Optional[str] = None
    body: str = Field(..., min_length=1)