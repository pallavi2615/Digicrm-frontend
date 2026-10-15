from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
import logging

os.makedirs("uploads/tasks", exist_ok=True)

from app.core.config import settings
from app.db.database import Base, engine, SessionLocal          # ⭐ SessionLocal add karo
from app.models import *
from app.routes import ( auth_routes,
                         superadmin_routes, 
                         lead_routes, 
                         webhook_routes,
                        proposal_routes,  
                        proposal_template_routes, 
                        dashboard_routes, 
                        webhook_setting_routes,
                        webhook_event_routes,
                        company_routes,         
                        contact_routes,
                        pipelines_routes,
                        followup_routes, 
                        calendar_routes,
                        meeting_routes,
                        automation_routes,
                        )
from app.api.v1.ai import router as ai_router
from app.routes import tenants_routes
from app.worker.followup_worker import start_worker, stop_worker
from app.routes import task_routes, ticket_routes
from app.worker.automation_worker import (
    start_automation_worker,
    stop_automation_worker,
)
from app.routes import audit_routes
from app.routes import report_routes
from app.routes import notification_routes
from app.routes import landing_routes
from app.routes import user_routes
from app.routes import tenant_billing_routes
from app.routes import industry_routes
from app.routes import it_project_routes, it_ticket_routes, it_dashboard_routes
from app.routes import it_pipeline_routes
from app.routes import role_change_routes
from app.routes import cashflow_routes
from app.routes import payment_routes 
from app.routes import portal_routes
from app.routes import lead_source_routes
from app.routes import pack_routes
from app.routes import proposal_event_routes
from app.routes import cms_routes
from app.models.cms import (CmsPage, CmsPost, CmsHomeSlide, CmsMenuItem, CmsCampaign, CmsSeoSettings) 
from app.routes import workspace_template_routes
from app.models.workspace_template import WorkspaceTemplateLibrary
from app.routes import payout_routes
from app.routes import brand_routes
from app.routes import education_routes
from app.routes import realestate_routes
from app.routes import re_buyer_routes
from app.routes import agency_routes
from app.routes import workspace_routes
from app.routes import wallet_routes
from app.models.wallet import Wallet, WalletTransaction
from app.models.digiverify import VerificationCheck
from app.models.system_setting import SystemSettings
from app.routes import wallet_routes, digiverify_routes
from app.worker.bharat_verify_monitor import (
    start_bharat_verify_monitor,
    stop_bharat_verify_monitor,
)
from app.routes import lead_schedule_routes
from app.worker.schedule_reminder import (
    start_schedule_reminder_worker,
    stop_schedule_reminder_worker,
)


logger = logging.getLogger(__name__)

app = FastAPI(
    title=settings.APP_NAME,
    version="0.1.0",
    debug=settings.DEBUG,
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

Base.metadata.create_all(bind=engine)

# Routes
app.include_router(auth_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(superadmin_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(lead_routes.router, prefix="/api/v1") 
app.include_router(proposal_routes.router, prefix=settings.API_V1_PREFIX)  
app.include_router(proposal_template_routes.router, prefix=settings.API_V1_PREFIX) 
app.include_router(ai_router, prefix="/api/v1")
app.include_router(dashboard_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(tenants_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(webhook_setting_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(webhook_event_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(company_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(contact_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(pipelines_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(followup_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(task_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(calendar_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(meeting_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(ticket_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(automation_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(audit_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(report_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(notification_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(landing_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(user_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(tenant_billing_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(industry_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(it_project_routes.router, prefix=settings.API_V1_PREFIX,)
app.include_router(it_ticket_routes.router, prefix=settings.API_V1_PREFIX,)
app.include_router(it_dashboard_routes.router, prefix=settings.API_V1_PREFIX,)
app.include_router(it_pipeline_routes.router, prefix=settings.API_V1_PREFIX,)
app.include_router(role_change_routes.router, prefix=settings.API_V1_PREFIX,)
app.include_router(cashflow_routes.router, prefix=settings.API_V1_PREFIX,)
app.include_router(payment_routes.router, prefix=settings.API_V1_PREFIX,) 
app.include_router(portal_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(lead_source_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(pack_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(proposal_event_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(cms_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(workspace_template_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(payout_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(brand_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(education_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(realestate_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(re_buyer_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(agency_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(workspace_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(wallet_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(wallet_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(digiverify_routes.router, prefix=settings.API_V1_PREFIX)
app.include_router(lead_schedule_routes.router, prefix=settings.API_V1_PREFIX)

# Public webhook (no /api/v1 prefix)
app.include_router(webhook_routes.router)                    


@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "app": settings.APP_NAME, "env": settings.APP_ENV}


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy"}


# ═══════════════════════════════════════════════════════
# STARTUP — seed defaults (idempotent)
# ═══════════════════════════════════════════════════════
@app.on_event("startup")
def startup_event():
    # 1. Start workers
    start_worker()
    start_automation_worker()
    start_bharat_verify_monitor()
    start_schedule_reminder_worker() 

    # 2. Seed default CMS rows
    seed_defaults()


@app.on_event("shutdown")
def shutdown_event():
    stop_worker()
    stop_automation_worker()
    stop_bharat_verify_monitor()
    stop_schedule_reminder_worker()


def seed_defaults():
    """
    Ensure default rows exist on startup.
    Idempotent — safe to run multiple times.
    """
    db = SessionLocal()
    try:
        # ── SEO settings (single-row table) ──
        existing = db.query(CmsSeoSettings).filter(CmsSeoSettings.id == "global").first()
        if not existing:
            db.add(CmsSeoSettings(
                id="global",
                site_name="DigiCRM AI",
                default_title="DigiCRM AI — The AI-native CRM",
                default_description="Multi-tenant AI-powered sales CRM.",
                robots_default="index,follow",
            ))
            db.commit()
            logger.info("✅ Seeded default CMS SEO settings")
        else:
            logger.info("ℹ️ CMS SEO settings already exist — skipping seed")
    except Exception as e:
        logger.exception("❌ Seed failed: %s", e)
        db.rollback()
    finally:
        db.close()