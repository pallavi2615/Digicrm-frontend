"""
Shared condition evaluator.
Used by Workflow Rules, Blueprint entry criteria, and Approval entry criteria.
"""

OPERATORS = {
    "==":      lambda a, b: a == b,
    "!=":      lambda a, b: a != b,
    ">":       lambda a, b: a is not None and a > b,
    "<":       lambda a, b: a is not None and a < b,
    ">=":      lambda a, b: a is not None and a >= b,
    "<=":      lambda a, b: a is not None and a <= b,
    "in":      lambda a, b: a in b,
    "not_in":  lambda a, b: a not in b,
    "contains": lambda a, b: b in (a or ""),
    "starts_with": lambda a, b: (a or "").startswith(b),
    "is_null":     lambda a, b: a is None,
    "is_not_null": lambda a, b: a is not None,
}


def _resolve(record, field: str):
    """Resolve dotted field path: 'customer.branch_id' → record.customer.branch_id"""
    value = record
    for part in field.split("."):
        value = getattr(value, part, None)
        if value is None:
            break
    return value


def evaluate_single(record, cond: dict) -> bool:
    op = cond.get("op", "==")
    fn = OPERATORS.get(op)
    if not fn:
        return False
    left = _resolve(record, cond["field"])
    right = cond.get("value")
    try:
        return fn(left, right)
    except Exception:
        return False


def evaluate(record, conditions: list, logic: str = "and") -> bool:
    """Evaluate a list of conditions joined by AND/OR."""
    if not conditions:
        return True
    results = [evaluate_single(record, c) for c in conditions]
    return all(results) if logic == "and" else any(results)