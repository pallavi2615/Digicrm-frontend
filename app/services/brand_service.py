from sqlalchemy.orm import Session, selectinload
from sqlalchemy import desc, or_
from decimal import Decimal
from typing import Optional, List
import logging

from app.models.brand import (
    BrandAccount, CreatorProfile, BrandCampaign,
    CampaignApplication, BrandDeal, DealDeliverable,
    DealComment, DealInvoice, CreatorBrief,
)

logger = logging.getLogger(__name__)




# ============================================================
# ACCOUNT
# ============================================================
def get_account(db: Session, user) -> dict:
    acc = db.query(BrandAccount).filter(BrandAccount.user_id == user.id).first()
    return {"account": acc, "email": user.email}


def save_account(db: Session, user, payload) -> dict:
    acc = db.query(BrandAccount).filter(BrandAccount.user_id == user.id).first()
    if acc:
        acc.company = payload.company
        acc.contact_name = payload.contact_name
        acc.website = payload.website
        acc.category = payload.category
    else:
        acc = BrandAccount(
            tenant_id=user.tenant_id,
            user_id=user.id,
            company=payload.company,
            contact_name=payload.contact_name,
            website=payload.website,
            category=payload.category,
        )
        db.add(acc)
    db.commit()
    db.refresh(acc)
    return {"account": acc, "email": user.email}


# ============================================================
# MARKETPLACE
# ============================================================
def search_marketplace(
    db: Session,
    q: str = "",
    category: str = "",
    min_followers: int = 0,
    min_engagement: float = 0,
    sort: str = "followers",
) -> dict:
    query = db.query(CreatorProfile).filter(CreatorProfile.is_active == True)

    if q:
        like = f"%{q}%"
        query = query.filter(
            or_(
                CreatorProfile.display_name.ilike(like),
                CreatorProfile.handle.ilike(like),
                CreatorProfile.niche.ilike(like),
                CreatorProfile.location.ilike(like),
            )
        )
    if category:
        query = query.filter(CreatorProfile.niche.ilike(category))
    if min_followers:
        query = query.filter(CreatorProfile.followers >= min_followers)
    if min_engagement:
        query = query.filter(CreatorProfile.engagement_rate >= min_engagement)

    if sort == "engagement":
        query = query.order_by(desc(CreatorProfile.engagement_rate))
    else:
        query = query.order_by(desc(CreatorProfile.followers))

    creators = query.limit(100).all()

    # unique categories for filter dropdown
    all_niches = db.query(CreatorProfile.niche).distinct().all()
    categories = [n[0] for n in all_niches if n[0]]

    return {"creators": creators, "categories": categories}


# ============================================================
# BRAND CAMPAIGN CARDS (from /brand index)
# ============================================================
def get_brand_campaign_cards(db: Session, user) -> List[dict]:
    deals = (
        db.query(BrandDeal)
        .options(selectinload(BrandDeal.creator))
        .filter(BrandDeal.tenant_id == user.tenant_id)
        .order_by(desc(BrandDeal.created_at))
        .all()
    )
    return [
        {
            "id": str(d.id),
            "campaign": d.campaign,
            "platform": d.platform,
            "stage": d.stage,
            "value": d.value,
            "approved": d.approved,
            "total": d.total,
            "pending": d.pending,
            "creator_profiles": {
                "display_name": d.creator.display_name if d.creator else "Creator",
                "handle": d.creator.handle if d.creator else "",
            } if d.creator else None,
        }
        for d in deals
    ]


