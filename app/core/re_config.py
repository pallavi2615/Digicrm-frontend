"""
Real Estate CRM — central configuration module.

This module is the single source of truth for all enumerations,
pipeline definitions, and status codes used across the Real Estate CRM.
Adding a new stage, source, or status requires only a change here.
"""

from typing import Final

# ---------------------------------------------------------------------------
# DEAL PIPELINE
# ---------------------------------------------------------------------------
DEAL_STAGES: Final[list[str]] = [
    "inquiry",
    "contacted",
    "qualified",
    "property_shared",
    "site_visit_scheduled",
    "site_visit_done",
    "interested",
    "negotiation",
    "offer_made",
    "agreement",
    "token_paid",
    "booking",
    "registration",
    "closed_won",
]

DEAL_WON_STAGES: Final[list[str]] = ["closed_won"]
DEAL_LOST_STAGES: Final[list[str]] = ["lost"]

DEAL_BOOKED_STAGES: Final[list[str]] = [
    "token_paid", "booking", "agreement", "registration", "closed_won",
]

DEAL_VISIT_STAGES: Final[list[str]] = [
    "site_visit_scheduled", "site_visit_done", "negotiation",
    "offer_made", "agreement", "token_paid", "closed_won",
]

DEAL_ACTIVE_STAGES: Final[list[str]] = [
    stage for stage in DEAL_STAGES
    if stage not in DEAL_WON_STAGES + DEAL_LOST_STAGES
]

# Stages visible to the buyer portal. Deals in earlier stages remain
# internal to the sales team.
BUYER_VISIBLE_DEAL_STAGES: Final[list[str]] = [
    "booking", "agreement", "token_paid", "registration", "closed_won",
]

# ---------------------------------------------------------------------------
# LEAD CONFIGURATION
# ---------------------------------------------------------------------------
LEAD_SOURCES: Final[list[str]] = [
    "Website", "Walk-in", "Referral", "Facebook", "Instagram",
    "Google Ads", "99acres", "MagicBricks", "Housing.com",
    "Broker", "Channel Partner", "Cold Call", "Other",
]

LEAD_TEMPERATURES: Final[list[str]] = ["Hot", "Warm", "Cold"]
LEAD_STATUSES: Final[list[str]] = ["New", "Contacted", "Qualified", "Converted", "Lost"]

LOST_REASONS: Final[list[str]] = [
    "Budget mismatch", "Location not suitable", "Bought elsewhere",
    "Not reachable", "Postponed decision", "Loan rejected", "Other",
]

FOLLOWUP_KINDS: Final[list[str]] = [
    "Call", "WhatsApp", "Email", "Meeting", "Site Visit", "Other",
]

INTENTS: Final[list[str]] = ["Buy", "Rent", "Sell"]
SEGMENTS: Final[list[str]] = ["Residential", "Commercial"]
PURPOSES: Final[list[str]] = ["Self-use", "Investment"]

# ---------------------------------------------------------------------------
# PROPERTY CONFIGURATION
# ---------------------------------------------------------------------------
PROPERTY_TYPES: Final[list[str]] = [
    "Apartment", "Villa", "Row House", "Plot",
    "Commercial", "Shop", "Office",
]

PROPERTY_STATUSES: Final[list[str]] = [
    "available", "hold", "booked", "sold", "rented", "inactive",
]

INVENTORY_STATUSES: Final[list[str]] = [
    "Available", "Hold", "Token Received", "Booked", "Sold",
]

CONSTRUCTION_STATUSES: Final[list[str]] = [
    "Ready to move", "Under construction", "New launch",
]

FURNISHING: Final[list[str]] = ["Unfurnished", "Semi-furnished", "Fully furnished"]

FACINGS: Final[list[str]] = [
    "East", "West", "North", "South",
    "North-East", "North-West", "South-East", "South-West",
]

LISTING_TYPES: Final[list[str]] = ["Sale", "Resale", "Rent"]

# ---------------------------------------------------------------------------
# SITE VISIT
# ---------------------------------------------------------------------------
VISIT_STATUSES: Final[list[str]] = [
    "Scheduled", "Arrived", "Completed", "Cancelled", "No Show",
]

# ---------------------------------------------------------------------------
# PAYMENT
# ---------------------------------------------------------------------------
PAYMENT_STATUSES: Final[list[str]] = ["pending", "partial", "paid", "overdue"]

# ---------------------------------------------------------------------------
# DOCUMENTS
# ---------------------------------------------------------------------------
DOCUMENT_STATUSES: Final[list[str]] = ["Pending", "Verified", "Rejected"]

DOCUMENT_TYPES: Final[list[str]] = [
    "Aadhaar", "PAN", "Passport", "Sale agreement",
    "Allotment letter", "NOC", "Bank statement",
    "Salary slip", "ITR", "Photograph", "Other",
]

# ---------------------------------------------------------------------------
# KYC
# ---------------------------------------------------------------------------
KYC_STATUSES: Final[list[str]] = ["pending", "verified", "rejected"]

# ---------------------------------------------------------------------------
# LOANS
# ---------------------------------------------------------------------------
LOAN_STATUSES: Final[list[str]] = [
    "Applied", "Processing", "Sanctioned",
    "Disbursed", "Rejected", "Closed",
]

# ---------------------------------------------------------------------------
# COMMISSIONS
# ---------------------------------------------------------------------------
COMMISSION_STATUSES: Final[list[str]] = [
    "Pending approval", "Approved", "Paid", "Cancelled",
]

DEFAULT_TDS_PCT: Final[float] = 5.0
DEFAULT_GST_PCT: Final[float] = 5.0
DEFAULT_STAMP_PCT: Final[float] = 7.0
DEFAULT_REG_PCT: Final[float] = 1.0

# ---------------------------------------------------------------------------
# DISCOUNT APPROVAL THRESHOLDS
# ---------------------------------------------------------------------------
DISCOUNT_APPROVAL_LEVELS: Final[list[dict]] = [
    {"max_pct": 5.0,   "level": "agent",    "label": "Sales Executive"},
    {"max_pct": 8.0,   "level": "manager",  "label": "Sales Manager"},
    {"max_pct": 100.0, "level": "director", "label": "Director / Admin"},
]


def discount_approval_level(discount_pct: float) -> str:
    """
    Determine the minimum role required to approve a given discount.

    Args:
        discount_pct: Absolute discount percentage.

    Returns:
        The approval level identifier ('agent', 'manager', or 'director').
    """
    pct = abs(discount_pct)
    for tier in DISCOUNT_APPROVAL_LEVELS:
        if pct <= tier["max_pct"]:
            return tier["level"]
    return "director"