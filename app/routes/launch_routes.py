from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List

from app.db.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.models.tenant import Tenant
from app.models.launch_config import LaunchConfiguration
from app.core.industry_templates import INDUSTRY_TEMPLATES

router = APIRouter(prefix="/launch", tags=["Launch CRM"])

class LaunchPayload(BaseModel):
    request_id: str
    workspace_name: str
    industry_key: str
    modules: List[str]
    stages: List[str]

@router.get("/templates")
def get_templates():
    """Frontend ko saare available templates bhejo."""
    return INDUSTRY_TEMPLATES

@router.post("/launch")
def launch_workspace(
    payload: LaunchPayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # 1. Check if this user already has a tenant
    if current_user.tenant_id:
        raise HTTPException(400, "User already has a workspace")

    # 2. Create Tenant
    new_tenant = Tenant(
        name=payload.workspace_name,
        owner_id=current_user.id,
        industry=payload.industry_key,
        is_onboarded=True,
        plan="lite"
    )
    db.add(new_tenant)
    db.flush() # To get tenant.id

    # 3. Create Launch Configuration
    config_record = LaunchConfiguration(
        tenant_id=new_tenant.id,
        industry_key=payload.industry_key,
        template_name=INDUSTRY_TEMPLATES.get(payload.industry_key, {}).get("name", "Custom"),
        configuration={
            "modules": payload.modules,
            "stages": payload.stages,
            "industry_key": payload.industry_key
        },
        enabled_modules=payload.modules
    )
    db.add(config_record)

    # 4. Update User
    current_user.tenant_id = new_tenant.id
    db.commit()

    return {"tenant_id": new_tenant.id, "message": "Workspace created successfully"}