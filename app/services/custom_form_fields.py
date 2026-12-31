"""Tenant-specific dynamic form definitions and value validation.
Add to app/services/custom_form_fields.py. Does not commit transactions.
"""
import math
import re
from datetime import date
from typing import Any, Literal

from fastapi import HTTPException
from pydantic import BaseModel, Field, field_validator, model_validator
from sqlalchemy.orm import Session

from app.models.tenant import Tenant

SETTINGS_KEY = "custom_form_definitions_v1"
VALUES_KEY = "configured_forms"
FORM_KEY_RE = re.compile(r"[a-z][a-z0-9_]{0,79}")
FIELD_KEY_RE = re.compile(r"cf_[a-f0-9]{32}")
FieldType = Literal["text", "email", "phone", "number", "date", "textarea", "select", "radio", "checkbox"]


class CustomFieldDefinition(BaseModel):
    key: str
    label: str = Field(min_length=1, max_length=120)
    type: FieldType = "text"
    required: bool = False
    options: list[str] = Field(default_factory=list, max_length=50)

    @field_validator("key")
    @classmethod
    def validate_key(cls, value: str) -> str:
        if not FIELD_KEY_RE.fullmatch(value):
            raise ValueError("Invalid custom field ID")
        return value

    @field_validator("label")
    @classmethod
    def clean_label(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Label is required")
        return value

    @model_validator(mode="after")
    def validate_options(self):
        if self.type in ("select", "radio"):
            self.options = [option.strip() for option in self.options]
            if not self.options or any(not o or len(o) > 120 for o in self.options):
                raise ValueError("Choice fields need non-empty options (max 120 characters each)")
            if self.type == "select" and len({dropdown_answer(o) for o in self.options}) != len(self.options):
                raise ValueError("Two dropdown paths produce the same answer. Rename one option.")
            if len(set(self.options)) != len(self.options):
                raise ValueError("Options must be unique")
        else:
            self.options = []
        return self


class StandardFieldDefinition(BaseModel):
    key: str = Field(min_length=1, max_length=80)
    label: str = Field(min_length=1, max_length=120)
    type: FieldType
    required: bool = False
    visible: bool = True
    options: list[str] = Field(default_factory=list)


class CustomFormConfiguration(BaseModel):
    version: int = Field(ge=0)
    standard_fields: list[StandardFieldDefinition] | None = None
    fields: list[CustomFieldDefinition] = Field(default_factory=list, max_length=50)

    @model_validator(mode="after")
    def unique_fields(self):
        if len({f.key for f in self.fields}) != len(self.fields):
            raise ValueError("Duplicate field IDs")
        if len({f.label.casefold() for f in self.fields}) != len(self.fields):
            raise ValueError("Duplicate field labels")
        return self


def check_form_key(form_key: str) -> None:
    if not FORM_KEY_RE.fullmatch(form_key):
        raise HTTPException(422, "Invalid form key")


def get_form_tenant(db: Session, tenant_id: int, *, lock: bool = False) -> Tenant:
    query = db.query(Tenant).filter(Tenant.id == tenant_id)
    if lock:
        query = query.with_for_update()
    tenant = query.populate_existing().first()
    if tenant is None:
        raise HTTPException(404, "Tenant not found")
    return tenant


def read_configuration(tenant: Tenant, form_key: str, db: Session | None = None) -> CustomFormConfiguration:
    check_form_key(form_key)
    if db is not None:
        from app.services.dynamic_entities import registered, resolved
        if registered(db, form_key):
            return CustomFormConfiguration.model_validate(resolved(db, tenant, form_key))
    settings = tenant.settings or {}
    return CustomFormConfiguration.model_validate(
        (settings.get(SETTINGS_KEY) or {}).get(form_key, {"version": 0, "fields": []})
    )


def dropdown_answer(option: str) -> str:
    if " › " not in option:
        return option
    return ", ".join(reversed(option.split(" › ")))


def validate_answers(db: Session, tenant_id: int, form_key: str, answers: dict[str, Any]) -> dict[str, Any]:
    """Validate a submitted form against current definitions, not client-supplied definitions."""
    config = read_configuration(get_form_tenant(db, tenant_id), form_key, db)
    definitions = {f.key: f for f in config.fields}
    if not isinstance(answers, dict) or set(answers) - set(definitions):
        raise HTTPException(422, "Unknown custom fields; reopen the form to refresh its configuration")
    result = {}
    for key, field in definitions.items():
        value = answers.get(key)
        if value is None or (isinstance(value, str) and not value.strip()):
            if field.required:
                raise HTTPException(422, f"{field.label} is required")
            result[key] = None
            continue
        if field.type == "checkbox":
            valid = isinstance(value, bool) and (not field.required or value)
        elif field.type == "number":
            valid = type(value) in (int, float) and abs(value) <= 1e15 and math.isfinite(value)
        else:
            valid = isinstance(value, str) and len(value) <= (5000 if field.type == "textarea" else 500)
            if valid:
                value = value.strip()
                if field.type == "select":
                    choices = {option: dropdown_answer(option) for option in field.options}
                    valid = value in choices or value in choices.values()
                    value = choices.get(value, value)
                elif field.type == "radio":
                    valid = value in field.options
                elif field.type == "email":
                    valid = bool(re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", value))
                elif field.type == "date":
                    try:
                        valid = bool(re.fullmatch(r"\d{4}-\d{2}-\d{2}", value)) and date.fromisoformat(value) is not None
                    except ValueError:
                        valid = False
        if not valid:
            raise HTTPException(422, f"Invalid value for {field.label}")
        result[key] = value
    return result


def parse_multipart_answers(value: str | None) -> dict | None:
    if value is None:
        return None
    import json
    if len(value) > 300_000:
        raise HTTPException(422, "Custom fields payload too large")
    try:
        parsed = json.loads(value)
    except ValueError:
        raise HTTPException(422, "Invalid configured_fields JSON")
    if not isinstance(parsed, dict):
        raise HTTPException(422, "configured_fields must be an object")
    return parsed


def create_custom_fields(db: Session, tenant_id: int, form_key: str,
                         answers: dict | None, existing: dict | None = None) -> dict:
    """Use in existing create route before add/flush. Never trust a submitted reserved namespace.
    None means a legacy/non-form caller; preserve existing automated workflows.
    Integrated forms always send an object (even if empty).
    """
    result = dict(existing or {})
    result.pop(VALUES_KEY, None)
    if answers is not None:
        validated = validate_answers(db, tenant_id, form_key, answers)
        if validated:
            result[VALUES_KEY] = {form_key: validated}
    return result


def apply_custom_fields_update(db: Session, record: Any, form_key: str, update_data: dict, *, tenant_id: int | None = None) -> None:
    """Call after existing permission checks and model_dump, before setattr/flush.
    Preserve configured values even when old UI operations replace custom_fields.
    Removed definitions retain their historic data. Ordinary keys keep old update behavior.
    """
    answers = update_data.pop("configured_fields", None)
    if answers is None and "custom_fields" not in update_data:
        return
    old = dict(record.custom_fields or {})
    stored_forms = dict(old.get(VALUES_KEY) or {})
    if "custom_fields" in update_data:
        submitted = update_data["custom_fields"]
        result = dict(submitted or {})
    else:
        result = dict(old)
    result.pop(VALUES_KEY, None)
    if answers is not None:
        validated = validate_answers(db, tenant_id if tenant_id is not None else record.tenant_id, form_key, answers)
        previous = dict(stored_forms.get(form_key) or {})
        previous.update(validated)
        if previous:
            stored_forms[form_key] = previous
    if stored_forms:
        result[VALUES_KEY] = stored_forms
    update_data["custom_fields"] = result
