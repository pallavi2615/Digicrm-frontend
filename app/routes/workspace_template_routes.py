"""Workspace Template Library API — Super Admin only."""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List, Optional
from uuid import UUID
from datetime import datetime
import logging

from app.db.database import get_db
from app.core.deps import get_current_user
from app.core.permissions import require_role
from app.core.constants import SUPER_ADMIN_ROLE as SA_CONST, ADMIN_ROLE
from app.models.user import User
from app.models.workspace_template import WorkspaceTemplateLibrary
from app.schemas.workspace_template import (
    WorkspaceTemplateCreate,
    WorkspaceTemplateUpdate,
    WorkspaceTemplateResponse,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/workspace-templates", tags=["Workspace Templates"])


@router.get("", response_model=List[WorkspaceTemplateResponse])
def list_templates(
    status: Optional[str] = None,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    """List all workspace templates in the library."""
    query = db.query(WorkspaceTemplateLibrary)
    if status:
        query = query.filter(WorkspaceTemplateLibrary.status == status)
    return query.order_by(desc(WorkspaceTemplateLibrary.updated_at)).all()


@router.get("/{template_id}", response_model=WorkspaceTemplateResponse)
def get_template(
    template_id: UUID,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    template = (
        db.query(WorkspaceTemplateLibrary)
        .filter(WorkspaceTemplateLibrary.id == template_id)
        .first()
    )
    if not template:
        raise HTTPException(404, "Template not found")
    return template


@router.post("", response_model=WorkspaceTemplateResponse, status_code=201)
def create_template(
    payload: WorkspaceTemplateCreate,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    """Create a new workspace template (draft by default)."""
    existing = (
        db.query(WorkspaceTemplateLibrary)
        .filter(WorkspaceTemplateLibrary.slug == payload.slug)
        .first()
    )
    if existing:
        raise HTTPException(400, f"Slug '{payload.slug}' already exists")

    template = WorkspaceTemplateLibrary(
        slug=payload.slug,
        definition=payload.definition,
        status=payload.status,
        based_on=payload.based_on,
        created_by=user.id,
    )
    db.add(template)
    db.commit()
    db.refresh(template)
    return template


@router.put("/{template_id}", response_model=WorkspaceTemplateResponse)
def update_template(
    template_id: UUID,
    payload: WorkspaceTemplateUpdate,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    """Update a template (definition, status, version)."""
    template = (
        db.query(WorkspaceTemplateLibrary)
        .filter(WorkspaceTemplateLibrary.id == template_id)
        .first()
    )
    if not template:
        raise HTTPException(404, "Template not found")

    data = payload.model_dump(exclude_unset=True)

    # When publishing, bump version + set published_at
    if data.get("status") == "published" and template.status != "published":
        data["published_at"] = datetime.utcnow()
        data["version"] = (template.version or 0) + 1

    for k, v in data.items():
        setattr(template, k, v)

    db.commit()
    db.refresh(template)
    return template


@router.delete("/{template_id}", status_code=204)
def delete_template(
    template_id: UUID,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    template = (
        db.query(WorkspaceTemplateLibrary)
        .filter(WorkspaceTemplateLibrary.id == template_id)
        .first()
    )
    if not template:
        raise HTTPException(404, "Template not found")
    db.delete(template)
    db.commit()
    return None


@router.post("/{template_id}/publish", response_model=WorkspaceTemplateResponse)
def publish_template(
    template_id: UUID,
    user: User = Depends(require_role(SA_CONST, ADMIN_ROLE)),
    db: Session = Depends(get_db),
):
    template = (
        db.query(WorkspaceTemplateLibrary)
        .filter(WorkspaceTemplateLibrary.id == template_id)
        .first()
    )
    if not template:
        raise HTTPException(404, "Template not found")

    template.status = "published"
    template.published_at = datetime.utcnow()
    template.version = (template.version or 0) + 1

    db.commit()
    db.refresh(template)
    return template