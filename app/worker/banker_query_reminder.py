import logging
from datetime import timedelta
from app.db.database import SessionLocal
from app.models.bank_login import BankLogin, BankLoginQuery
from app.models.fintech import LoanApplication
from app.services.banker_query_service import now, notify, event

log = logging.getLogger(__name__)


def remind_banker_queries():
    try:
        with SessionLocal() as db:
            stamp = now()
            rows = db.query(BankLoginQuery, BankLogin, LoanApplication).join(BankLogin, BankLogin.id == BankLoginQuery.bank_login_id).join(LoanApplication, LoanApplication.id == BankLogin.loan_id).filter(
                BankLoginQuery.status.in_(["pending", "reopened"]), BankLoginQuery.next_reminder_at <= stamp,
                BankLogin.tenant_id == LoanApplication.tenant_id).with_for_update(of=BankLoginQuery, skip_locked=True).limit(200).all()
            for q, bank, loan in rows:
                overdue = q.due_at <= stamp
                sent = notify(db, bank, loan, q, "Banker query overdue" if overdue else "Banker query due soon", f"Application {loan.application_number}: query #{q.id} remains unresolved.")
                if sent:
                    q.last_reminder_at = stamp
                    q.next_reminder_at = stamp+timedelta(days=1) if overdue else q.due_at
                    event(db, q, "reminder", "Overdue reminder" if overdue else "Upcoming deadline reminder")
                else:
                    q.next_reminder_at = stamp+timedelta(hours=1)
            db.commit()
    except Exception as exc:
        log.warning("Banker query reminder job failed (%s)", type(exc).__name__)