# ============================================================
# MY CAMPAIGNS (post campaign page)
# ============================================================
def get_my_campaigns(db: Session, user) -> dict:
    campaigns = (
        db.query(BrandCampaign)
        .filter(
            BrandCampaign.tenant_id == user.tenant_id,
            BrandCampaign.brand_user_id == user.id,
        )
        .order_by(desc(BrandCampaign.created_at))
        .all()
    )

    campaign_ids = [c.id for c in campaigns]
    applications = []
    if campaign_ids:
        apps = (
            db.query(CampaignApplication)
            .options(selectinload(CampaignApplication.creator))
            .filter(CampaignApplication.campaign_id.in_(campaign_ids))
            .order_by(desc(CampaignApplication.created_at))
            .all()
        )
        for a in apps:
            applications.append({
                "id": str(a.id),
                "campaign_id": str(a.campaign_id),
                "status": a.status,
                "pitch": a.pitch,
                "quote": a.quote,
                "deal_id": str(a.deal_id) if a.deal_id else None,
                "creator_profiles": {
                    "id": str(a.creator.id),
                    "display_name": a.creator.display_name,
                    "handle": a.creator.handle,
                    "niche": a.creator.niche,
                    "location": a.creator.location,
                    "bio": a.creator.bio,
                    "avatar_url": a.creator.avatar_url,
                    "categories": a.creator.categories or [],
                    "followers": a.creator.followers,
                    "engagement_rate": a.creator.engagement_rate,
                } if a.creator else None,
            })

    return {
        "campaigns": [
            {
                "id": str(c.id),
                "title": c.title,
                "status": c.status,
                "budget": c.budget,
                "brief": c.brief,
                "platform": c.platform,
                "category": c.category,
                "min_followers": c.min_followers or 0,
                "deadline": c.deadline,
                "created_at": c.created_at,
            }
            for c in campaigns
        ],
        "applications": applications,
    }


def create_campaign(db: Session, user, payload) -> dict:
    c = BrandCampaign(
        tenant_id=user.tenant_id,
        brand_user_id=user.id,
        title=payload.title,
        brief=payload.brief,
        budget=payload.budget or Decimal("0"),
        platform=payload.platform or "Any",
        category=payload.category,
        min_followers=payload.min_followers or 0,
        deadline=payload.deadline,
        status="Open",
    )
    db.add(c)
    db.commit()
    db.refresh(c)
    return c


def set_campaign_status(db: Session, user, campaign_id: str, new_status: str):
    c = (
        db.query(BrandCampaign)
        .filter(
            BrandCampaign.id == int(campaign_id),
            BrandCampaign.tenant_id == user.tenant_id,
        )
        .first()
    )
    if not c:
        return None
    c.status = new_status
    db.commit()
    return c


def decide_application(db: Session, user, app_id: str, decision: str):
    a = (
        db.query(CampaignApplication)
        .join(BrandCampaign, BrandCampaign.id == CampaignApplication.campaign_id)
        .filter(
            CampaignApplication.id == int(app_id),
            BrandCampaign.tenant_id == user.tenant_id,
        )
        .first()
    )
    if not a:
        return None
    a.status = decision

    # If accepted, create a BrandDeal
    if decision == "Accepted" and not a.deal_id:
        campaign = db.query(BrandCampaign).get(a.campaign_id)
        deal = BrandDeal(
            tenant_id=user.tenant_id,
            brand_user_id=user.id,
            creator_id=a.creator_id,
            campaign=campaign.title,
            platform=campaign.platform,
            value=a.quote or campaign.budget or Decimal("0"),
            stage="In Progress",
        )
        db.add(deal)
        db.flush()
        a.deal_id = deal.id

    db.commit()
    return a


# ============================================================
# BRIEF (from marketplace)
# ============================================================
def send_marketplace_brief(db: Session, user, payload) -> dict:
    creator = db.query(CreatorProfile).filter(CreatorProfile.id == int(payload.creatorId)).first()
    if not creator:
        raise ValueError("Creator not found")

    # create a BrandDeal directly
    deal = BrandDeal(
        tenant_id=user.tenant_id,
        brand_user_id=user.id,
        creator_id=creator.id,
        campaign=payload.campaign,
        platform=payload.platform,
        value=payload.budget or Decimal("0"),
        stage="Brief Sent",
    )
    db.add(deal)
    db.flush()

    # also log as brief
    brief = CreatorBrief(
        tenant_id=user.tenant_id,
        brand_user_id=user.id,
        creator_id=creator.id,
        campaign_name=payload.campaign,
        budget=payload.budget,
        platform=payload.platform,
        deadline=payload.deadline,
        brief=payload.brief,
        deal_id=deal.id,
        status="sent",
    )
    db.add(brief)
    db.commit()
    return {"dealId": str(deal.id)}


