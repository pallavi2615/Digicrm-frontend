"""CMS API — pages, posts, slides, menus, campaigns, SEO."""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List, Optional
from uuid import UUID
import logging

from app.db.database import get_db
from app.core.deps import get_current_user
from app.core.permissions import require_role
from app.core.constants import SUPER_ADMIN_ROLE as SA_CONST, ADMIN_ROLE
from app.models.user import User
from app.models.cms import (
    CmsPage, CmsPost, CmsHomeSlide, CmsMenuItem, CmsCampaign, CmsSeoSettings
)
from app.schemas.cms import (
    CmsPageCreate, CmsPageUpdate, CmsPageResponse,
    CmsPostCreate, CmsPostUpdate, CmsPostResponse,
    CmsSlideCreate, CmsSlideUpdate, CmsSlideResponse,
    CmsMenuCreate, CmsMenuUpdate, CmsMenuResponse,
    CmsCampaignCreate, CmsCampaignUpdate, CmsCampaignResponse,
    CmsSeoUpdate, CmsSeoResponse,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/cms", tags=["CMS"])


# ═══════════════════════════════════════════════════════
# PAGES
# ═══════════════════════════════════════════════════════

@router.get("/pages", response_model=List[CmsPageResponse])
def list_pages(
    published_only: bool = False,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    query = db.query(CmsPage)
    if published_only:
        query = query.filter(CmsPage.published == True)
    return query.order_by(desc(CmsPage.updated_at)).all()


@router.get("/pages/{slug}", response_model=CmsPageResponse)
def get_page(slug: str, db: Session = Depends(get_db)):
    page = db.query(CmsPage).filter(CmsPage.slug == slug).first()
    if not page:
        raise HTTPException(404, "Page not found")
    return page


@router.post("/pages", response_model=CmsPageResponse, status_code=201)
def create_page(
    payload: CmsPageCreate,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    page = CmsPage(**payload.model_dump(), created_by=user.id)
    db.add(page)
    db.commit()
    db.refresh(page)
    return page


@router.put("/pages/{page_id}", response_model=CmsPageResponse)
def update_page(
    page_id: UUID,
    payload: CmsPageUpdate,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    page = db.query(CmsPage).filter(CmsPage.id == page_id).first()
    if not page:
        raise HTTPException(404, "Page not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(page, k, v)
    db.commit()
    db.refresh(page)
    return page


@router.delete("/pages/{page_id}", status_code=204)
def delete_page(
    page_id: UUID,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    page = db.query(CmsPage).filter(CmsPage.id == page_id).first()
    if not page:
        raise HTTPException(404, "Page not found")
    db.delete(page)
    db.commit()


# ═══════════════════════════════════════════════════════
# POSTS
# ═══════════════════════════════════════════════════════

@router.get("/posts", response_model=List[CmsPostResponse])
def list_posts(
    status: Optional[str] = None,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    query = db.query(CmsPost)
    if status:
        query = query.filter(CmsPost.status == status)
    return query.order_by(desc(CmsPost.created_at)).all()


@router.post("/posts", response_model=CmsPostResponse, status_code=201)
def create_post(
    payload: CmsPostCreate,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    post = CmsPost(**payload.model_dump(), created_by=user.id)
    db.add(post)
    db.commit()
    db.refresh(post)
    return post


@router.put("/posts/{post_id}", response_model=CmsPostResponse)
def update_post(
    post_id: UUID,
    payload: CmsPostUpdate,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    post = db.query(CmsPost).filter(CmsPost.id == post_id).first()
    if not post:
        raise HTTPException(404, "Post not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(post, k, v)
    db.commit()
    db.refresh(post)
    return post


@router.delete("/posts/{post_id}", status_code=204)
def delete_post(
    post_id: UUID,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    post = db.query(CmsPost).filter(CmsPost.id == post_id).first()
    if not post:
        raise HTTPException(404, "Post not found")
    db.delete(post)
    db.commit()


# ═══════════════════════════════════════════════════════
# SLIDES
# ═══════════════════════════════════════════════════════

@router.get("/slides", response_model=List[CmsSlideResponse])
def list_slides(
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    return db.query(CmsHomeSlide).order_by(CmsHomeSlide.sort_order).all()


@router.post("/slides", response_model=CmsSlideResponse, status_code=201)
def create_slide(
    payload: CmsSlideCreate,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    slide = CmsHomeSlide(**payload.model_dump())
    db.add(slide)
    db.commit()
    db.refresh(slide)
    return slide


@router.put("/slides/{slide_id}", response_model=CmsSlideResponse)
def update_slide(
    slide_id: UUID,
    payload: CmsSlideUpdate,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    slide = db.query(CmsHomeSlide).filter(CmsHomeSlide.id == slide_id).first()
    if not slide:
        raise HTTPException(404, "Slide not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(slide, k, v)
    db.commit()
    db.refresh(slide)
    return slide


@router.delete("/slides/{slide_id}", status_code=204)
def delete_slide(
    slide_id: UUID,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    slide = db.query(CmsHomeSlide).filter(CmsHomeSlide.id == slide_id).first()
    if not slide:
        raise HTTPException(404, "Slide not found")
    db.delete(slide)
    db.commit()


# ═══════════════════════════════════════════════════════
# MENU
# ═══════════════════════════════════════════════════════

@router.get("/menu", response_model=List[CmsMenuResponse])
def list_menu(
    location: Optional[str] = None,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    query = db.query(CmsMenuItem)
    if location:
        query = query.filter(CmsMenuItem.location == location)
    return query.order_by(CmsMenuItem.sort_order).all()


@router.post("/menu", response_model=CmsMenuResponse, status_code=201)
def create_menu_item(
    payload: CmsMenuCreate,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    item = CmsMenuItem(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/menu/{item_id}", response_model=CmsMenuResponse)
def update_menu_item(
    item_id: UUID,
    payload: CmsMenuUpdate,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    item = db.query(CmsMenuItem).filter(CmsMenuItem.id == item_id).first()
    if not item:
        raise HTTPException(404, "Menu item not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/menu/{item_id}", status_code=204)
def delete_menu_item(
    item_id: UUID,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    item = db.query(CmsMenuItem).filter(CmsMenuItem.id == item_id).first()
    if not item:
        raise HTTPException(404, "Menu item not found")
    db.delete(item)
    db.commit()


# ═══════════════════════════════════════════════════════
# CAMPAIGNS
# ═══════════════════════════════════════════════════════

@router.get("/campaigns", response_model=List[CmsCampaignResponse])
def list_campaigns(
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    return db.query(CmsCampaign).order_by(desc(CmsCampaign.created_at)).all()


@router.post("/campaigns", response_model=CmsCampaignResponse, status_code=201)
def create_campaign(
    payload: CmsCampaignCreate,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    campaign = CmsCampaign(**payload.model_dump())
    db.add(campaign)
    db.commit()
    db.refresh(campaign)
    return campaign


@router.put("/campaigns/{campaign_id}", response_model=CmsCampaignResponse)
def update_campaign(
    campaign_id: UUID,
    payload: CmsCampaignUpdate,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    campaign = db.query(CmsCampaign).filter(CmsCampaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(404, "Campaign not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(campaign, k, v)
    db.commit()
    db.refresh(campaign)
    return campaign


@router.delete("/campaigns/{campaign_id}", status_code=204)
def delete_campaign(
    campaign_id: UUID,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    campaign = db.query(CmsCampaign).filter(CmsCampaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(404, "Campaign not found")
    db.delete(campaign)
    db.commit()


# ═══════════════════════════════════════════════════════
# SEO
# ═══════════════════════════════════════════════════════

@router.get("/seo", response_model=CmsSeoResponse)
def get_seo(db: Session = Depends(get_db)):
    seo = db.query(CmsSeoSettings).filter(CmsSeoSettings.id == "global").first()
    
    if not seo:
        try:
            seo = CmsSeoSettings(
                id="global",
                site_name="DigiCRM AI",
                default_title="DigiCRM AI — The AI-native CRM",
                default_description="Multi-tenant AI-powered sales CRM.",
                robots_default="index,follow",
            )
            db.add(seo)
            db.commit()
            db.refresh(seo)
        except Exception:
            # Race condition — another request already created it
            db.rollback()
            seo = db.query(CmsSeoSettings).filter(CmsSeoSettings.id == "global").first()
            if not seo:
                raise HTTPException(500, "Failed to load SEO settings")
    
    return seo


@router.put("/seo", response_model=CmsSeoResponse)
def update_seo(
    payload: CmsSeoUpdate,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    seo = db.query(CmsSeoSettings).filter(CmsSeoSettings.id == "global").first()
    if not seo:
        seo = CmsSeoSettings(id="global")
        db.add(seo)
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(seo, k, v)
    db.commit()
    db.refresh(seo)
    return seo