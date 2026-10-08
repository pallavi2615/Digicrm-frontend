"""
Real Estate CRM — analytics service.

Produces funnel, source, team, and lost-reason analytics for the
dashboard and analytics screens. All aggregations honour the caller's
row-level scope.
"""

from collections import defaultdict
from datetime import date, datetime
from typing import Any, Optional

from sqlalchemy.orm import Session

from app.core import re_config
from app.core.re_scope import apply_user_scope
from app.models.realestate import (
    ReClient,
    ReDeal,
    ReFollowup,
    RePaymentSchedule,
    ReSiteVisit,
)


def _pct(numerator: int, denominator: int) -> Optional[float]:
    """Return a rounded percentage, or None when the denominator is zero."""
    if not denominator:
        return None
    return round(numerator / denominator * 100, 2)


def get_analytics(db: Session, user: Any) -> dict:
    """Return the full analytics payload for the current user."""

    # Load scoped datasets.
    leads = apply_user_scope(db.query(ReClient), ReClient, user, owner_field="agent_id").all()
    deals = apply_user_scope(db.query(ReDeal), ReDeal, user, owner_field="agent_id").all()
    visits = apply_user_scope(db.query(ReSiteVisit), ReSiteVisit, user, owner_field="owner_id").all()
    payments = apply_user_scope(db.query(RePaymentSchedule), RePaymentSchedule, user, owner_field="owner_id").all()
    followups = apply_user_scope(db.query(ReFollowup), ReFollowup, user, owner_field="owner_id").all()

    # Funnel metrics.
    visited_client_ids = {v.client_id for v in visits if v.status == "Completed"}
    booked_deals = [d for d in deals if d.stage in re_config.DEAL_BOOKED_STAGES]
    booked_client_ids = {d.client_id for d in booked_deals}
    registered_count = len([d for d in deals if d.stage in ("registration", "closed_won")])

    booking_value = sum(float(d.final_value or d.expected_value or 0) for d in booked_deals)
    collected = sum(float(p.paid_amount or 0) for p in payments)
    outstanding = sum(float((p.amount or 0) - (p.paid_amount or 0)) for p in payments)

    today = date.today()

    kpis = {
        "total_leads":          len(leads),
        "new_today":            sum(1 for l in leads if l.created_at and l.created_at.date() == today),
        "hot_leads":            sum(1 for l in leads if l.temperature == "Hot"),
        "site_visits_done":     len(visited_client_ids),
        "bookings":             len(booked_deals),
        "booking_value":        booking_value,
        "collected":            collected,
        "outstanding":          outstanding,
        "lead_to_visit_pct":    _pct(len(visited_client_ids), len(leads)),
        "visit_to_booking_pct": _pct(
            len(booked_client_ids & visited_client_ids),
            len(visited_client_ids),
        ),
        "booking_to_registration_pct": _pct(registered_count, len(booked_deals)),
        "avg_deal_value":       (booking_value / len(booked_deals)) if booked_deals else 0.0,
    }

    # Source performance.
    source_stats: dict[str, dict[str, float]] = defaultdict(
        lambda: {"leads": 0, "visits": 0, "bookings": 0, "revenue": 0.0}
    )
    for lead in leads:
        src = lead.source or "Unknown"
        source_stats[src]["leads"] += 1
        if lead.id in visited_client_ids:
            source_stats[src]["visits"] += 1
        matched = next((d for d in booked_deals if d.client_id == lead.id), None)
        if matched:
            source_stats[src]["bookings"] += 1
            source_stats[src]["revenue"] += float(matched.final_value or matched.expected_value or 0)

    source_performance = sorted(
        ({"source": src, **data} for src, data in source_stats.items()),
        key=lambda x: x["revenue"],
        reverse=True,
    )

    # Team performance.
    team_stats: dict[str, dict[str, int]] = defaultdict(
        lambda: {"leads": 0, "contacted": 0, "overdue": 0, "bookings": 0}
    )
    for lead in leads:
        team = lead.assigned_team or "Unassigned"
        team_stats[team]["leads"] += 1
        if lead.last_contacted_at:
            team_stats[team]["contacted"] += 1
        if lead.id in booked_client_ids:
            team_stats[team]["bookings"] += 1

    for fu in followups:
        if fu.done or not fu.due_at:
            continue
        if fu.due_at < datetime.utcnow():
            lead = next((l for l in leads if l.id == fu.client_id), None)
            if lead:
                team_stats[lead.assigned_team or "Unassigned"]["overdue"] += 1

    team_performance = [{"team": team, **stats} for team, stats in team_stats.items()]

    # Lost reasons.
    lost_counter: dict[str, int] = defaultdict(int)
    for lead in leads:
        if lead.status == "Lost":
            lost_counter[lead.lost_reason or "Unspecified"] += 1
    lost_reasons = [{"reason": r, "count": c} for r, c in lost_counter.items()]

    # Funnel snapshot.
    funnel = [
        {"stage": "Leads",       "count": len(leads)},
        {"stage": "Visited",     "count": len(visited_client_ids)},
        {"stage": "Negotiation", "count": len([d for d in deals if d.stage == "negotiation"]) + len(booked_deals)},
        {"stage": "Booked",      "count": len(booked_deals)},
        {"stage": "Registered",  "count": registered_count},
    ]

    return {
        "kpis":               kpis,
        "funnel":             funnel,
        "source_performance": source_performance,
        "team_performance":   team_performance,
        "lost_reasons":       lost_reasons,
    }