"""
Blueprint enforcement — Zoho-style mandatory process.
Called from any router that writes to a Blueprint-controlled field.
"""
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.blueprint import Blueprint, BlueprintState, BlueprintTransition
from app.services.condition_engine import evaluate


def get_active_blueprint(db: Session, module: str, record, tenant_id=None):
    """Find the blueprint covering this module + record (respecting entry_criteria)."""
    bps = db.query(Blueprint).filter(
        Blueprint.module == module,
        Blueprint.is_active == True,          # noqa: E712
        Blueprint.is_sandbox == False,        # noqa: E712
    )
    if tenant_id:
        bps = bps.filter(Blueprint.tenant_id == tenant_id)

    for bp in bps.all():
        if not bp.entry_criteria or evaluate(record, _flatten(bp.entry_criteria), "and"):
            return bp
    return None


def _flatten(criteria: dict) -> list:
    """Convert {"amount": {">": 100000}} → [{"field":"amount","op":">","value":100000}]"""
    out = []
    for field, ops in criteria.items():
        if isinstance(ops, dict):
            for op, val in ops.items():
                out.append({"field": field, "op": op, "value": val})
        else:
            out.append({"field": field, "op": "==", "value": ops})
    return out


def validate_transition(
    db: Session,
    record,
    target_state: str,
    user,
    module: str = None,
) -> BlueprintTransition:
    """
    Raise 403/422 if the transition is illegal.
    Return the transition so the caller can execute after-actions.
    """
    module = module or record.__tablename__.rstrip("s").title()
    bp = get_active_blueprint(db, module, record, getattr(user, "tenant_id", None))
    if not bp:
        return None    # no blueprint → free movement

    current = getattr(record, bp.field_name, None)
    if current == target_state:
        return None    # no-op

    transition = db.query(BlueprintTransition).filter_by(
        blueprint_id=bp.id,
        from_state=current,
        to_state=target_state,
        is_active=True,
    ).first()

    if not transition:
        raise HTTPException(
            403,
            f"Blueprint violation: cannot move from '{current}' to '{target_state}'. "
            f"Allowed: {_allowed_states(db, bp.id, current)}",
        )

    # Before: role check
    if transition.allowed_roles and user.role not in transition.allowed_roles:
        raise HTTPException(
            403,
            f"Role '{user.role}' cannot execute transition '{transition.label}'",
        )

    # During: required fields
    for field in (transition.required_fields or []):
        if not getattr(record, field, None):
            raise HTTPException(
                422,
                f"Field '{field}' is required before transition '{transition.label}'",
            )

    return transition


def _allowed_states(db: Session, blueprint_id: int, from_state: str):
    rows = db.query(BlueprintTransition.to_state).filter_by(
        blueprint_id=blueprint_id, from_state=from_state, is_active=True,
    ).all()
    return [r[0] for r in rows]


def get_available_transitions(db: Session, record, user, module: str = None):
    """Frontend uses this to render action buttons instead of a status dropdown."""
    module = module or record.__tablename__.rstrip("s").title()
    bp = get_active_blueprint(db, module, record, getattr(user, "tenant_id", None))
    if not bp:
        return []

    current = getattr(record, bp.field_name, None)
    rows = db.query(BlueprintTransition).filter_by(
        blueprint_id=bp.id, from_state=current, is_active=True,
    ).all()

    out = []
    for t in rows:
        if t.allowed_roles and user.role not in t.allowed_roles:
            continue
        missing = [f for f in (t.required_fields or []) if not getattr(record, f, None)]
        out.append({
            "id": t.id,
            "label": t.label,
            "to_state": t.to_state,
            "enabled": len(missing) == 0,
            "missing_fields": missing,
        })
    return out