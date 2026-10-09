"""
Industry workspace template catalog.

Static definitions for the setup wizard. In the future these could be
loaded from `WorkspaceTemplateLibrary` table instead.
"""

from typing import Dict, Any, List


TEMPLATES: Dict[str, Dict[str, Any]] = {
    # ─── Default ───────────────────────────────────────────
    "default_crm": {
        "label": "Default CRM",
        "description": "Clean, general-purpose sales CRM for...",
        "category": "general",
        "is_default": True,
        "pipeline_stages": [
            {"name": "New", "counts_as_won": False, "order": 1},
            {"name": "Contacted", "counts_as_won": False, "order": 2},
            {"name": "Qualified", "counts_as_won": False, "order": 3},
            {"name": "Proposal", "counts_as_won": False, "order": 4},
            {"name": "Negotiation", "counts_as_won": False, "order": 5},
            {"name": "Won", "counts_as_won": True, "order": 6},
            {"name": "Lost", "counts_as_won": False, "order": 7},
        ],
        "modules": [
            {"key": "leads_contacts", "label": "Leads, contacts & companies", "enabled": True},
            {"key": "kanban", "label": "Kanban pipeline", "enabled": True},
            {"key": "tasks", "label": "Tasks & reminders", "enabled": True},
            {"key": "calendar", "label": "Calendar & meetings", "enabled": True},
            {"key": "proposals", "label": "Proposals & quotes", "enabled": True},
            {"key": "invoices", "label": "Invoices & cash flow", "enabled": True},
            {"key": "whatsapp", "label": "WhatsApp drafts", "enabled": True},
            {"key": "ai_copilot", "label": "AI copilot & lead scoring", "enabled": True},
            {"key": "csv", "label": "CSV import / export & webhooks", "enabled": True},
            {"key": "roles", "label": "Roles, permissions & audit log", "enabled": True},
            {"key": "industry_dashboard", "label": "Industry dashboard", "enabled": True},
            {"key": "lead_crm", "label": "Lead CRM", "enabled": True},
            {"key": "customer_360", "label": "Customer 360", "enabled": True},
            {"key": "pipeline", "label": "Pipeline", "enabled": True},
            {"key": "appointments", "label": "Appointments & bookings", "enabled": False},
            {"key": "sales_revenue", "label": "Sales & revenue", "enabled": False},
            {"key": "payments", "label": "Payments & billing", "enabled": False},
            {"key": "marketing", "label": "Marketing automation", "enabled": False},
            {"key": "retention", "label": "Retention", "enabled": False},
            {"key": "reviews", "label": "Reviews & reputation", "enabled": False},
            {"key": "loyalty", "label": "Loyalty & rewards", "enabled": False},
        ],
        "fields": [
            {"key": "company", "label": "Company", "enabled": True},
            {"key": "email", "label": "Email", "enabled": True},
            {"key": "priority", "label": "Priority", "enabled": True},
            {"key": "win_probability", "label": "Win probability (%)", "enabled": True},
            {"key": "expected_close", "label": "Expected close", "enabled": True},
            {"key": "next_step", "label": "Next step", "enabled": True},
            {"key": "next_step_date", "label": "Next step date", "enabled": True},
            {"key": "owner", "label": "Owner", "enabled": True},
            {"key": "win_loss_reason", "label": "Win / loss reason", "enabled": True},
            {"key": "summary", "label": "Summary", "enabled": True},
        ],
        "automations": [
            {"key": "new_deal_reply", "label": "New deal → instant reply", "enabled": True},
            {"key": "proposal_followup", "label": "Proposal → follow-up", "enabled": True},
            {"key": "next_step_reminder", "label": "Next step in 1 day → reminder", "enabled": True},
            {"key": "idle_followup", "label": "Idle 7 days → follow-up", "enabled": True},
        ],
        "ai_agents": [
            {"key": "lead_scoring", "label": "AI Lead Scoring Agent", "enabled": True},
            {"key": "sales_agent", "label": "AI Sales Agent", "enabled": True},
            {"key": "followup_agent", "label": "AI Follow-up Agent", "enabled": True},
            {"key": "support_agent", "label": "AI Support Agent", "enabled": True},
        ],
        "defaults": {
            "lead_source": "Website",
            "followup_days": 14,
            "tax_pct": 5,
            "currency": "INR",
            "business_hours": "10:00–22:00",
        },
    },
    "agency_crm": {
        "label": "Agency & Services CRM",
        "description": "AI Client, Retainer & Delivery CRM for...",
        "category": "professional_services",
        "pipeline_stages": [
            {"name": "Lead", "counts_as_won": False, "order": 1},
            {"name": "Discovery", "counts_as_won": False, "order": 2},
            {"name": "Proposal", "counts_as_won": False, "order": 3},
            {"name": "Negotiation", "counts_as_won": False, "order": 4},
            {"name": "Won", "counts_as_won": True, "order": 5},
            {"name": "Delivered", "counts_as_won": False, "order": 6},
            {"name": "Lost", "counts_as_won": False, "order": 7},
        ],
        "modules": [
            {"key": "leads_contacts", "label": "Leads, contacts & companies", "enabled": True},
            {"key": "kanban", "label": "Kanban pipeline", "enabled": True},
            {"key": "proposals", "label": "Proposals & quotes", "enabled": True},
            {"key": "client_portal", "label": "Client portal", "enabled": True},
            {"key": "invoices", "label": "Invoices & cash flow", "enabled": True},
            {"key": "ai_copilot", "label": "AI copilot & lead scoring", "enabled": True},
            {"key": "agency_desk", "label": "Agency Desk", "enabled": True},
        ],
        "fields": [
            {"key": "company", "label": "Company", "enabled": True},
            {"key": "email", "label": "Email", "enabled": True},
            {"key": "retainer_value", "label": "Retainer value", "enabled": True},
            {"key": "contract_end", "label": "Contract end", "enabled": True},
            {"key": "owner", "label": "Owner", "enabled": True},
        ],
        "automations": [
            {"key": "new_deal_reply", "label": "New deal → instant reply", "enabled": True},
            {"key": "contract_renewal", "label": "30 days before contract end → reminder", "enabled": True},
        ],
        "ai_agents": [
            {"key": "lead_scoring", "label": "AI Lead Scoring Agent", "enabled": True},
            {"key": "sales_agent", "label": "AI Sales Agent", "enabled": True},
        ],
        "defaults": {
            "lead_source": "Referral",
            "followup_days": 7,
            "tax_pct": 18,
            "currency": "INR",
            "business_hours": "09:00–18:00",
        },
    },
    "real_estate_crm": {
        "label": "Real Estate CRM",
        "description": "AI Property Sales & Channel Partner CRM",
        "category": "property",
        "pipeline_stages": [
            {"name": "Lead", "counts_as_won": False, "order": 1},
            {"name": "Site Visit", "counts_as_won": False, "order": 2},
            {"name": "Negotiation", "counts_as_won": False, "order": 3},
            {"name": "Booking", "counts_as_won": False, "order": 4},
            {"name": "Closed", "counts_as_won": True, "order": 5},
            {"name": "Lost", "counts_as_won": False, "order": 6},
        ],
        "modules": [
            {"key": "leads_contacts", "label": "Leads, contacts & companies", "enabled": True},
            {"key": "kanban", "label": "Kanban pipeline", "enabled": True},
            {"key": "properties", "label": "Property inventory", "enabled": True},
            {"key": "site_visits", "label": "Site visit scheduling", "enabled": True},
            {"key": "ai_copilot", "label": "AI copilot & lead scoring", "enabled": True},
        ],
        "fields": [
            {"key": "budget", "label": "Budget", "enabled": True},
            {"key": "property_type", "label": "Property type", "enabled": True},
            {"key": "location", "label": "Preferred location", "enabled": True},
        ],
        "automations": [
            {"key": "site_visit_reminder", "label": "Site visit → day-before reminder", "enabled": True},
        ],
        "ai_agents": [
            {"key": "lead_scoring", "label": "AI Lead Scoring Agent", "enabled": True},
        ],
        "defaults": {
            "lead_source": "Website",
            "followup_days": 3,
            "tax_pct": 5,
            "currency": "INR",
            "business_hours": "10:00–19:00",
        },
    },
    "restaurant_crm": {
        "label": "Restaurant CRM",
        "description": "AI Restaurant Growth & Customer CRM",
        "category": "commerce",
        "pipeline_stages": [
            {"name": "Enquiry", "counts_as_won": False, "order": 1},
            {"name": "Reservation", "counts_as_won": False, "order": 2},
            {"name": "Visited", "counts_as_won": True, "order": 3},
            {"name": "Repeat", "counts_as_won": True, "order": 4},
            {"name": "Lost", "counts_as_won": False, "order": 5},
        ],
        "modules": [
            {"key": "appointments", "label": "Appointments & bookings", "enabled": True},
            {"key": "loyalty", "label": "Loyalty & rewards", "enabled": True},
            {"key": "reviews", "label": "Reviews & reputation", "enabled": True},
            {"key": "whatsapp", "label": "WhatsApp CRM", "enabled": True},
        ],
        "fields": [],
        "automations": [
            {"key": "reservation_reminder", "label": "Reservation → reminder", "enabled": True},
        ],
        "ai_agents": [],
        "defaults": {
            "lead_source": "Walk-in",
            "followup_days": 7,
            "tax_pct": 5,
            "currency": "INR",
            "business_hours": "11:00–23:00",
        },
    },
    "salon_crm": {
        "label": "Salon & Beauty CRM",
        "description": "AI Salon & Beauty Business CRM",
        "category": "commerce",
        "pipeline_stages": [
            {"name": "Enquiry", "counts_as_won": False, "order": 1},
            {"name": "Booking", "counts_as_won": False, "order": 2},
            {"name": "Visited", "counts_as_won": True, "order": 3},
            {"name": "Repeat", "counts_as_won": True, "order": 4},
        ],
        "modules": [
            {"key": "appointments", "label": "Appointments & bookings", "enabled": True},
            {"key": "loyalty", "label": "Loyalty & rewards", "enabled": True},
            {"key": "whatsapp", "label": "WhatsApp CRM", "enabled": True},
        ],
        "fields": [],
        "automations": [],
        "ai_agents": [],
        "defaults": {
            "lead_source": "Walk-in",
            "followup_days": 14,
            "tax_pct": 18,
            "currency": "INR",
            "business_hours": "10:00–20:00",
        },
    },
    "gym_crm": {
        "label": "Gym & Fitness CRM",
        "description": "AI Fitness Membership & Sales CRM",
        "category": "commerce",
        "pipeline_stages": [
            {"name": "Enquiry", "counts_as_won": False, "order": 1},
            {"name": "Trial", "counts_as_won": False, "order": 2},
            {"name": "Member", "counts_as_won": True, "order": 3},
            {"name": "Renewal", "counts_as_won": True, "order": 4},
        ],
        "modules": [
            {"key": "appointments", "label": "Appointments & bookings", "enabled": True},
            {"key": "retention", "label": "Retention", "enabled": True},
            {"key": "whatsapp", "label": "WhatsApp CRM", "enabled": True},
        ],
        "fields": [],
        "automations": [],
        "ai_agents": [],
        "defaults": {
            "lead_source": "Walk-in",
            "followup_days": 7,
            "tax_pct": 18,
            "currency": "INR",
            "business_hours": "05:00–22:00",
        },
    },
    "healthcare_crm": {
        "label": "Healthcare CRM",
        "description": "AI Patient Acquisition & Relationship CRM",
        "category": "healthcare",
        "pipeline_stages": [
            {"name": "Enquiry", "counts_as_won": False, "order": 1},
            {"name": "Appointment", "counts_as_won": False, "order": 2},
            {"name": "Consultation", "counts_as_won": False, "order": 3},
            {"name": "Treatment", "counts_as_won": True, "order": 4},
            {"name": "Follow-up", "counts_as_won": False, "order": 5},
        ],
        "modules": [
            {"key": "appointments", "label": "Appointments & bookings", "enabled": True},
            {"key": "customer_360", "label": "Patient 360", "enabled": True},
            {"key": "whatsapp", "label": "WhatsApp CRM", "enabled": True},
            {"key": "invoices", "label": "Invoices & cash flow", "enabled": True},
        ],
        "fields": [
            {"key": "age", "label": "Age", "enabled": True},
            {"key": "symptoms", "label": "Symptoms", "enabled": True},
        ],
        "automations": [
            {"key": "appointment_reminder", "label": "Appointment → reminder", "enabled": True},
        ],
        "ai_agents": [
            {"key": "support_agent", "label": "AI Support Agent", "enabled": True},
        ],
        "defaults": {
            "lead_source": "Website",
            "followup_days": 3,
            "tax_pct": 5,
            "currency": "INR",
            "business_hours": "09:00–21:00",
        },
    },
    "diagnostics_crm": {
        "label": "Diagnostics CRM",
        "description": "AI Diagnostic Customer & Referral CRM",
        "category": "healthcare",
        "pipeline_stages": [
            {"name": "Enquiry", "counts_as_won": False, "order": 1},
            {"name": "Booked", "counts_as_won": False, "order": 2},
            {"name": "Sample", "counts_as_won": False, "order": 3},
            {"name": "Report", "counts_as_won": True, "order": 4},
        ],
        "modules": [
            {"key": "appointments", "label": "Appointments & bookings", "enabled": True},
            {"key": "whatsapp", "label": "WhatsApp CRM", "enabled": True},
        ],
        "fields": [],
        "automations": [],
        "ai_agents": [],
        "defaults": {
            "lead_source": "Walk-in",
            "followup_days": 2,
            "tax_pct": 5,
            "currency": "INR",
            "business_hours": "07:00–20:00",
        },
    },
    "retail_crm": {
        "label": "Retail CRM",
        "description": "AI Retail Customer & Loyalty CRM",
        "category": "commerce",
        "pipeline_stages": [
            {"name": "Lead", "counts_as_won": False, "order": 1},
            {"name": "Visit", "counts_as_won": False, "order": 2},
            {"name": "Purchase", "counts_as_won": True, "order": 3},
            {"name": "Repeat", "counts_as_won": True, "order": 4},
        ],
        "modules": [
            {"key": "loyalty", "label": "Loyalty & rewards", "enabled": True},
            {"key": "reviews", "label": "Reviews & reputation", "enabled": True},
        ],
        "fields": [],
        "automations": [],
        "ai_agents": [],
        "defaults": {
            "lead_source": "Walk-in",
            "followup_days": 30,
            "tax_pct": 18,
            "currency": "INR",
            "business_hours": "10:00–22:00",
        },
    },
    "coaching_institute_crm": {
        "label": "Coaching Institute CRM",
        "description": "AI Admission, Batch & Student Success...",
        "category": "education",
        "pipeline_stages": [
            {"name": "Enquiry", "counts_as_won": False, "order": 1},
            {"name": "Demo", "counts_as_won": False, "order": 2},
            {"name": "Enrolled", "counts_as_won": True, "order": 3},
            {"name": "Ongoing", "counts_as_won": True, "order": 4},
            {"name": "Completed", "counts_as_won": False, "order": 5},
        ],
        "modules": [
            {"key": "appointments", "label": "Appointments & bookings", "enabled": True},
            {"key": "loyalty", "label": "Student loyalty", "enabled": True},
            {"key": "whatsapp", "label": "WhatsApp CRM", "enabled": True},
        ],
        "fields": [],
        "automations": [],
        "ai_agents": [],
        "defaults": {
            "lead_source": "Website",
            "followup_days": 2,
            "tax_pct": 5,
            "currency": "INR",
            "business_hours": "08:00–20:00",
        },
    },
    "college_crm": {
        "label": "College / University CRM",
        "description": "AI Admission & Student Lifecycle CRM...",
        "category": "education",
        "pipeline_stages": [
            {"name": "Enquiry", "counts_as_won": False, "order": 1},
            {"name": "Application", "counts_as_won": False, "order": 2},
            {"name": "Admitted", "counts_as_won": True, "order": 3},
            {"name": "Enrolled", "counts_as_won": True, "order": 4},
        ],
        "modules": [
            {"key": "appointments", "label": "Appointments & bookings", "enabled": True},
        ],
        "fields": [],
        "automations": [],
        "ai_agents": [],
        "defaults": {
            "lead_source": "Website",
            "followup_days": 5,
            "tax_pct": 0,
            "currency": "INR",
            "business_hours": "09:00–18:00",
        },
    },
    "education_consultant_crm": {
        "label": "Education Consultant CRM",
        "description": "AI Study Abroad & Admission Consultin...",
        "category": "education",
        "pipeline_stages": [
            {"name": "Enquiry", "counts_as_won": False, "order": 1},
            {"name": "Counselling", "counts_as_won": False, "order": 2},
            {"name": "Application", "counts_as_won": False, "order": 3},
            {"name": "Offer", "counts_as_won": False, "order": 4},
            {"name": "Enrolled", "counts_as_won": True, "order": 5},
        ],
        "modules": [
            {"key": "appointments", "label": "Appointments & bookings", "enabled": True},
            {"key": "whatsapp", "label": "WhatsApp CRM", "enabled": True},
        ],
        "fields": [],
        "automations": [],
        "ai_agents": [],
        "defaults": {
            "lead_source": "Website",
            "followup_days": 3,
            "tax_pct": 18,
            "currency": "INR",
            "business_hours": "10:00–19:00",
        },
    },
}


def list_templates() -> List[Dict[str, Any]]:
    return [
        {
            "key": k,
            "label": v["label"],
            "description": v["description"],
            "category": v.get("category"),
            "is_default": v.get("is_default", False),
            "status": "available",
        }
        for k, v in TEMPLATES.items()
    ]


def get_template(key: str) -> Dict[str, Any] | None:
    return TEMPLATES.get(key)