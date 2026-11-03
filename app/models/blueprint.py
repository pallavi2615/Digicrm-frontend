"""
Blueprint engine — Zoho-style mandatory process orchestration.

A Blueprint controls ONE picklist field on a module (usually "status").
Records can ONLY move between defined states via defined transitions,
and each transition can enforce role + required fields + after-actions.
"""
from sqlalchemy import (
    Column, Integer, String, Boolean, JSON, DateTime, ForeignKey,
)
from sqlalchemy.sql import func
from app.db.database import Base


class Blueprint(Base):
    __tablename__ = "blueprints"

    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id"), index=True, nullable=True)
    name = Column(String(200), nullable=False)
    module = Column(String(50), nullable=False, index=True)     # "Lead" | "Application" | "Disbursal"
    field_name = Column(String(50), nullable=False, default="status")
    entry_criteria = Column(JSON, nullable=True)                 # optional: {"amount": {">": 100000}}
    is_sandbox = Column(Boolean, default=False, index=True)
    deployed_from = Column(Integer, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class BlueprintState(Base):
    __tablename__ = "blueprint_states"

    id = Column(Integer, primary_key=True, index=True)
    blueprint_id = Column(Integer, ForeignKey("blueprints.id"), index=True, nullable=False)
    name = Column(String(50), nullable=False)                    # picklist value, e.g. "underwriting"
    label = Column(String(100), nullable=False)                  # display name
    is_initial = Column(Boolean, default=False)
    is_final = Column(Boolean, default=False)
    position_x = Column(Integer, default=0)                      # for UI canvas
    position_y = Column(Integer, default=0)


class BlueprintTransition(Base):
    __tablename__ = "blueprint_transitions"

    id = Column(Integer, primary_key=True, index=True)
    blueprint_id = Column(Integer, ForeignKey("blueprints.id"), index=True, nullable=False)
    from_state = Column(String(50), nullable=False)
    to_state = Column(String(50), nullable=False)
    label = Column(String(100), nullable=False)                  # button text
    allowed_roles = Column(JSON, nullable=True)                  # ["manager", "admin"]
    required_fields = Column(JSON, nullable=True)                # ["amount", "lender_id"]
    required_tasks = Column(JSON, nullable=True)                 # [{"title": "Upload KYC", "assignee_role": "executive"}]
    after_actions = Column(JSON, nullable=True)                  # [{"type": "field_update", ...}, {"type": "email", ...}]
    is_active = Column(Boolean, default=True)