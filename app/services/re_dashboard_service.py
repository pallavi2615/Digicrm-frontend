"""
Real Estate CRM — dashboard aggregation service.

Computes KPI metrics for the dashboard view. All aggregations are
performed in the database and respect the caller's row-level scope.
"""

from decimal import Decimal
from typing import Any

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core import re_config
from app.core.re_scope import apply_tenant_scope, apply_user_scope
from app.models.realestate import (
    ReClient,
    ReDeal,
    ReProperty,
    ReSiteVisit,
)


def get_dashboard(db: Session, user: Any) -> dict:
    """Return aggregated KPIs for the current user."""

    # Property metrics
    total_listings = (
        apply_tenant_scope(db.query(func.count(ReProperty.id)), ReProperty, user)
        .filter(ReProperty.is_active.is_(True))
        .scalar()
        or 0
    )

    available_listings = (
        apply_tenant_scope(db.query(func.count(ReProperty.id)), ReProperty, user)
        .filter(
            ReProperty.is_active.is_(True),
            ReProperty.inventory_status == "Available",
        )
        .scalar()
        or 0
    )

    listings_by_status = dict(
        apply_tenant_scope(
            db.query(ReProperty.inventory_status, func.count(ReProperty.id)),
            ReProperty,
            user,
        )
        .filter(ReProperty.is_active.is_(True))
        .group_by(ReProperty.inventory_status)
        .all()
    )

    inventory_by_type = dict(
        apply_tenant_scope(
            db.query(ReProperty.property_type, func.count(ReProperty.id)),
            ReProperty,
            user,
        )
        .filter(ReProperty.is_active.is_(True))
        .group_by(ReProperty.property_type)
        .all()
    )

    # Client metrics
    client_query = apply_user_scope(db.query(ReClient), ReClient, user)
    total_clients = client_query.count()
    kyc_verified = client_query.filter(ReClient.kyc_status == "verified").count()

    # Deal metrics
    deal_query = apply_user_scope(db.query(ReDeal), ReDeal, user)
    total_deals = deal_query.count()
    deals_won = deal_query.filter(ReDeal.stage.in_(re_config.DEAL_WON_STAGES)).count()

    gmv_closed = (
        deal_query
        .filter(ReDeal.stage.in_(re_config.DEAL_WON_STAGES))
        .with_entities(func.coalesce(func.sum(ReDeal.final_value), 0))
        .scalar()
        or Decimal("0")
    )

    avg_ticket_size = (gmv_closed / deals_won) if deals_won else Decimal("0")

    deals_by_stage = dict(
        deal_query
        .with_entities(ReDeal.stage, func.count(ReDeal.id))
        .group_by(ReDeal.stage)
        .all()
    )

    # Site-visit metrics
    visit_query = apply_user_scope(db.query(ReSiteVisit), ReSiteVisit, user)
    site_visits = visit_query.filter(
        ReSiteVisit.status.in_(["Scheduled", "Arrived", "Completed"])
    ).count()

    visit_to_close_pct = (deals_won / site_visits * 100) if site_visits else 0.0
    kyc_verified_pct = (kyc_verified / total_clients * 100) if total_clients else 0.0

    return {
        "active_listings":      available_listings,
        "total_listings":       total_listings,
        "total_clients":        total_clients,
        "kyc_verified":         kyc_verified,
        "deals_won":            deals_won,
        "total_deals":          total_deals,
        "gmv_closed":           float(gmv_closed),
        "site_visits":          site_visits,
        "visit_to_close_pct":   round(visit_to_close_pct, 2),
        "avg_ticket_size":      float(avg_ticket_size),
        "kyc_verified_pct":     round(kyc_verified_pct, 2),
        "listings_by_status":   listings_by_status,
        "inventory_by_type":    inventory_by_type,
        "deals_by_stage":       deals_by_stage,
    }