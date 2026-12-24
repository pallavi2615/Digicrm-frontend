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
from app.models.notification import Notification
from sqlalchemy import func, text

logger = logging.getLogger(__name__)

_stop_event = threading.Event()
_thread = None
POLL_INTERVAL_SECONDS = 10


# ════════════════════════════════════════════════════════════
# CORE TICK — sends reminders that are due
# ════════════════════════════════════════════════════════════
def send_due_reminders():
    db: Session = SessionLocal()
    try:
        now = datetime.now(timezone.utc)
        minute = text("interval '1 minute'")
        candidates = (
            db.query(LeadSchedule)
            .filter(
                LeadSchedule.status == ScheduleStatus.PENDING,
                LeadSchedule.reminder_sent.is_(False),
                LeadSchedule.scheduled_at > now - timedelta(minutes=5),
                LeadSchedule.scheduled_at - func.coalesce(
                    LeadSchedule.reminder_minutes_before, 15
                ) * minute <= now,
            )
            .order_by(LeadSchedule.scheduled_at)
            .limit(200)
            .with_for_update(skip_locked=True)
            .all()
        )
        for s in candidates:
            # Save the inbox notification and sent flag in the same transaction.
            label = s.activity_label or s.activity_type.replace("_", " ").title()
            db.add(Notification(
                user_id=s.user_id, tenant_id=s.tenant_id,
                title=f"Reminder: {label}", type="schedule_reminder",
                message=f"{s.title} · {s.scheduled_at.astimezone(timezone.utc):%d %b %Y %H:%M} UTC",
                entity_id=s.id, entity_type="lead_schedule",
                action_url=f"/leads?lead_id={s.lead_id}&schedule={s.id}",
            ))
            s.reminder_sent = True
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