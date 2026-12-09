from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List

from app.db.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.schemas.education import (
    EducationSetupRequest,
    EducationPlanOut,
    ApplyEducationRequest,
    ApplyEducationResponse,
    EducationSetupListOut,
)
from app.services import education_service

from app.services.industry_module_service import require_workspace_module

router = APIRouter(prefix="/education", tags=["Education AI Setup"], dependencies=[Depends(require_workspace_module("education_workspace"))])


# ============================================================
# POST /education/setup  → generate plan
# ============================================================
@router.post("/setup", response_model=EducationPlanOut)
def create_education_setup(
    payload: EducationSetupRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return education_service.create_setup(db, current_user, payload)


# ============================================================
# POST /education/apply  → create branches/courses/batches
# ============================================================
@router.post("/apply", response_model=ApplyEducationResponse)
def apply_education_plan(
    payload: ApplyEducationRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return education_service.apply_plan(db, current_user, payload)
    except ValueError as e:
        raise HTTPException(400, str(e))


# ============================================================
# GET /education/setups
# ============================================================
@router.get("/setups", response_model=List[EducationSetupListOut])
def list_education_setups(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    limit: int = Query(50, ge=1, le=200),
):
    return education_service.list_setups(db, current_user, limit=limit)


# ============================================================
# GET /education/setups/{setup_id}
# ============================================================
@router.get("/setups/{setup_id}", response_model=EducationPlanOut)
def get_education_setup(
    setup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    setup = education_service.get_setup(db, current_user, setup_id)
    if not setup:
        raise HTTPException(404, "Setup not found")
    plan = setup.plan or {}
    plan["setupId"] = setup.id
    return plan


# ============================================================
# DELETE /education/setups/{setup_id}
# ============================================================
@router.delete("/setups/{setup_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_education_setup(
    setup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    ok = education_service.delete_setup(db, current_user, setup_id)
    if not ok:
        raise HTTPException(404, "Setup not found")
    return None