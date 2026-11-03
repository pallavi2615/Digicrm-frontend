# Ye file Lovable ke "WorkspaceTemplates" ka backend version hai.

INDUSTRY_TEMPLATES = {
    "finance": {
        "name": "Finance / NBFC",
        "description": "Loans, KYC, Underwriting and Disbursement",
        "default_modules": ["core", "sales", "reports", "workflow"],
        "stages": ["Lead", "Application", "KYC", "Documents", "Verification", "Underwriting", "Sanction", "Disbursement", "Collection"],
        "fields": ["PAN Number", "Aadhar", "Loan Amount", "CIBIL Score"]
    },
    "it": {
        "name": "IT / Software",
        "description": "Projects, Tickets and Proposals",
        "default_modules": ["core", "sales", "reports", "support"],
        "stages": ["Lead", "Requirement", "Proposal", "Negotiation", "Won", "Project Kickoff"],
        "fields": ["Tech Stack", "Project Scope", "Budget"]
    },
    "realestate": {
        "name": "Real Estate",
        "description": "Site Visits, Bookings and Registrations",
        "default_modules": ["core", "sales", "reports", "documents"],
        "stages": ["Lead", "Site Visit", "Negotiation", "Booking", "Agreement", "Registration"],
        "fields": ["Property Type", "Location", "Square Feet"]
    },
    "general": {
        "name": "General CRM",
        "description": "Standard sales pipeline",
        "default_modules": ["core", "sales", "reports"],
        "stages": ["New", "Contacted", "Qualified", "Proposal", "Won", "Lost"],
        "fields": []
    }
}