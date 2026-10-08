"""Pydantic schemas for CMS."""

from datetime import datetime
from typing import Optional, Any, List
from uuid import UUID
from pydantic import BaseModel, ConfigDict


# ═══════════ PAGES ═══════════
class CmsPageCreate(BaseModel):
    slug: str
    title: str
    content: Optional[str] = None
    published: bool = False
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    og_image: Optional[str] = None


class CmsPageUpdate(BaseModel):
    slug: Optional[str] = None
    title: Optional[str] = None
    content: Optional[str] = None
    published: Optional[bool] = None
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    og_image: Optional[str] = None


class CmsPageResponse(BaseModel):
    id: UUID
    slug: str
    title: str
    content: Optional[str] = None
    published: bool
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    og_image: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ═══════════ POSTS ═══════════
class CmsPostCreate(BaseModel):
    slug: str
    title: str
    excerpt: Optional[str] = None
    body: Optional[str] = None
    cover_image: Optional[str] = None
    og_image: Optional[str] = None
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    tags: Optional[List[str]] = []
    status: str = "draft"
    published_at: Optional[datetime] = None
    reading_minutes: int = 1


class CmsPostUpdate(BaseModel):
    slug: Optional[str] = None
    title: Optional[str] = None
    excerpt: Optional[str] = None
    body: Optional[str] = None
    cover_image: Optional[str] = None
    og_image: Optional[str] = None
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    tags: Optional[List[str]] = None
    status: Optional[str] = None
    published_at: Optional[datetime] = None
    reading_minutes: Optional[int] = None


class CmsPostResponse(BaseModel):
    id: UUID
    slug: str
    title: str
    excerpt: Optional[str] = None
    body: Optional[str] = None
    cover_image: Optional[str] = None
    og_image: Optional[str] = None
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    tags: Optional[List[str]] = []
    status: str
    published_at: Optional[datetime] = None
    reading_minutes: int
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ═══════════ SLIDES ═══════════
class CmsSlideCreate(BaseModel):
    headline: str
    subhead: Optional[str] = None
    cta_label: Optional[str] = None
    cta_url: Optional[str] = None
    image_url: Optional[str] = None
    sort_order: int = 0
    active: bool = True


class CmsSlideUpdate(BaseModel):
    headline: Optional[str] = None
    subhead: Optional[str] = None
    cta_label: Optional[str] = None
    cta_url: Optional[str] = None
    image_url: Optional[str] = None
    sort_order: Optional[int] = None
    active: Optional[bool] = None


class CmsSlideResponse(BaseModel):
    id: UUID
    headline: str
    subhead: Optional[str] = None
    cta_label: Optional[str] = None
    cta_url: Optional[str] = None
    image_url: Optional[str] = None
    sort_order: int
    active: bool
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ═══════════ MENU ═══════════
class CmsMenuCreate(BaseModel):
    location: str = "header"
    label: str
    url: str
    group_label: Optional[str] = None
    sort_order: int = 0
    active: bool = True


class CmsMenuUpdate(BaseModel):
    location: Optional[str] = None
    label: Optional[str] = None
    url: Optional[str] = None
    group_label: Optional[str] = None
    sort_order: Optional[int] = None
    active: Optional[bool] = None


class CmsMenuResponse(BaseModel):
    id: UUID
    location: str
    label: str
    url: str
    group_label: Optional[str] = None
    sort_order: int
    active: bool
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ═══════════ CAMPAIGNS ═══════════
class CmsCampaignCreate(BaseModel):
    slug: str
    headline: str
    subhead: Optional[str] = None
    cta_label: Optional[str] = "Get started"
    cta_url: Optional[str] = None
    hero_image: Optional[str] = None
    benefits: Optional[List[str]] = []
    active: bool = True


class CmsCampaignUpdate(BaseModel):
    slug: Optional[str] = None
    headline: Optional[str] = None
    subhead: Optional[str] = None
    cta_label: Optional[str] = None
    cta_url: Optional[str] = None
    hero_image: Optional[str] = None
    benefits: Optional[List[str]] = None
    active: Optional[bool] = None


class CmsCampaignResponse(BaseModel):
    id: UUID
    slug: str
    headline: str
    subhead: Optional[str] = None
    cta_label: Optional[str] = None
    cta_url: Optional[str] = None
    hero_image: Optional[str] = None
    benefits: Optional[List[str]] = []
    active: bool
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ═══════════ SEO ═══════════
class CmsSeoUpdate(BaseModel):
    site_name: Optional[str] = None
    default_title: Optional[str] = None
    default_description: Optional[str] = None
    default_og_image: Optional[str] = None
    twitter_handle: Optional[str] = None
    ga_id: Optional[str] = None
    gtm_id: Optional[str] = None
    meta_pixel_id: Optional[str] = None
    robots_default: Optional[str] = None


class CmsSeoResponse(BaseModel):
    id: str
    site_name: Optional[str] = None
    default_title: Optional[str] = None
    default_description: Optional[str] = None
    default_og_image: Optional[str] = None
    twitter_handle: Optional[str] = None
    ga_id: Optional[str] = None
    gtm_id: Optional[str] = None
    meta_pixel_id: Optional[str] = None
    robots_default: Optional[str] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)