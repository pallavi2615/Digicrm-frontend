"""
Real Estate CRM — property and project service.

Manages inventory listings and the projects they belong to.
"""

from typing import Any, Optional

from fastapi import HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session
from app.services.custom_form_fields import create_custom_fields, apply_custom_fields_update

from app.core.re_roles import ReRole, get_re_role
from app.core.re_scope import apply_tenant_scope
from app.models.realestate import ReProject, ReProperty


# ---------------------------------------------------------------------------
# PROJECTS
# ---------------------------------------------------------------------------
def list_projects(db: Session, user: Any) -> list[ReProject]:
    """Return all active projects in the caller's tenant."""
    return (
        apply_tenant_scope(db.query(ReProject), ReProject, user)
        .filter(ReProject.is_active.is_(True))
        .order_by(ReProject.name)
        .all()
    )


def get_project(db: Session, user: Any, project_id: int) -> Optional[ReProject]:
    """Return a single project."""
    return (
        apply_tenant_scope(db.query(ReProject), ReProject, user)
        .filter(ReProject.id == project_id)
        .first()
    )


def create_project(db: Session, user: Any, payload: Any) -> ReProject:
    """Create a project. Restricted to manager and above."""
    if get_re_role(user) not in (ReRole.SUPER_ADMIN, ReRole.ADMIN, ReRole.SALES_MANAGER):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Manager access is required.")

    data = payload.model_dump()
    answers = data.pop("configured_fields", None)
    data["custom_fields"] = create_custom_fields(db, user.tenant_id, "re_projects", answers)
    project = ReProject(tenant_id=user.tenant_id, owner_id=user.id, **data)
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


def update_project(db: Session, user: Any, project_id: int, payload: Any) -> Optional[ReProject]:
    """Update a project. Restricted to manager and above."""
    if get_re_role(user) not in (ReRole.SUPER_ADMIN, ReRole.ADMIN, ReRole.SALES_MANAGER):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Manager access is required.")

    project = get_project(db, user, project_id)
    if not project:
        return None

    update_data = payload.model_dump(exclude_unset=True)
    if update_data.get("configured_fields") is not None and user.tenant_id != project.tenant_id:
        raise HTTPException(403, "Select the record tenant before editing custom fields")
    apply_custom_fields_update(db, project, "re_projects", update_data)
    for field, value in update_data.items():
        setattr(project, field, value)

    db.commit()
    db.refresh(project)
    return project


def delete_project(db: Session, user: Any, project_id: int) -> bool:
    """Soft-delete a project. Restricted to administrators."""
    if get_re_role(user) not in (ReRole.SUPER_ADMIN, ReRole.ADMIN):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Administrator access is required.")

    project = get_project(db, user, project_id)
    if not project:
        return False

    from app.services.recycle_bin import archive
    archive(db, user, project, soft=True)
    project.is_active = False
    db.commit()
    return True


# ---------------------------------------------------------------------------
# PROPERTIES
# ---------------------------------------------------------------------------
def list_properties(
    db: Session,
    user: Any,
    status_filter: Optional[str] = None,
    city: Optional[str] = None,
    project_id: Optional[int] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 500,
) -> list[ReProperty]:
    """Return properties visible to the caller with optional filters."""
    query = apply_tenant_scope(db.query(ReProperty), ReProperty, user).filter(
        ReProperty.is_active.is_(True)
    )

    if status_filter:
        query = query.filter(ReProperty.inventory_status == status_filter)
    if city:
        query = query.filter(ReProperty.city == city)
    if project_id:
        query = query.filter(ReProperty.project_id == project_id)
    if search:
        pattern = f"%{search}%"
        query = query.filter(
            or_(
                ReProperty.title.ilike(pattern),
                ReProperty.city.ilike(pattern),
                ReProperty.location.ilike(pattern),
                ReProperty.unit_no.ilike(pattern),
            )
        )

    return query.order_by(ReProperty.created_at.desc()).offset(skip).limit(limit).all()


