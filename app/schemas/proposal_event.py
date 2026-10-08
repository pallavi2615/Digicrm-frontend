"""Pydantic schemas for proposal events."""

from datetime import datetime
from typing import Optional, Any
from uuid import UUID
from pydantic import BaseModel, ConfigDict


class ProposalEventResponse(BaseModel):
    id: UUID
    proposal_id: int
    event_type: str
    description: Optional[str] = None
    actor_id: Optional[int] = None
    actor_name: Optional[str] = None
    metadata: Optional[Any] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class ProposalEventCreate(BaseModel):
    proposal_id: int
    event_type: str
    description: Optional[str] = None
    metadata: Optional[Any] = None