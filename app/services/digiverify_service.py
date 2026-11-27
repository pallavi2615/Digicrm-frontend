"""
DigiVerify service — REAL providers via BharatEVerify.
"""

import re
import logging
from decimal import Decimal
from typing import Dict, Any, Optional
from datetime import datetime
from sqlalchemy.orm import Session
from app.core.constants import (
    SUPER_ADMIN_ROLE,
)

from app.models.user import User
from app.models.digiverify import VerificationCheck
from app.services import wallet_service
from app.services.bharat_verify_client import bharat_verify_client
from app.services.ocr_parser import parse_ocr

logger = logging.getLogger(__name__)


# ─── Tumhara selling price (₹) ─────────────────────────────
CHECK_COSTS = {
    "pan":            Decimal("10.00"),
    "aadhaar":        Decimal("15.00"),
    "gstin":          Decimal("8.00"),
    "bank":           Decimal("5.00"),
    "credit_bureau":  Decimal("25.00"),
    "ocr":            Decimal("3.00"),
}


def _mask_pan(pan: str) -> str:
    return f"{pan[:5]}****{pan[-1]}" if len(pan) >= 10 else pan


def _mask_aadhaar(aadhaar: str) -> str:
    digits = re.sub(r"\D", "", aadhaar)
    return f"XXXX-XXXX-{digits[-4:]}" if len(digits) >= 4 else aadhaar


def _mask_account(acc: str) -> str:
    return f"XXXX{acc[-4:]}" if len(acc) >= 4 else acc


# ════════════════════════════════════════════════════════════
# REAL PROVIDERS
# ════════════════════════════════════════════════════════════

def _verify_pan(pan: str, name: Optional[str]) -> Dict[str, Any]:
    """Call BharatEVerify PAN API and normalize the response."""
    try:
        raw = bharat_verify_client.verify_pan(pan, name)

        #  Safe check
        if not raw or not isinstance(raw, dict):
            logger.error("PAN API returned empty response: %r", raw)
            return {
                "status": "failed",
                "data": {"valid": False, "reason": "Empty response from BharatEVerify"},
            }

        is_success = raw.get("status") is True

        if not is_success:
            return {
                "status": "failed",
                "data": {
                    "valid": False,
                    "reason": raw.get("message", "PAN verification failed"),
                    "status_code": raw.get("status_code"),
                },
            }

        # Extract data
        d = raw.get("data", {})

        return {
            "status": "success",
            "data": {
                "valid": True,
                "pan": d.get("pan"),
                "holder_name": d.get("fullname"),
                "first_name": d.get("first_name"),
                "middle_name": d.get("middle_name"),
                "last_name": d.get("last_name"),
                "pan_type": d.get("pan_type"),
                "gender": d.get("gender"),
                "dob": d.get("dob"),
                "aadhaar_linked": d.get("aadhaar_linked", False),
                "aadhaar_number": d.get("aadhaar_number"),
                "mobile": d.get("mobile"),
                "email": d.get("email"),
                "address": d.get("address", {}),
                "message": raw.get("message"),
                "status_code": raw.get("status_code"),
            },
        }
    except Exception as e:
        logger.exception("PAN verify error: %s", e)
        return {"status": "error", "data": {"message": str(e)}}


def _verify_aadhaar(aadhaar: str) -> Dict[str, Any]:
    """Call BharatEVerify Aadhaar API and normalize response."""
    try:
        import re
        digits = re.sub(r"\D", "", aadhaar)
        
        raw = bharat_verify_client.verify_aadhaar(digits)

        # ⭐ CRITICAL FIX: Check if raw is None or not a dict
        if not raw or not isinstance(raw, dict):
            logger.error("Aadhaar API returned empty/invalid response: %r", raw)
            return {
                "status": "failed",
                "data": {
                    "valid": False,
                    "reason": "Empty or invalid response from BharatEVerify",
                },
            }

        # Now safe to call .get()
        is_success = raw.get("status") is True

        if not is_success:
            return {
                "status": "failed",
                "data": {
                    "valid": False,
                    "reason": raw.get("message") or "Aadhaar verification failed",
                    "status_code": raw.get("status_code"),
                },
            }

        # SUCCESS — extract data safely
        d = raw.get("data") or {}
        if not isinstance(d, dict):
            d = {}

        return {
            "status": "success",
            "data": {
                "valid": True,
                "aadhaar_number": d.get("aadhaar_number") or f"XXXX-XXXX-{digits[-4:]}",
                "last_four": digits[-4:],
                "verhoeff_ok": True,
                "message": raw.get("message"),
                "status_code": raw.get("status_code"),
                "raw_response": d,
            },
        }
    except Exception as e:
        logger.exception("Aadhaar verify error: %s", e)
        return {"status": "error", "data": {"message": str(e)}}


