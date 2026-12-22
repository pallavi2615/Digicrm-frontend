"""Register this router under settings.API_V1_PREFIX in app/main.py."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.constants import ADMIN_ROLE
from app.core.deps import get_current_user
from app.db.database import get_db
from app.models.user import User
from app.services.custom_form_fields import (
    SETTINGS_KEY, CustomFormConfiguration, check_form_key,
    get_form_tenant, read_configuration,
)

router = APIRouter(prefix="/custom-forms", tags=["Custom Forms"])


def tenant_id_for(user: User) -> int:
    # get_current_user already validates X-Tenant-ID and applies selected tenant scope.
    if not user.tenant_id:
        raise HTTPException(400, "Select a tenant workspace first")
    return user.tenant_id


@router.get("/{form_key}")
def get_configuration(form_key: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    check_form_key(form_key)
    tenant = get_form_tenant(db, tenant_id_for(user))
    from app.services.dynamic_entities import registered, check_access
    if registered(db, form_key):
        check_access(db, user, form_key, tenant)
    config = read_configuration(tenant, form_key, db)
    return {**config.model_dump(), "can_configure": user.role == ADMIN_ROLE}


@router.put("/{form_key}")
def save_configuration(form_key: str, payload: CustomFormConfiguration,
                       user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Strictly tenant admin; super_admin is NOT included.
    if user.role != ADMIN_ROLE:
        raise HTTPException(403, "Only tenant admins can configure forms")
    check_form_key(form_key)
    tenant = get_form_tenant(db, tenant_id_for(user), lock=True)
    from app.services.form_scope import require_enabled
    require_enabled(db, tenant, form_key)
    from app.services.dynamic_entities import registered, check_access, publish
    if registered(db, form_key):
        check_access(db, user, form_key, tenant)
        config = publish(db, tenant, form_key, payload.model_dump(), user.id)
        db.commit()
        return {**config, "can_configure": True}
    current = read_configuration(tenant, form_key, db)
    if current.version != payload.version:
        raise HTTPException(409, "Configuration changed; close and reopen the form before saving")
    old_types = {f.key: f.type for f in current.fields}
    for field in payload.fields:
        if field.key in old_types and field.type != old_types[field.key]:
            raise HTTPException(422, "To change an existing field type, remove it and add a new field")
    settings = dict(tenant.settings or {})
    forms = dict(settings.get(SETTINGS_KEY) or {})
    if form_key not in forms and len(forms) >= 200:
        raise HTTPException(422, "Maximum 200 configured forms per tenant")
    next_config = CustomFormConfiguration(version=current.version + 1, fields=payload.fields)
    forms[form_key] = next_config.model_dump()
    settings[SETTINGS_KEY] = forms
    tenant.settings = settings  # new dict: SQLAlchemy tracks JSON assignment
    db.commit()
    return {**next_config.model_dump(), "can_configure": True}
