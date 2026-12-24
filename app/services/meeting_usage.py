"""One sanitized record per outbound provider request."""
import logging
from datetime import datetime, timezone
from time import monotonic

import httpx
from sqlalchemy import BigInteger, Column, DateTime, Integer, String, func

from app.db.database import Base


class MeetingUsage(Base):
    __tablename__ = "meeting_api_usage_logs"
    id = Column(BigInteger, primary_key=True)
    tenant_id = Column(Integer, nullable=False)
    user_id = Column(Integer, nullable=False)
    provider = Column(String(12), nullable=False)
    operation = Column(String(16), nullable=False)
    outcome = Column(String(16), nullable=False)
    http_status = Column(Integer)
    latency_ms = Column(Integer, nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())


def provider_post(db, key, operation, url, expected, **kwargs):
    # The caller has only read the saved connection at this point. Keep the
    # refresh lock until its replacement has been saved by the caller.
    started = monotonic()
    row = MeetingUsage(tenant_id=key["tenant"], user_id=key["uid"],
                       provider=key["provider"], operation=operation,
                       created_at=datetime.now(timezone.utc), outcome="failed")
    try:
        response = httpx.post(url, **kwargs)
        row.http_status = response.status_code
        if response.status_code == 429:
            row.outcome = "rate_limited"
        elif 200 <= response.status_code < 300:
            payload = response.json()
            value = payload.get(expected) if isinstance(payload, dict) else None
            if not isinstance(value, str) or not value or (
                operation == "create" and not value.startswith("https://")
            ):
                raise ValueError("Invalid provider response")
            row.outcome = "success"
        return response
    except httpx.TimeoutException:
        row.outcome = "timeout"
        raise
    except httpx.RequestError:
        row.outcome = "network_error"
        raise
    finally:
        row.latency_ms = round((monotonic() - started) * 1000)
        try:
            # A successful refresh is committed with the rotated token.
            with db.begin_nested():
                db.add(row)
                db.flush()
            if operation != "refresh" or row.outcome != "success":
                db.commit()
        except Exception as exc:
            if not db.is_active:
                db.rollback()
            logging.getLogger(__name__).warning("Usage write failed (%s)", type(exc).__name__)
