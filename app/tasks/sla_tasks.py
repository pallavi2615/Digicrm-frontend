# app/tasks/sla_tasks.py
from datetime import datetime
from app.db.database import SessionLocal
from app.models.ticket import Ticket
from app.services.notification_service import NotificationService
import logging

logger = logging.getLogger(__name__)

def check_sla_breaches_background():
    db = SessionLocal()
    try:
        now = datetime.utcnow()
        # Find tickets past due, not breached yet, and not closed
        overdue_tickets = db.query(Ticket).filter(
            Ticket.sla_due_at < now,
            Ticket.sla_breached == False,
            Ticket.status.notin_(["resolved", "closed"])
        ).all()

        for ticket in overdue_tickets:
            ticket.sla_breached = True
            
            # Notify assignee or creator
            target_user_id = ticket.assigned_to or ticket.created_by
            if target_user_id:
                NotificationService(db).notify_sla_breach(
                    user_id=target_user_id,
                    tenant_id=ticket.tenant_id,
                    ticket_id=ticket.id,
                    ticket_number=ticket.ticket_number,
                )
        db.commit()
        if overdue_tickets:
            logger.info(f"SLA Check: Flagged {len(overdue_tickets)} breached tickets.")
            
    except Exception as e:
        db.rollback()
        logger.error(f"SLA cron failed: {e}")
    finally:
        db.close()