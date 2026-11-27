"""
Bureau (CIBIL) pull shared by:
  • POST /fintech/credit-checks        (manual "Pull report" button)
  • KYC auto-verification              (after the PAN is verified, if enabled in settings)

Real bureau calls cost money, so the tenant wallet is charged first and refunded if the
bureau call fails. The mock provider (dev) is free.
"""

import logging
from typing import Optional

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.core.constants import SUPER_ADMIN_ROLE
from app.models.fintech import CreditCheck, LoanApplication
from app.models.user import User
from app.services import wallet_service
from app.services.digiverify_service import CHECK_COSTS
from app.services.fintech_workflow import BureauError, get_bureau_provider, score_band, utc_now
from app.services.ocr_parser import friendly_provider_error

logger = logging.getLogger(__name__)


def pull_credit_check(
    db: Session,
    user: User,
    *,
    bureau: str,
    loan: Optional[LoanApplication],
    lead_id: Optional[int],
    pan: str,
    name: Optional[str],
    dob,
    phone: Optional[str],
) -> CreditCheck:
    provider = get_bureau_provider()
    cost = CHECK_COSTS.get("credit_bureau", 0)
    charged = False

    if provider.name != "mock" and cost and float(cost) > 0:
        # raises HTTPException(400) when the wallet balance is too low
        wallet_service.spend(
            db, user=user, amount=float(cost), reference_type="credit_bureau",
            reference_id=loan.id if loan else None, notes=f"{bureau} bureau pull",
        )
        charged = True

    try:
        res = provider.fetch(bureau=bureau, pan=pan, name=name, dob=dob, phone=phone)
    except NotImplementedError as e:
        _refund(db, user, charged, cost, loan, str(e))
        raise HTTPException(501, str(e))
    except BureauError as e:
        _refund(db, user, charged, cost, loan, str(e))
        raise HTTPException(502, f"Bureau error: {friendly_provider_error(str(e))}")
    except Exception as e:                       # unexpected – never keep the money
        _refund(db, user, charged, cost, loan, str(e))
        logger.exception("Bureau pull crashed: %s", e)
        raise HTTPException(502, f"Bureau error: {e}")

    band, risk = score_band(res["cibil_score"])
    check = CreditCheck(
        tenant_id=user.tenant_id, lead_id=lead_id, loan_id=loan.id if loan else None,
        bureau_name=bureau, report_type="Individual",
        cibil_score=res["cibil_score"], score_band=band, risk_category=risk,
        enquiries_last_6m=res.get("enquiries_last_6m"), active_loans=res.get("active_loans"),
        overdue_amount=res.get("overdue_amount"), report_url=res.get("report_url"),
        provider_reference=res.get("reference"),
        consent_given=True, consent_at=utc_now(), fetched_by=user.id, fetched_at=utc_now(),
    )
    check.holder_name = res.get("holder_name")        # transient (not a DB column) – used by KYC auto-verify
    db.add(check)
    if loan:
        loan.cibil_score = check.cibil_score        # keep applicant file in sync
    return check


def _refund(db, user, charged, cost, loan, reason):
    if not charged or user.role == SUPER_ADMIN_ROLE:
        return
    try:
        wallet_service.refund(
            db, user=user, amount=float(cost), reference_type="credit_bureau",
            reference_id=loan.id if loan else None, notes=f"Refund: {reason[:80]}",
        )
    except Exception as e:                       # pragma: no cover
        logger.exception("Bureau refund failed: %s", e)