def _verify_gstin(gstin: str) -> Dict[str, Any]:
    """Call BharatEVerify GSTIN API and normalize response."""
    try:
        raw = bharat_verify_client.verify_gstin(gstin)

        # Safe check
        if not raw or not isinstance(raw, dict):
            return {
                "status": "failed",
                "data": {"valid": False, "reason": "Empty response"},
            }

        is_success = raw.get("status") is True

        if not is_success:
            return {
                "status": "failed",
                "data": {
                    "valid": False,
                    "reason": raw.get("message") or "GSTIN verification failed",
                    "status_code": raw.get("status_code"),
                },
            }

        # Safe data extraction
        d = raw.get("data") or {}
        if not isinstance(d, dict):
            d = {}

        return {
            "status": "success",
            "data": {
                "valid": True,
                "gstin": d.get("gstin") or gstin,
                "legal_name": d.get("legal_name"),
                "trade_name": d.get("trade_name"),
                "status": d.get("status"),
                "registration_date": d.get("registration_date"),
                "addresses": d.get("addresses") or [],
                "filings": d.get("filings") or [],
                "message": raw.get("message"),
                "status_code": raw.get("status_code"),
                "raw_response": d,
            },
        }
    except Exception as e:
        logger.exception("GSTIN verify error: %s", e)
        return {"status": "error", "data": {"message": str(e)}}


def _verify_bank(account: str, ifsc: str) -> Dict[str, Any]:
    try:
        raw = bharat_verify_client.verify_bank(account, ifsc)
        #  Safe check
        if not raw or not isinstance(raw, dict):
            return {
                "status": "failed",
                "data": {"valid": False, "reason": "Empty response from BharatEVerify"},
            }

        is_success = raw.get("status") is True

        if not is_success:
            return {"status": "failed", "data": {"valid": False, "reason": raw.get("message", "Bank failed")}}

        data = raw.get("data") or {}
        if not isinstance(data, dict):
            data = {}
        return {
            "status": "success",
            "data": {
                "valid": True,
                "account_exists": data.get("account_exists", True),
                "beneficiary_name": data.get("beneficiary_name") or data.get("name"),
                "bank_name": data.get("bank_name"),
                "branch": data.get("branch"),
            },
        }
    except Exception as e:
        logger.exception("Bank verify error: %s", e)
        return {"status": "error", "data": {"message": str(e)}}


def _verify_credit_bureau(pan: str, name: str, mobile: str) -> Dict[str, Any]:
    """Call BharatEVerify Credit Bureau API and normalize response."""
    try:
        raw = bharat_verify_client.verify_credit_bureau(pan, name, mobile)

        # Safe check
        if not raw or not isinstance(raw, dict):
            return {
                "status": "failed",
                "data": {"valid": False, "reason": "Empty response"},
            }

        # BharatEVerify status is boolean True
        is_success = raw.get("status") is True

        if not is_success:
            return {
                "status": "failed",
                "data": {
                    "valid": False,
                    "reason": raw.get("message") or "Credit bureau failed",
                    "status_code": raw.get("status_code"),
                },
            }

        # SUCCESS — extract data safely
        d = raw.get("data") or {}
        if not isinstance(d, dict):
            d = {}

        # Safe score conversion (string → int)
        raw_score = d.get("credit_score") or d.get("score")
        try:
            score = int(raw_score) if raw_score is not None else None
        except (ValueError, TypeError):
            score = None

        # Score band (safe comparison)
        if score is None:
            score_band = "Unknown"
        elif score >= 750:
            score_band = "Excellent"
        elif score >= 700:
            score_band = "Good"
        elif score >= 650:
            score_band = "Fair"
        else:
            score_band = "Poor"

        return {
            "status": "success",
            "data": {
                "valid": True,
                "credit_score": score,          # int (not string)
                "score_band": score_band,       # string
                "pan": _mask_pan(pan),
                "name": name,
                "mobile_masked": f"XXXXXX{mobile[-4:]}",
                "report_date": datetime.utcnow().isoformat(),
                "message": raw.get("message"),
                "status_code": raw.get("status_code"),
                "raw_response": d,
            },
        }
    except Exception as e:
        logger.exception("Credit bureau error: %s", e)
        return {"status": "error", "data": {"message": str(e)}}


# our doc_type  ->  DigiVerification OCR doc_type
OCR_DOC_TYPES = {
    "pan": "PAN",
    "aadhaar": "AADHAAR",
    "voter_id": "VOTER",
    "driving_license": "DL",
    "passport": "PASSPORT",
}