def get_property(db: Session, user: Any, property_id: int) -> Optional[ReProperty]:
    """Return a single property."""
    return (
        apply_tenant_scope(db.query(ReProperty), ReProperty, user)
        .filter(ReProperty.id == property_id)
        .first()
    )


def create_property(db: Session, user: Any, payload: Any) -> ReProperty:
    """Create a property. Restricted to manager and above."""
    if get_re_role(user) not in (ReRole.SUPER_ADMIN, ReRole.ADMIN, ReRole.SALES_MANAGER):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Manager access is required.")

    data = payload.model_dump()
    answers = data.pop("configured_fields", None)
    data["custom_fields"] = create_custom_fields(db, user.tenant_id, "re_properties", answers)

    # Derive a display title when one is not provided.
    if not data.get("title"):
        project = None
        if data.get("project_id"):
            project = (
                db.query(ReProject)
                .filter(
                    ReProject.id == data["project_id"],
                    ReProject.tenant_id == user.tenant_id,
                )
                .first()
            )
        parts = [
            project.name if project else None,
            data.get("tower"),
            f"Unit {data['unit_no']}" if data.get("unit_no") else None,
        ]
        data["title"] = " · ".join([p for p in parts if p]) or "Untitled unit"

    # Inherit location and RERA from the project when missing.
    if data.get("project_id"):
        project = project or (
            db.query(ReProject).filter(ReProject.id == data["project_id"]).first()
        )
        if project:
            data.setdefault("city", project.city)
            data.setdefault("location", project.location)
            data.setdefault("rera_number", project.rera_number)

    # Synchronise the internal status with the inventory status.
    if data.get("inventory_status") == "Sold":
        data["status"] = "sold"
    elif data.get("inventory_status") == "Available":
        data["status"] = "available"
    else:
        data["status"] = "hold"

    prop = ReProperty(tenant_id=user.tenant_id, owner_id=user.id, **data)
    db.add(prop)
    db.commit()
    db.refresh(prop)
    return prop


def update_property(db: Session, user: Any, property_id: int, payload: Any) -> Optional[ReProperty]:
    """Update a property. Restricted to manager and above."""
    if get_re_role(user) not in (ReRole.SUPER_ADMIN, ReRole.ADMIN, ReRole.SALES_MANAGER):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Manager access is required.")

    prop = get_property(db, user, property_id)
    if not prop:
        return None

    update_data = payload.model_dump(exclude_unset=True)
    if update_data.get("configured_fields") is not None and user.tenant_id != prop.tenant_id:
        raise HTTPException(403, "Select the record tenant before editing custom fields")
    apply_custom_fields_update(db, prop, "re_properties", update_data)
    for field, value in update_data.items():
        setattr(prop, field, value)

    if "inventory_status" in update_data:
        if update_data["inventory_status"] == "Sold":
            prop.status = "sold"
        elif update_data["inventory_status"] == "Available":
            prop.status = "available"
        else:
            prop.status = "hold"

    db.commit()
    db.refresh(prop)
    return prop


def update_inventory_status(db: Session, user: Any, property_id: int, new_status: str) -> Optional[ReProperty]:
    """Change a property's inventory status."""
    if get_re_role(user) not in (ReRole.SUPER_ADMIN, ReRole.ADMIN, ReRole.SALES_MANAGER):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Manager access is required.")

    prop = get_property(db, user, property_id)
    if not prop:
        return None

    prop.inventory_status = new_status
    prop.status = "sold" if new_status == "Sold" else ("available" if new_status == "Available" else "hold")
    db.commit()
    db.refresh(prop)
    return prop


def delete_property(db: Session, user: Any, property_id: int) -> bool:
    """Soft-delete a property. Restricted to administrators."""
    if get_re_role(user) not in (ReRole.SUPER_ADMIN, ReRole.ADMIN):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Administrator access is required.")

    prop = get_property(db, user, property_id)
    if not prop:
        return False

    from app.services.recycle_bin import archive
    archive(db, user, prop, soft=True)
    prop.is_active = False
    db.commit()
    return True