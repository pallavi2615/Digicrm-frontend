"""Pydantic schemas for workspace template library."""

from datetime import datetime
from typing import Optional, Any, List
from uuid import UUID
from pydantic import BaseModel, ConfigDict


class WorkspaceTemplateCreate(BaseModel):
    slug: str
    definition: dict
    status: str = "draft"
    based_on: Optional[str] = None


class WorkspaceTemplateUpdate(BaseModel):
    definition: Optional[dict] = None
    status: Optional[str] = None
    version: Optional[int] = None
    based_on: Optional[str] = None


class WorkspaceTemplateResponse(BaseModel):
    id: UUID
    slug: str
    definition: dict
    status: str
    version: int
    based_on: Optional[str] = None
    published_at: Optional[datetime] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)