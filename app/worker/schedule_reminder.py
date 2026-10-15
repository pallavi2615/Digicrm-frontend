# """
# Runs every minute — sends due reminders for scheduled activities.
# Register this in your Celery beat / APScheduler.
# """
# from datetime import datetime, timezone, timedelta
# from sqlalchemy.orm import Session
# import logging

# from app.db.database import SessionLocal
# from app.models.lead_schedule import LeadSchedule, ScheduleStatus
# from app.services.notification_service import NotificationService

# logger = logging.getLogger(__name__)


# def send_due_reminders():
#     db: Session = SessionLocal()
#     try:
#         now = datetime.now(timezone.utc)
#         candidates = (
#             db.query(LeadSchedule)
#             .filter(
#                 LeadSchedule.status == ScheduleStatus.PENDING,
#                 LeadSchedule.reminder_sent.is_(False),
#                 LeadSchedule.scheduled_at > now,
#                 LeadSchedule.scheduled_at <= now + timedelta(minutes=60),
#             )
#             .all()
#         )
#         for s in candidates:
#             remind_at = s.scheduled_at - timedelta(
#                 minutes=s.reminder_minutes_before or 15
#             )
#             if remind_at <= now:
#                 try:
#                     NotificationService(db).notify_schedule_reminder(
#                         user_id=s.user_id,
#                         tenant_id=s.tenant_id,
#                         schedule_id=s.id,
#                         lead_id=s.lead_id,
#                         title=s.title,
#                         scheduled_at=s.scheduled_at,
#                         activity_type=s.activity_type,
#                     )
#                     s.reminder_sent = True
#                 except Exception as e:
#                     logger.exception("Reminder failed for schedule %s: %s", s.id, e)
#         db.commit()
#     finally:
#         db.close()





"""
Background worker — sends due reminders for scheduled activities.
Runs as a daemon thread started from main.py startup event.
"""
import threading
import logging
from datetime import datetime, timezone, timedelta
from sqlalchemy.orm import Session

from app.db.database import SessionLocal
from app.models.lead_schedule import LeadSchedule, ScheduleStatus
from app.services.notification_service import NotificationService

logger = logging.getLogger(__name__)

_stop_event = threading.Event()
_thread = None
POLL_INTERVAL_SECONDS = 60


# ════════════════════════════════════════════════════════════
# CORE TICK — sends reminders that are due
# ════════════════════════════════════════════════════════════
def send_due_reminders():
    db: Session = SessionLocal()
    try:
        now = datetime.now(timezone.utc)
        candidates = (
            db.query(LeadSchedule)
            .filter(
                LeadSchedule.status == ScheduleStatus.PENDING,
                LeadSchedule.reminder_sent.is_(False),
                LeadSchedule.scheduled_at > now,
                LeadSchedule.scheduled_at <= now + timedelta(minutes=60),
            )
            .all()
        )
        for s in candidates:
            remind_at = s.scheduled_at - timedelta(
                minutes=s.reminder_minutes_before or 15
            )
            if remind_at <= now:
                try:
                    NotificationService(db).notify_schedule_reminder(
                        user_id=s.user_id,
                        tenant_id=s.tenant_id,
                        schedule_id=s.id,
                        lead_id=s.lead_id,
                        title=s.title,
                        scheduled_at=s.scheduled_at,
                        activity_type=s.activity_type,
                    )
                    s.reminder_sent = True
                except Exception as e:
                    logger.exception("Reminder failed for schedule %s: %s", s.id, e)
        db.commit()
    except Exception:
        logger.exception("send_due_reminders tick failed")
    finally:
        db.close()


# ════════════════════════════════════════════════════════════
# THREAD LOOP
# ════════════════════════════════════════════════════════════
def _run_loop():
    logger.info("🕒 Schedule reminder worker started")
    while not _stop_event.is_set():
        try:
            send_due_reminders()
        except Exception:
            logger.exception("Schedule reminder loop error")
        _stop_event.wait(POLL_INTERVAL_SECONDS)
    logger.info("🛑 Schedule reminder worker stopped")


def start_schedule_reminder_worker():
    """Called from main.py startup event."""
    global _thread
    if _thread and _thread.is_alive():
        return
    _stop_event.clear()
    _thread = threading.Thread(
        target=_run_loop, daemon=True, name="schedule-reminder"
    )
    _thread.start()


def stop_schedule_reminder_worker():
    """Called from main.py shutdown event."""
    _stop_event.set()
    if _thread:
        _thread.join(timeout=5)