def _verify_ocr(doc_type: str, front: str, back: Optional[str] = None) -> Dict[str, Any]:
    """Call the OCR API and return normalised fields. Full numbers are returned in
    data["_parsed"] for the caller only — run_check() strips them before saving to DB."""
    try:
        provider_type = OCR_DOC_TYPES.get(doc_type)
        if not provider_type:
            return {"status": "failed", "data": {"valid": False, "reason": f"OCR not supported for {doc_type}"}}

        raw = bharat_verify_client.ocr(provider_type, front, back)

        if not raw or not isinstance(raw, dict):
            return {"status": "failed", "data": {"valid": False, "reason": "Empty response from OCR API"}}

        if raw.get("status") is not True:
            return {
                "status": "failed",
                "data": {
                    "valid": False,
                    "reason": raw.get("message") or "OCR failed",
                    "status_code": raw.get("status_code"),
                },
            }

        d = raw.get("data")
        parsed = parse_ocr(doc_type, d if d is not None else raw)
        logger.info("OCR ok doc_type=%s response_keys=%s", doc_type, parsed.get("keys"))

        return {
            "status": "success",
            "data": {
                "valid": True,
                "response_keys": parsed.get("keys"),
                "message": raw.get("message"),
                "status_code": raw.get("status_code"),
                "_parsed": parsed,
            },
        }
    except Exception as e:
        logger.exception("OCR error: %s", e)
        return {"status": "error", "data": {"message": str(e)}}


def _storable(data: Dict[str, Any]) -> Dict[str, Any]:
    """Strip in-memory-only keys (anything starting with '_') before saving to DB."""
    return {k: v for k, v in (data or {}).items() if not str(k).startswith("_")}


def _call_provider(check_type: str, payload: dict) -> Dict[str, Any]:
    if check_type == "ocr":
        return _verify_ocr(payload["doc_type"], payload["front"], payload.get("back"))
    if check_type == "pan":
        return _verify_pan(payload["pan"], payload.get("name"))
    if check_type == "aadhaar":
        return _verify_aadhaar(payload["aadhaar"])
    if check_type == "gstin":
        return _verify_gstin(payload["gstin"])
    if check_type == "bank":
        return _verify_bank(payload["account_number"], payload["ifsc"])
    if check_type == "credit_bureau":
        return _verify_credit_bureau(payload["pan"], payload["name"], payload["mobile"])
    return {"status": "error", "data": {"message": f"Unknown check type: {check_type}"}}


# ════════════════════════════════════════════════════════════
# PUBLIC API
# ════════════════════════════════════════════════════════════

def run_check(
    db: Session,
    user: User,
    check_type: str,
    payload: dict,
    input_masked: str,
    reference_type: Optional[str] = None,
    reference_id: Optional[int] = None,
) -> VerificationCheck:
    cost = CHECK_COSTS.get(check_type, Decimal("0"))

    check = VerificationCheck(
        tenant_id=user.tenant_id,
        user_id=user.id,
        check_type=check_type,
        reference_type=reference_type,
        reference_id=reference_id,
        input_masked=input_masked,
        status="pending",
        cost=cost,
        provider="bharat_verify",
    )
    db.add(check)
    db.flush()

    # Deduct internal wallet
    if cost > 0:
        try:
            txn = wallet_service.spend(
                db, user=user, amount=float(cost),
                reference_type=check_type, reference_id=check.id,
                notes=f"{check_type} verification",
            )
            check.wallet_txn_id = txn.id
        except Exception as e:
            check.status = "error"
            check.error_message = f"Wallet deduction failed: {str(e)}"
            check.completed_at = datetime.utcnow()
            db.flush()
            raise

    # Call provider
    try:
        result = _call_provider(check_type, payload)
        status = result.get("status", "error")
        # in-memory only (NOT a DB column): full provider data incl. unmasked numbers
        check.live_data = result.get("data", {})

        # ⭐ On failure OR error → REFUND
        if status in ("error", "failed"):
            check.status = "failed"
            check.error_message = (
                result.get("data", {}).get("message")
                or result.get("data", {}).get("reason")
                or "Verification failed"
            )
            check.result = _storable(result.get("data", {}))
            check.completed_at = datetime.utcnow()

            # ⭐ REFUND — provider fail pe paisa wapas
            if cost > 0 and user.role != SUPER_ADMIN_ROLE:
                try:
                    wallet_service.refund(
                        db, user=user, amount=float(cost),
                        reference_type=check_type, reference_id=check.id,
                        notes=f"Refund: {check.error_message[:80]}",
                    )
                    logger.info(
                        "✅ Refunded Rs.%.2f to %s — %s",
                        float(cost), user.email, check.error_message[:60],
                    )
                except Exception as refund_err:
                    logger.exception("Refund failed: %s", refund_err)
        else:
            check.status = "success"
            check.result = _storable(result.get("data", {}))
            check.completed_at = datetime.utcnow()

    except Exception as e:
        check.status = "error"
        check.error_message = str(e)
        check.completed_at = datetime.utcnow()

        # ⭐ Exception pe bhi refund
        if cost > 0 and user.role != SUPER_ADMIN_ROLE:
            try:
                wallet_service.refund(
                    db, user=user, amount=float(cost),
                    reference_type=check_type, reference_id=check.id,
                    notes=f"Refund: {str(e)[:80]}",
                )
            except Exception as refund_err:
                logger.exception("Refund failed: %s", refund_err)

        logger.exception("Provider call failed: %s", e)

    db.flush()
    return check