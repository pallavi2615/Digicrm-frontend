"""Proposal events API — replaces Supabase proposal_events."""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List, Optional
import logging

from app.db.database import get_db
from app.core.deps import get_current_user
from app.core.constants import SUPER_ADMIN_ROLE as SA_CONST
from app.models.user import User
from app.models.proposal import Proposal
from app.models.proposal_event import ProposalEvent
from app.schemas.proposal_event import ProposalEventResponse

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/proposal-events", tags=["Proposal Events"])


@router.get("", response_model=List[ProposalEventResponse])
def list_events(
    proposal_ids: str = Query(..., description="Comma-separated proposal IDs"),
    event_type_prefix: Optional[str] = Query(None, description="Filter by event_type prefix e.g. 'approval_'"),
    limit: int = Query(50, ge=1, le=200),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List proposal events for one or more proposals."""
    # Parse proposal IDs
    try:
        ids = [int(x.strip()) for x in proposal_ids.split(",") if x.strip()]
    except ValueError:
        raise HTTPException(400, "Invalid proposal_ids format")

    if not ids:
        return []

    # Verify user has access to these proposals
    proposal_query = db.query(Proposal.id).filter(Proposal.id.in_(ids))
    if user.role != SA_CONST and user.tenant_id:
        proposal_query = proposal_query.filter(Proposal.tenant_id == user.tenant_id)

    accessible_ids = [row[0] for row in proposal_query.all()]
    if not accessible_ids:
        return []

    # Query events
    query = (
        db.query(ProposalEvent)
        .filter(ProposalEvent.proposal_id.in_(accessible_ids))
    )

    if event_type_prefix:
        query = query.filter(ProposalEvent.event_type.like(f"{event_type_prefix}%"))

    rows = (
        query.order_by(desc(ProposalEvent.created_at))
        .limit(limit)
        .all()
    )

    # Enrich with actor names
    actor_ids = list({r.actor_id for r in rows if r.actor_id})
    actor_map = {}
    if actor_ids:
        users = db.query(User).filter(User.id.in_(actor_ids)).all()
        actor_map = {u.id: (u.full_name or u.email or "Unknown") for u in users}

    result = []
    for r in rows:
        d = ProposalEventResponse.model_validate(r).model_dump()
        d["actor_name"] = actor_map.get(r.actor_id, "System" if not r.actor_id else "Unknown")
        d["metadata"] = r.metadata_ or {}
        result.append(ProposalEventResponse(**d))

    return result