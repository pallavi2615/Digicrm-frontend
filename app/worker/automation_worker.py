from apscheduler.schedulers.background import BackgroundScheduler
from app.db.database import SessionLocal
from app.services.automation_service import AutomationEngine
import logging

logger = logging.getLogger(__name__)
scheduler = BackgroundScheduler()


def run_time_rules():
    """Run all time-based automation rules."""
    db = SessionLocal()
    try:
        engine = AutomationEngine(db)
        engine.run_time_rules()
        logger.info("Time-based automations completed")
    except Exception as e:
        logger.error(f"Automation worker error: {e}")
    finally:
        db.close()


def start_automation_worker():
    from app.services.lead_mail import poll
    scheduler.add_job(poll, "interval", minutes=5, id="lead_report_mail",
                      max_instances=1, coalesce=True, replace_existing=True)
    scheduler.add_job(
        run_time_rules,
        "interval",
        hours=6,
        id="automation_time_rules",
        replace_existing=True,
    )
    from app.services.bin_expiry import purge_expired
    scheduler.add_job(purge_expired, "interval", minutes=5, id="bin_expiry",
                      replace_existing=True, max_instances=1, coalesce=True)
    scheduler.start()
    logger.info("Automation worker started")


def stop_automation_worker():
    scheduler.shutdown()