"""
Application-wide constants.

Centralizes magic strings used across the codebase
to prevent typos and improve maintainability.
"""

# Role identifiers
SUPER_ADMIN_ROLE = "super_admin"
ADMIN_ROLE = "admin"
MANAGER_ROLE = "manager"
EXECUTIVE_ROLE = "executive"
AGENT_ROLE = "agent"
CLIENT_ROLE = "client"

# Sales roles (used for the Feature Matrix)
SALES_MANAGER_ROLE = "sales_manager"
SALES_EXECUTIVE_ROLE = "sales_executive"


# All valid roles
ALL_ROLES = [
    SUPER_ADMIN_ROLE,
    ADMIN_ROLE,
    MANAGER_ROLE,
    EXECUTIVE_ROLE,
    AGENT_ROLE,
    CLIENT_ROLE,
]

# Lead statuses
LEAD_STATUS_NEW = "new"
LEAD_STATUS_CONTACTED = "contacted"
LEAD_STATUS_QUALIFIED = "qualified"
LEAD_STATUS_PROPOSAL_SENT = "proposal_sent"
LEAD_STATUS_WON = "won"
LEAD_STATUS_LOST = "lost"

# Proposal statuses
PROPOSAL_STATUS_DRAFT = "draft"
PROPOSAL_STATUS_SENT = "sent"
PROPOSAL_STATUS_VIEWED = "viewed"
PROPOSAL_STATUS_ACCEPTED = "accepted"
PROPOSAL_STATUS_DECLINED = "declined"
PROPOSAL_STATUS_EXPIRED = "expired"

# ════════════════════════════════════════════════════════════════════
# MODULE 15 — Reports / Dashboards / Management MIS
# ════════════════════════════════════════════════════════════════════

REPORT_CATEGORIES = {
    "executive":    ["leads", "applications", "approvals", "disbursals", "revenue"],
    "funnel":       ["stage_wise", "drop_off", "conversion"],
    "acquisition":  ["source", "campaign", "product"],
    "productivity": ["branch", "team", "manager", "employee"],
    "lender":       ["login", "approval", "rejection", "tat"],
    "partner":      ["dsa", "pending_files", "commission"],
    "verification": ["pass_fail", "exception", "provider"],
    "collections":  ["dpd", "ptp", "recovery", "agency"],
    "marketing":    ["cost", "qualified", "cac", "roas"],
    "service":      ["complaint", "sla"],
}

EXPORT_FORMATS = ("csv", "xlsx", "pdf")

# Per-format daily export limits (Zoho-aligned: 200 standard, 300 Ultimate)
EXPORT_DAILY_LIMITS = {
    "standard": 200,
    "premium": 300,
}

# Application statuses (funnel)
APPLICATION_STATUSES = [
    "logged", "underwriting", "verification",
    "approved", "rejected", "disbursed",
]

# Approval statuses
APPROVAL_STATUSES = ["pending", "approved", "rejected", "escalated"]

# DPD buckets — (label, min_days, max_days)
DPD_BUCKETS = [
    ("0-30",  0,  30),
    ("31-60", 31, 60),
    ("61-90", 61, 90),
    ("90+",   91, 10**9),
]

# SLA buckets in hours
SLA_HOURS_BUCKETS = [(0, 4), (4, 8), (8, 24), (24, 48), (48, 10**9)]

# Zoho dashboard share modes
DASHBOARD_SHARE_MODES = ("only_me", "all", "custom")