# app/core/seeder.py
from sqlalchemy.orm import Session
from app.db.database import SessionLocal
from app.models.master import IndustryTemplate, IndustryTemplateModule, IndustryTemplateStage

# Ye data ek baar DB me jayega, phir kabhi hardcode nahi hoga
DEFAULT_INDUSTRIES = [
    {
        "key": "financial_services",
        "label": "Finance & NBFC CRM",
        "modules": ["crm_core", "sales_pipeline", "reports_analytics", "industry_workspace", "documents_approvals", "finance_billing", "loan_applications", "lender_master", "kyc_documents"],
        "stages": ["Lead", "Application", "KYC", "Documents", "Verification", "Underwriting", "Sanction", "Disbursement", "Collection"]
    },
    {
        "key": "real_estate",
        "label": "Real Estate CRM",
        "modules": ["crm_core", "sales_pipeline", "reports_analytics", "industry_workspace", "documents_approvals"],
        "stages": ["Lead", "Site Visit", "Negotiation", "Booking", "Loan Approval", "Registration"]
    },
    {
        "key": "healthcare",
        "label": "Healthcare / Clinic",
        "modules": ["crm_core", "sales_pipeline", "reports_analytics", "industry_workspace", "customer_support"],
        "stages": ["Inquiry", "Appointment", "Consultation", "Treatment", "Billing", "Follow-up"]
    }
]

def seed_industries():
    print("⏳ Checking and seeding industries...")
    db: Session = SessionLocal()
    try:
        for ind_data in DEFAULT_INDUSTRIES:
            # 1. Check if industry exists
            existing = db.query(IndustryTemplate).filter(IndustryTemplate.key == ind_data["key"]).first()
            
            if not existing:
                print(f"➕ Inserting new industry: {ind_data['label']}")
                
                # 2. Create Industry
                new_ind = IndustryTemplate(key=ind_data["key"], label=ind_data["label"], is_active=True)
                db.add(new_ind)
                db.flush() # ID generate karne ke liye

                # 3. Insert Modules for this industry
                for mod_key in ind_data["modules"]:
                    db.add(IndustryTemplateModule(template_id=new_ind.id, module_key=mod_key, is_default=True))

                # 4. Insert Pipeline Stages for this industry
                for idx, stage_name in enumerate(ind_data["stages"]):
                    db.add(IndustryTemplateStage(template_id=new_ind.id, name=stage_name, sort_order=idx + 1))
                
        db.commit()
        print("✅ Industry seeding completed successfully.")
    except Exception as e:
        print(f"❌ Seeder Error: {e}")
        db.rollback()
    finally:
        db.close()