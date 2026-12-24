from app.services.custom_form_fields import create_custom_fields, apply_custom_fields_update
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from sqlalchemy.orm import Session
from typing import Optional, List
from datetime import datetime, timezone
import os
import uuid
import shutil
from pathlib import Path

from app.db.database import get_db
from app.core.deps import get_current_user
from app.core.permissions import require_feature_permission
from app.core.constants import EXECUTIVE_ROLE
from app.core.scoping import ensure_can_view_lead
from app.models.user import User
from app.models.lead import Lead
from app.models.lead_schedule import LeadSchedule, ScheduleStatus
from app.schemas.lead_schedule import (
    LeadScheduleCreate,
    LeadScheduleUpdate,
    LeadScheduleResponse,
)
from app.services.notification_service import NotificationService

router = APIRouter(prefix="/lead-schedules", tags=["Lead Schedules"])

UPLOAD_DIR = Path("uploads/lead_schedules")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


# ════════════════════════════════════════════════════════════
# HELPERS
# ════════════════════════════════════════════════════════════
def _enrich(schedule: LeadSchedule, db: Session) -> LeadScheduleResponse:
    resp = LeadScheduleResponse.model_validate(schedule)
    resp.display_type = schedule.display_type

    lead = db.query(Lead).filter(Lead.id == schedule.lead_id).first()
    if lead:
        resp.lead_name = lead.name or lead.email or f"Lead #{lead.id}"
        resp.lead_company = lead.company_name

    user = db.query(User).filter(User.id == schedule.user_id).first()
    if user:
        resp.user_name = user.full_name or user.email

    return resp


# ════════════════════════════════════════════════════════════
# LIST
# ════════════════════════════════════════════════════════════
@router.get("", response_model=List[LeadScheduleResponse])
def list_schedules(
    mine: bool = False,
    lead_id: Optional[int] = None,
    from_date: Optional[datetime] = Query(None, alias="from"),
    to_date: Optional[datetime] = Query(None, alias="to"),
    status: Optional[str] = None,
    user: User = Depends(require_feature_permission("leads", "view")),
    db: Session = Depends(get_db),
):
    q = db.query(LeadSchedule).filter(LeadSchedule.tenant_id == user.tenant_id)

    if mine or user.role == EXECUTIVE_ROLE:
        q = q.filter(LeadSchedule.user_id == user.id)

    if lead_id:
        q = q.filter(LeadSchedule.lead_id == lead_id)
    if from_date:
        q = q.filter(LeadSchedule.scheduled_at >= from_date)
    if to_date:
        q = q.filter(LeadSchedule.scheduled_at <= to_date)
    if status:
        q = q.filter(LeadSchedule.status == status)

    schedules = q.order_by(LeadSchedule.scheduled_at.asc()).all()
    return [_enrich(s, db) for s in schedules]


# ════════════════════════════════════════════════════════════
# CREATE
# ════════════════════════════════════════════════════════════
@router.post("", response_model=LeadScheduleResponse, status_code=201)
def create_schedule(
    payload: LeadScheduleCreate,
    user: User = Depends(require_feature_permission("leads", "edit")),
    db: Session = Depends(get_db),
):
    lead = db.query(Lead).filter(Lead.id == payload.lead_id).first()
    if not lead:
        raise HTTPException(404, "Lead not found")
    ensure_can_view_lead(user, lead, db)

    schedule = LeadSchedule(
        custom_fields=create_custom_fields(db, user.tenant_id, "lead_schedules", payload.configured_fields),
        tenant_id=user.tenant_id,
        lead_id=payload.lead_id,
        user_id=user.id,
        activity_type=payload.activity_type,
        activity_label=payload.activity_label,
        title=payload.title,
        notes=payload.notes,
        attachment_url=payload.attachment_url,
        attachment_name=payload.attachment_name,
        scheduled_at=payload.scheduled_at,
        duration_minutes=payload.duration_minutes,
        reminder_minutes_before=payload.reminder_minutes_before,
        priority=payload.priority,
        status=ScheduleStatus.PENDING,
    )
    db.add(schedule)
    db.commit()
    db.refresh(schedule)

    try:
        NotificationService(db).notify_schedule_created(
            user_id=user.id,
            tenant_id=user.tenant_id,
            schedule_id=schedule.id,
            title=schedule.title,
            scheduled_at=schedule.scheduled_at,
            activity_type=schedule.activity_type,
        )
    except Exception:
        pass

    return _enrich(schedule, db)


