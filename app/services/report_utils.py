"""
Shared utilities for Module 15 reports.
"""
from datetime import datetime, timedelta
from dateutil.relativedelta import relativedelta


def delta_pct(current: float, previous: float) -> float:
    """Percent change current vs previous. Handles zero-division."""
    if previous in (None, 0):
        return 100.0 if current else 0.0
    return round((current - previous) / previous * 100, 2)


def month_buckets(months: int):
    """Return list of first-of-month datetimes for the last N months (oldest → newest)."""
    now = datetime.utcnow().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    return [now - relativedelta(months=i) for i in range(months - 1, -1, -1)]


def p90(values):
    """90th percentile of a numeric list (returns 0.0 for empty)."""
    if not values:
        return 0.0
    values = sorted(values)
    idx = min(int(len(values) * 0.9), len(values) - 1)
    return float(values[idx])


def percent(part, whole) -> float:
    """Safe percentage (0 if whole is 0/None)."""
    if not whole:
        return 0.0
    return round(part / whole * 100, 2)


def date_window(date_from, date_to, default_days=30):
    """Fill missing dates with sensible defaults."""
    if date_from and date_to:
        return date_from, date_to
    end = datetime.utcnow()
    return end - timedelta(days=default_days), end