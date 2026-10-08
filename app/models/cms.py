"""CMS models — pages, posts, slides, menus, campaigns, SEO."""

import uuid
from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Text, Boolean, DateTime, ForeignKey, Index
)
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.sql import func

from app.db.database import Base


class CmsPage(Base):
    __tablename__ = "cms_pages"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    slug = Column(String(80), unique=True, nullable=False, index=True)
    title = Column(String(255), nullable=False)
    content = Column(Text)
    published = Column(Boolean, default=False)
    seo_title = Column(String(255))
    seo_description = Column(Text)
    og_image = Column(String(500))
    created_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"))
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())


class CmsPost(Base):
    __tablename__ = "cms_posts"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    slug = Column(String(80), unique=True, nullable=False, index=True)
    title = Column(String(255), nullable=False)
    excerpt = Column(Text)
    body = Column(Text)
    cover_image = Column(String(500))
    og_image = Column(String(500))
    seo_title = Column(String(255))
    seo_description = Column(Text)
    tags = Column(JSONB, default=list)
    status = Column(String(20), default="draft", index=True)
    published_at = Column(DateTime, nullable=True)
    reading_minutes = Column(Integer, default=1)
    created_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"))
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())


class CmsHomeSlide(Base):
    __tablename__ = "cms_home_slides"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    headline = Column(String(255), nullable=False)
    subhead = Column(Text)
    cta_label = Column(String(100))
    cta_url = Column(String(500))
    image_url = Column(String(500))
    sort_order = Column(Integer, default=0)
    active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())


class CmsMenuItem(Base):
    __tablename__ = "cms_menu_items"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    location = Column(String(20), nullable=False, default="header")
    label = Column(String(100), nullable=False)
    url = Column(String(500), nullable=False)
    group_label = Column(String(100))
    sort_order = Column(Integer, default=0)
    active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())


class CmsCampaign(Base):
    __tablename__ = "cms_campaigns"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    slug = Column(String(100), unique=True, nullable=False)
    headline = Column(String(255), nullable=False)
    subhead = Column(Text)
    cta_label = Column(String(100), default="Get started")
    cta_url = Column(String(500))
    hero_image = Column(String(500))
    benefits = Column(JSONB, default=list)
    active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())


class CmsSeoSettings(Base):
    __tablename__ = "cms_seo_settings"

    id = Column(String(20), primary_key=True, default="global")
    site_name = Column(String(255))
    default_title = Column(String(255))
    default_description = Column(Text)
    default_og_image = Column(String(500))
    twitter_handle = Column(String(100))
    ga_id = Column(String(100))
    gtm_id = Column(String(100))
    meta_pixel_id = Column(String(100))
    robots_default = Column(String(100), default="index,follow")
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())