# ════════════════════════════════════════════════════════════
# UPDATE
# ════════════════════════════════════════════════════════════
@router.put("/{schedule_id}", response_model=LeadScheduleResponse)
def update_schedule(
    schedule_id: int,
    payload: LeadScheduleUpdate,
    user: User = Depends(require_feature_permission("leads", "edit")),
    db: Session = Depends(get_db),
):
    schedule = db.query(LeadSchedule).filter(LeadSchedule.id == schedule_id).first()
    if not schedule:
        raise HTTPException(404, "Schedule not found")
    if schedule.tenant_id != user.tenant_id:
        raise HTTPException(403, "Not allowed")
    if user.role == EXECUTIVE_ROLE and schedule.user_id != user.id:
        raise HTTPException(403, "Not allowed")

    update_data = payload.model_dump(exclude_unset=True)
    apply_custom_fields_update(db, schedule, "lead_schedules", update_data)
    for k, v in update_data.items():
        setattr(schedule, k, v)

    if "scheduled_at" in update_data or "reminder_minutes_before" in update_data:
        schedule.reminder_sent = False

    db.commit()
    db.refresh(schedule)
    return _enrich(schedule, db)


# ════════════════════════════════════════════════════════════
# COMPLETE
# ════════════════════════════════════════════════════════════
@router.post("/{schedule_id}/complete", response_model=LeadScheduleResponse)
def complete_schedule(
    schedule_id: int,
    user: User = Depends(require_feature_permission("leads", "edit")),
    db: Session = Depends(get_db),
):
    schedule = db.query(LeadSchedule).filter(LeadSchedule.id == schedule_id).first()
    if not schedule:
        raise HTTPException(404, "Schedule not found")
    if user.role == EXECUTIVE_ROLE and schedule.user_id != user.id:
        raise HTTPException(403, "Not allowed")

    schedule.status = ScheduleStatus.COMPLETED
    schedule.completed_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(schedule)
    return _enrich(schedule, db)


# ════════════════════════════════════════════════════════════
# DELETE
# ════════════════════════════════════════════════════════════
@router.delete("/{schedule_id}", status_code=204)
def delete_schedule(
    schedule_id: int,
    user: User = Depends(require_feature_permission("leads", "edit")),
    db: Session = Depends(get_db),
):
    schedule = db.query(LeadSchedule).filter(LeadSchedule.id == schedule_id).first()
    if not schedule:
        raise HTTPException(404, "Schedule not found")
    if user.role == EXECUTIVE_ROLE and schedule.user_id != user.id:
        raise HTTPException(403, "Not allowed")
    db.delete(schedule)
    db.commit()
    return None


# ════════════════════════════════════════════════════════════
# UPLOAD ATTACHMENT
# ════════════════════════════════════════════════════════════
@router.post("/upload")
async def upload_attachment(
    file: UploadFile = File(...),
    user: User = Depends(require_feature_permission("leads", "edit")),
):
    contents = await file.read()
    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(400, "File too large (max 10 MB)")
    await file.seek(0)

    ext = os.path.splitext(file.filename or "")[1].lower()
    allowed = {
        ".pdf", ".doc", ".docx", ".ppt", ".pptx", ".xls", ".xlsx",
        ".png", ".jpg", ".jpeg", ".txt", ".csv", ".zip",
    }
    if ext not in allowed:
        raise HTTPException(400, f"File type {ext} not allowed")

    fname = f"{user.tenant_id}_{uuid.uuid4().hex}{ext}"
    dest = UPLOAD_DIR / fname
    with dest.open("wb") as f:
        shutil.copyfileobj(file.file, f)

    return {
        "url": f"/uploads/lead_schedules/{fname}",
        "name": file.filename,
    }