# ============================================================
# DEAL DETAIL
# ============================================================
def get_deal(db: Session, user, deal_id: str) -> Optional[dict]:
    deal = (
        db.query(BrandDeal)
        .options(
            selectinload(BrandDeal.creator),
            selectinload(BrandDeal.deliverables),
            selectinload(BrandDeal.comments),
            selectinload(BrandDeal.invoices),
        )
        .filter(
            BrandDeal.id == int(deal_id),
            BrandDeal.tenant_id == user.tenant_id,
        )
        .first()
    )
    if not deal:
        return None

    return {
        "deal": {
            "id": str(deal.id),
            "campaign": deal.campaign,
            "platform": deal.platform,
            "value": deal.value,
            "stage": deal.stage,
            "start_date": deal.start_date,
            "end_date": deal.end_date,
            "objective": deal.objective,
            "usage_rights": deal.usage_rights,
            "exclusivity": deal.exclusivity,
            "creator_profiles": {
                "display_name": deal.creator.display_name,
                "handle": deal.creator.handle,
            } if deal.creator else None,
        },
        "deliverables": [serialize_deliverable(d) for d in deal.deliverables],
        "comments": [serialize_comment(c) for c in deal.comments],
        "invoices": [serialize_invoice(i) for i in deal.invoices],
    }


def serialize_deliverable(d: DealDeliverable) -> dict:
    return {
        "id": str(d.id),
        "content_type": d.content_type,
        "quantity": d.quantity,
        "platform": d.platform,
        "due_date": d.due_date,
        "status": d.status,
        "revision_count": d.revision_count or 0,
        "posted_at": d.posted_at,
        "caption": d.caption,
        "script": d.script,
        "draft_url": d.draft_url,
        "reach": d.reach or 0,
        "views": d.views or 0,
        "engagements": d.engagements or 0,
        "clicks": d.clicks or 0,
        "conversions": d.conversions or 0,
    }


def serialize_comment(c: DealComment) -> dict:
    return {
        "id": str(c.id),
        "deliverable_id": str(c.deliverable_id) if c.deliverable_id else None,
        "author_role": c.author_role,
        "author_name": c.author_name,
        "body": c.body,
        "created_at": c.created_at,
    }


def serialize_invoice(i: DealInvoice) -> dict:
    return {
        "id": str(i.id),
        "number": i.number,
        "amount": i.amount,
        "tax_pct": i.tax_pct,
        "due_date": i.due_date,
        "status": i.status,
    }


# ============================================================
# DELIVERABLE ACTION
# ============================================================
def act_on_deliverable(db: Session, user, payload) -> dict:
    deliverable = (
        db.query(DealDeliverable)
        .join(BrandDeal, BrandDeal.id == DealDeliverable.deal_id)
        .filter(
            DealDeliverable.id == int(payload.deliverableId),
            BrandDeal.id == int(payload.dealId),
            BrandDeal.tenant_id == user.tenant_id,
        )
        .first()
    )
    if not deliverable:
        raise ValueError("Deliverable not found")

    if payload.action == "approve":
        deliverable.status = "Approved"
    elif payload.action == "revise":
        deliverable.status = "Revision Required"
        deliverable.revision_count = (deliverable.revision_count or 0) + 1

    if payload.comment:
        db.add(DealComment(
            deal_id=deliverable.deal_id,
            deliverable_id=deliverable.id,
            author_role="brand",
            author_name=getattr(user, "name", "Brand"),
            body=payload.comment,
        ))

    db.commit()
    return {"ok": True}


# ============================================================
# COMMENT
# ============================================================
def add_comment(db: Session, user, payload) -> dict:
    deal = (
        db.query(BrandDeal)
        .filter(
            BrandDeal.id == int(payload.dealId),
            BrandDeal.tenant_id == user.tenant_id,
        )
        .first()
    )
    if not deal:
        raise ValueError("Deal not found")

    c = DealComment(
        deal_id=deal.id,
        deliverable_id=int(payload.deliverableId) if payload.deliverableId else None,
        author_role="brand",
        author_name=getattr(user, "name", "Brand"),
        body=payload.body,
    )
    db.add(c)
    db.commit()
    return {"ok": True, "id": str(c.id)}