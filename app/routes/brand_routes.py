from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.db.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.schemas.brand import (
    BrandAccountResponse, BrandAccountUpsert,
    MarketplaceResponse, SendMarketplaceBriefRequest, SendBriefResponse,
    BrandCampaignCardOut, MyCampaignsResponse,
    CreateCampaignRequest, SetCampaignStatusRequest,
    DecideApplicationRequest, DealDetailResponse,
    DeliverableActionRequest, CommentRequest,
)
from app.services import brand_service

router = APIRouter(prefix="/brand", tags=["Brand Portal"])


# ============================================================
# ACCOUNT
# ============================================================
@router.get("/account", response_model=BrandAccountResponse)
def get_account(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return brand_service.get_account(db, user)


@router.post("/account", response_model=BrandAccountResponse)
def save_account(
    payload: BrandAccountUpsert,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return brand_service.save_account(db, user, payload)


# ============================================================
# CAMPAIGNS (index page)
# ============================================================
@router.get("/campaigns/list", response_model=List[BrandCampaignCardOut])
def list_campaign_cards(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return brand_service.get_brand_campaign_cards(db, user)


# ============================================================
# MARKETPLACE
# ============================================================
@router.get("/marketplace", response_model=MarketplaceResponse)
def marketplace(
    q: str = Query(""),
    category: str = Query(""),
    minFollowers: int = Query(0, ge=0),
    minEngagement: float = Query(0, ge=0),
    sort: str = Query("followers"),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return brand_service.search_marketplace(
        db, q=q, category=category,
        min_followers=minFollowers,
        min_engagement=minEngagement,
        sort=sort,
    )


@router.post("/briefs", response_model=SendBriefResponse)
def send_brief(
    payload: SendMarketplaceBriefRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    try:
        return brand_service.send_marketplace_brief(db, user, payload)
    except ValueError as e:
        raise HTTPException(400, str(e))


# ============================================================
# MY CAMPAIGNS (post campaign page)
# ============================================================
@router.get("/my-campaigns", response_model=MyCampaignsResponse)
def my_campaigns(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return brand_service.get_my_campaigns(db, user)


@router.post("/campaigns", status_code=status.HTTP_201_CREATED)
def create_campaign(
    payload: CreateCampaignRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    c = brand_service.create_campaign(db, user, payload)
    return {"id": str(c.id), "ok": True}


@router.post("/campaigns/status")
def set_campaign_status(
    payload: SetCampaignStatusRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    c = brand_service.set_campaign_status(db, user, payload.id, payload.status)
    if not c:
        raise HTTPException(404, "Campaign not found")
    return {"ok": True, "id": str(c.id), "status": c.status}


@router.post("/applications/decide")
def decide_application(
    payload: DecideApplicationRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    a = brand_service.decide_application(db, user, payload.id, payload.decision)
    if not a:
        raise HTTPException(404, "Application not found")
    return {"ok": True, "id": str(a.id), "status": a.status}


# ============================================================
# DEAL DETAIL
# ============================================================
@router.get("/campaigns/{deal_id}", response_model=DealDetailResponse)
def get_deal(
    deal_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = brand_service.get_deal(db, user, deal_id)
    if not result:
        raise HTTPException(404, "Deal not found")
    return result


@router.post("/deliverables/action")
def deliverable_action(
    payload: DeliverableActionRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    try:
        return brand_service.act_on_deliverable(db, user, payload)
    except ValueError as e:
        raise HTTPException(400, str(e))


@router.post("/comments")
def add_comment(
    payload: CommentRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    try:
        return brand_service.add_comment(db, user, payload)
    except ValueError as e:
        raise HTTPException(400, str(e))