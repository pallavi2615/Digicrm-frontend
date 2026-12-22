"""Personal dashboard settings. Never accept an actor ID from the browser."""

from typing import Annotated, Literal, Optional
from fastapi import Depends, Header, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import text
from sqlalchemy.orm import Session
from app.core.permissions import require_feature_permission
from app.db.database import get_db
from app.models.user import User
from app.models.tenant import Tenant

View = Literal["combined", "lead", "industry", "team", "calendar"]


class Graph(BaseModel):
    id: str = Field(min_length=1, max_length=150)
    kind: Literal[
        "Bar",
        "Horizontal",
        "Line",
        "Area",
        "Pie",
        "Donut",
        "Funnel",
        "Grouped",
        "Stacked",
    ]
    title: str = Field(default="", max_length=90)
    palette: int = Field(default=0, ge=0, le=5)
    colors: dict[
        Annotated[str, Field(min_length=1, max_length=512)],
        Annotated[str, Field(pattern=r"^#[0-9a-fA-F]{6}$")],
    ] = Field(default_factory=dict, max_length=1000)


class TableCard(BaseModel):
    kind: Literal["Table"]
    id: str = Field(min_length=1, max_length=350)
    title: str = Field(default="", max_length=90)


class Layout(BaseModel):
    tiles: list[str]
    graphs: list[Optional[Graph]] = Field(default_factory=list)
    cards: Optional[list[Graph | TableCard]] = None


def save_dashboard_layout(
    view: View,
    industry: str,
    layout: Layout,
    selected: Optional[int] = Header(None, alias="X-Tenant-ID"),
    user: User = Depends(require_feature_permission("dashboard", "view")),
    db: Session = Depends(get_db),
):
    scope = user.tenant_id
    if user.role == "super_admin":
        if (
            selected is not None
            and not db.query(Tenant.id).filter(Tenant.id == selected).first()
        ):
            raise HTTPException(404, "Tenant not found")
        scope = selected or 0
    elif not scope or selected not in (None, scope):
        raise HTTPException(403, "Invalid workspace")
    if (
        len(layout.tiles) > 500
        or len(set(layout.tiles)) != len(layout.tiles)
        or any(len(key) > 350 for key in layout.tiles)
        or not 0 < len(industry) <= 100
    ):
        raise HTTPException(422, "Invalid dashboard settings")
    db.execute(
        text(
            """INSERT INTO public.dashboard_preferences(user_id,tenant_scope,industry,dashboard,layout)
      VALUES (:u,:t,:i,:v,CAST(:l AS jsonb))
      ON CONFLICT (user_id,tenant_scope,industry,dashboard)
      DO UPDATE SET layout=excluded.layout,updated_at=now()"""
        ),
        dict(u=user.id, t=scope, i=industry, v=view, l=layout.model_dump_json(exclude_none=True)),
    )
    db.commit()
    return layout


from sqlalchemy import Column, Integer, String, JSON
from sqlalchemy.orm import declarative_base


# Separate metadata keeps schema creation under the explicit migration.
class Preference(declarative_base()):
    __tablename__ = "dashboard_preferences"
    __table_args__ = {"schema": "public"}
    user_id = Column(Integer, primary_key=True)
    tenant_scope = Column(Integer, primary_key=True)
    dashboard = Column(String, primary_key=True)
    industry = Column(String, primary_key=True)
    layout = Column(JSON)


def read_layout(db, user, scope, industry, view):
    return (
        db.query(Preference.layout)
        .filter_by(
            user_id=user.id, tenant_scope=scope or 0, industry=industry, dashboard=view
        )
        .scalar()
    )
