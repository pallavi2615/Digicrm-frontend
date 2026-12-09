"""
Real Estate CRM — query scoping helpers.

Provides reusable SQLAlchemy query filters that enforce row-level access
control based on the authenticated user's role. All service-layer queries
should be routed through these helpers.
"""

from typing import Any

from sqlalchemy import or_
from sqlalchemy.orm import Query

from app.core.re_roles import (
    ReRole,
    get_re_role,
    get_scope,
)


# ---------------------------------------------------------------------------
# TABLE → MODULE MAPPING
# ---------------------------------------------------------------------------
_TABLE_TO_MODULE: dict[str, str] = {
    "re_clients":           "leads",
    "re_properties":        "properties",
    "re_projects":          "projects",
    "re_deals":             "deals",
    "re_site_visits":       "site_visits",
    "re_payment_schedule":  "payments",
    "re_documents":         "documents",
    "re_channel_partners":  "partners",
    "re_commissions":       "commissions",
    "re_negotiations":      "deals",
    "re_loans":             "deals",
    "re_followups":         "leads",
    "re_assignment_rules":  "leads",
}


def _resolve_module(model: Any) -> str:
    """Resolve the permission module for a given ORM model."""
    return _TABLE_TO_MODULE.get(model.__tablename__, "leads")


# ---------------------------------------------------------------------------
# TENANT SCOPING
# ---------------------------------------------------------------------------
def apply_tenant_scope(query: Query, model: Any, user: Any) -> Query:
    """
    Restrict a query to the caller's tenant.

    Super administrators bypass the filter and see all tenants.

    Args:
        query: Base SQLAlchemy query.
        model: ORM model with a `tenant_id` column.
        user:  Authenticated user.

    Returns:
        The filtered query.
    """
    if get_re_role(user) == ReRole.SUPER_ADMIN and not query.session.info.get("selected_tenant_id"):
        return query
    return query.filter(model.tenant_id == user.tenant_id)


# ---------------------------------------------------------------------------
# ROLE-BASED ROW SCOPING
# ---------------------------------------------------------------------------
def apply_user_scope(
    query: Query,
    model: Any,
    user: Any,
    owner_field: str = "owner_id",
) -> Query:
    """
    Apply row-level access control based on the caller's role.

    Behaviour by scope:
        'all_tenants'  → no filter
        'tenant'       → filter by tenant_id
        'team'         → filter by tenant_id (team resolution deferred)
        'own'          → filter by tenant_id AND owner_field == user.id
        'buyer_own'    → filter by tenant_id AND (buyer_user_id == user.id
                         OR buyer_email == user.email). Only applies to
                         ReDeal-like models; other models return no rows.
        'none'         → no rows

    Args:
        query:       Base SQLAlchemy query.
        model:       ORM model to be scoped.
        user:        Authenticated user.
        owner_field: Column name holding the record owner.

    Returns:
        The filtered query.
    """
    module = _resolve_module(model)
    scope = get_scope(user, module)

    if scope == "all_tenants":
        selected = query.session.info.get("selected_tenant_id")
        return query.filter(model.tenant_id == selected) if selected is not None else query

    if scope == "tenant":
        return query.filter(model.tenant_id == user.tenant_id)

    if scope == "team":
        # Team-level resolution requires an org chart. Until then, fall
        # back to tenant-level scoping.
        return query.filter(model.tenant_id == user.tenant_id)

    if scope == "own":
        return query.filter(
            model.tenant_id == user.tenant_id,
            getattr(model, owner_field) == user.id,
        )

    if scope == "buyer_own":
        # Buyer scoping is only meaningful for models that carry a
        # buyer linkage. For other models, return no rows.
        if hasattr(model, "buyer_user_id") and hasattr(model, "buyer_email"):
            return query.filter(
                model.tenant_id == user.tenant_id,
                or_(
                    model.buyer_user_id == user.id,
                    model.buyer_email == user.email,
                ),
            )
        return query.filter(False)

    # Unknown scope — deny all rows.
    return query.filter(False)


# ---------------------------------------------------------------------------
# RECORD-LEVEL EDIT CHECKS
# ---------------------------------------------------------------------------
def can_edit_record(user: Any, record: Any, owner_field: str = "owner_id") -> bool:
    """
    Return whether the user may modify the given record.

    Rules:
        Super admin / Admin   → always allowed (within tenant).
        Sales manager         → any record in the tenant.
        Sales executive       → only records they own.
        Buyer                 → never allowed.
    """
    role = get_re_role(user)

    if role in (ReRole.SUPER_ADMIN, ReRole.ADMIN):
        selected = getattr(user, "selected_tenant_id", None)
        return selected is None or record.tenant_id == selected

    if role == ReRole.SALES_MANAGER:
        return record.tenant_id == user.tenant_id

    if role == ReRole.BUYER:
        return False

    return (
        record.tenant_id == user.tenant_id
        and getattr(record, owner_field, None) == user.id
    )