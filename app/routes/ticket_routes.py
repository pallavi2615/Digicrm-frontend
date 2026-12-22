from app.services.custom_form_fields import create_custom_fields, apply_custom_fields_update, parse_multipart_answers
# import os
# import uuid
# import logging                                                     # ⭐
# from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, Request
# from sqlalchemy.orm import Session
# from sqlalchemy import desc, or_, func
# from typing import Optional, List
# from datetime import datetime, timedelta

# from app.db.database import get_db
# from app.core.deps import get_current_user
# from app.core.permissions import require_feature_permission
# from app.core.constants import SUPER_ADMIN_ROLE as SA_CONST
# from app.services.audit_service import AuditService
# from app.services.notification_service import NotificationService   # ⭐
# from app.models.user import User
# from app.models.ticket import Ticket, TicketMessage, TicketAttachment
# from app.schemas.ticket import (
#     TicketCreate, TicketUpdate, TicketStatusUpdate,
#     TicketResponse, TicketDetailResponse, TicketStats,
#     TicketMessageCreate, TicketMessageResponse,
#     TicketAttachmentResponse,
# )

# logger = logging.getLogger(__name__)                                # ⭐

# router = APIRouter(prefix="/tickets", tags=["Tickets"])

# SUPER_ADMIN_ROLE = "super_admin"

# UPLOAD_DIR = "uploads/tickets"
# os.makedirs(UPLOAD_DIR, exist_ok=True)

# ALLOWED_TYPES = [
#     "image/jpeg", "image/png", "image/gif", "image/webp",
#     "application/pdf",
#     "application/msword",
#     "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
#     "application/vnd.ms-excel",
#     "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
#     "text/plain", "text/csv",
# ]
# MAX_FILE_SIZE = 10 * 1024 * 1024

# SLA_HOURS = {
#     "urgent": 4,
#     "high": 8,
#     "medium": 24,
#     "low": 72,
# }


# # ============================================================
# # HELPERS
# # ============================================================

# def _apply_tenant_filter(query, user: User):
#     if user.role != SA_CONST:
#         query = query.filter(Ticket.tenant_id == user.tenant_id)
#     return query


# def _get_ticket_or_404(db: Session, ticket_id: int, user: User) -> Ticket:
#     ticket = _apply_tenant_filter(db.query(Ticket), user).filter(Ticket.id == ticket_id).first()
#     if not ticket:
#         raise HTTPException(404, "Ticket not found")
#     return ticket


# def _generate_ticket_number(db: Session, tenant_id: int) -> str:
#     count = db.query(func.count(Ticket.id)).filter(Ticket.tenant_id == tenant_id).scalar() or 0
#     return f"TKT-{count + 1:04d}"


# def _calculate_sla(priority: str) -> datetime:
#     hours = SLA_HOURS.get(priority.lower(), 24)
#     return datetime.utcnow() + timedelta(hours=hours)


# # ⭐ NEW — SLA breach checker
# def _check_and_flag_sla_breach(db: Session, ticket: Ticket) -> None:
#     """
#     If SLA due time has passed and ticket isn't already flagged/resolved,
#     mark breached and notify the assignee (or created_by).
#     """
#     if not ticket.sla_due_at:
#         return
#     if ticket.sla_breached:
#         return
#     if ticket.status in ("resolved", "closed"):
#         return

#     now = datetime.utcnow()
#     due = ticket.sla_due_at
#     # Normalize naive vs tz-aware
#     if due.tzinfo is not None:
#         due = due.replace(tzinfo=None)

#     if now <= due:
#         return  # not breached yet

#     ticket.sla_breached = True

#     target_user_id = ticket.assigned_to or ticket.created_by
#     if target_user_id:
#         try:
#             NotificationService(db).notify_sla_breach(
#                 user_id=target_user_id,
#                 tenant_id=ticket.tenant_id,
#                 ticket_id=ticket.id,
#                 ticket_number=ticket.ticket_number or f"Ticket #{ticket.id}",
#             )
#         except Exception as e:
#             logger.exception("Failed to notify SLA breach: %s", e)


# def _run_sla_check_on_list(db: Session, tickets: List[Ticket]) -> None:
#     """Run SLA check on a batch, commit once if anything changed."""
#     changed = False
#     for t in tickets:
#         before = t.sla_breached
#         _check_and_flag_sla_breach(db, t)
#         if t.sla_breached != before:
#             changed = True
#     if changed:
#         try:
#             db.commit()
#         except Exception as e:
#             logger.exception("SLA check commit failed: %s", e)
#             db.rollback()


# # ============================================================
# # LIST
# # ============================================================

# @router.get("", response_model=List[TicketResponse])
# def list_tickets(
#     status: Optional[str] = None,
#     industry_group: Optional[str] = None,
#     priority: Optional[str] = None,
#     urgency: Optional[str] = None,
#     assigned_to: Optional[int] = None,
#     sla_breached: Optional[bool] = None,
#     search: Optional[str] = None,
#     skip: int = Query(0, ge=0),
#     limit: int = Query(100, ge=1, le=500),
#     user: User = Depends(require_feature_permission("tasks", "view")),
#     db: Session = Depends(get_db),
# ):
#     query = _apply_tenant_filter(db.query(Ticket), user)

#     if status:
#         query = query.filter(Ticket.status == status)
#     if industry_group:
#         query = query.filter(Ticket.industry_group == industry_group)
#     if priority:
#         query = query.filter(Ticket.priority == priority)
#     if urgency:
#         query = query.filter(Ticket.urgency == urgency)
#     if assigned_to:
#         query = query.filter(Ticket.assigned_to == assigned_to)
#     if sla_breached is not None:
#         query = query.filter(Ticket.sla_breached == sla_breached)
#     if search:
#         pattern = f"%{search}%"
#         query = query.filter(
#             or_(
#                 Ticket.subject.ilike(pattern),
#                 Ticket.requester_email.ilike(pattern),
#                 Ticket.ticket_number.ilike(pattern),
#             )
#         )

#     tickets = (
#         query.order_by(desc(Ticket.created_at))
#         .offset(skip).limit(limit).all()
#     )

#     # ⭐ Check SLA on the batch
#     _run_sla_check_on_list(db, tickets)

#     return tickets


# # ============================================================
# # STATS
# # ============================================================

# @router.get("/stats", response_model=TicketStats)
# def ticket_stats(
#     user: User = Depends(require_feature_permission("tasks", "view")),
#     db: Session = Depends(get_db),
# ):
#     query = _apply_tenant_filter(db.query(Ticket), user)
#     return TicketStats(
#         all=query.count(),
#         open=query.filter(Ticket.status == "open").count(),
#         pending=query.filter(Ticket.status == "pending").count(),
#         resolved=query.filter(Ticket.status == "resolved").count(),
#         closed=query.filter(Ticket.status == "closed").count(),
#         sla_breached=query.filter(Ticket.sla_breached == True).count(),
#     )


# # ============================================================
# # GET SINGLE
# # ============================================================

# @router.get("/{ticket_id}", response_model=TicketDetailResponse)
# def get_ticket(
#     ticket_id: int,
#     user: User = Depends(require_feature_permission("tasks", "view")),
#     db: Session = Depends(get_db),
# ):
#     ticket = _get_ticket_or_404(db, ticket_id, user)

#     # ⭐ Check SLA on this specific ticket
#     before = ticket.sla_breached
#     _check_and_flag_sla_breach(db, ticket)
#     if ticket.sla_breached != before:
#         db.commit()
#         db.refresh(ticket)

#     messages = (
#         db.query(TicketMessage)
#         .filter(TicketMessage.ticket_id == ticket.id)
#         .order_by(TicketMessage.created_at)
#         .all()
#     )

#     attachments = (
#         db.query(TicketAttachment)
#         .filter(TicketAttachment.ticket_id == ticket.id)
#         .all()
#     )

#     data = TicketDetailResponse.model_validate(ticket).model_dump()
#     data["messages"] = [TicketMessageResponse.model_validate(m) for m in messages]
#     data["attachments"] = [TicketAttachmentResponse.model_validate(a) for a in attachments]
#     return data


# # ============================================================
# # CREATE
# # ============================================================

# @router.post("", response_model=TicketResponse, status_code=201)
# def create_ticket(
#     payload: TicketCreate,
#     request: Request,
#     user: User = Depends(require_feature_permission("tasks", "create")),
#     db: Session = Depends(get_db),
# ):
#     if not user.tenant_id:
#         raise HTTPException(400, "User has no tenant")

#     ticket = Ticket(
#         tenant_id=user.tenant_id,
#         subject=payload.subject,
#         description=payload.description,
#         ticket_number=_generate_ticket_number(db, user.tenant_id),
#         requester_name=payload.requester_name,
#         requester_email=payload.requester_email,
#         requester_phone=payload.requester_phone,
#         requester_id=payload.requester_id,
#         status="open",
#         priority=payload.priority or "medium",
#         urgency=payload.urgency or "medium",
#         category=payload.category,
#         assigned_to=payload.assigned_to,
#         created_by=user.id,
#         sla_due_at=_calculate_sla(payload.priority or "medium"),
#         tags=payload.tags or [],
#         custom_fields=payload.custom_fields or {},
#     )
#     db.add(ticket)
#     db.flush()

#     AuditService(db).log_created_obj(
#         entity_obj=ticket,
#         tenant_id=user.tenant_id,
#         user=user,
#         request=request,
#     )

#     db.commit()
#     db.refresh(ticket)
#     return ticket


# # ============================================================
# # UPDATE
# # ============================================================

# @router.put("/{ticket_id}", response_model=TicketResponse)
# def update_ticket(
#     ticket_id: int,
#     payload: TicketUpdate,
#     request: Request,
#     user: User = Depends(require_feature_permission("tasks", "edit")),
#     db: Session = Depends(get_db),
# ):
#     ticket = _get_ticket_or_404(db, ticket_id, user)

#     before = {c.name: getattr(ticket, c.name) for c in ticket.__table__.columns}

#     update_data = payload.model_dump(exclude_unset=True)

#     if update_data.get("status") == "resolved" and ticket.status != "resolved":
#         ticket.resolved_at = datetime.utcnow()
#     if update_data.get("status") == "closed" and ticket.status != "closed":
#         ticket.closed_at = datetime.utcnow()

#     for key, value in update_data.items():
#         setattr(ticket, key, value)
#     db.flush()

#     after = {c.name: getattr(ticket, c.name) for c in ticket.__table__.columns}

#     svc = AuditService(db)
#     changes = svc.diff(before, after, ignore_fields=["updated_at"])
#     if changes:
#         svc.log_updated_obj(
#             entity_obj=ticket,
#             tenant_id=ticket.tenant_id,
#             user=user,
#             changes=changes,
#             request=request,
#         )

#     db.commit()
#     db.refresh(ticket)
#     return ticket


# # ============================================================
# # STATUS UPDATE
# # ============================================================

# @router.patch("/{ticket_id}/status", response_model=TicketResponse)
# def update_ticket_status(
#     ticket_id: int,
#     payload: TicketStatusUpdate,
#     request: Request,
#     user: User = Depends(require_feature_permission("tasks", "edit")),
#     db: Session = Depends(get_db),
# ):
#     ticket = _get_ticket_or_404(db, ticket_id, user)

#     old_status = ticket.status

#     if payload.status == "resolved" and ticket.status != "resolved":
#         ticket.resolved_at = datetime.utcnow()
#     if payload.status == "closed" and ticket.status != "closed":
#         ticket.closed_at = datetime.utcnow()

#     ticket.status = payload.status

#     if old_status != payload.status:
#         AuditService(db).log_updated_obj(
#             entity_obj=ticket,
#             tenant_id=ticket.tenant_id,
#             user=user,
#             changes={"status": {"before": old_status, "after": payload.status}},
#             request=request,
#         )

#     db.commit()
#     db.refresh(ticket)
#     return ticket


# # ============================================================
# # DELETE
# # ============================================================

# @router.delete("/{ticket_id}", status_code=204)
# def delete_ticket(
#     ticket_id: int,
#     request: Request,
#     user: User = Depends(require_feature_permission("tasks", "delete")),
#     db: Session = Depends(get_db),
# ):
#     ticket = _get_ticket_or_404(db, ticket_id, user)

#     AuditService(db).log_deleted_obj(
#         entity_obj=ticket,
#         tenant_id=ticket.tenant_id,
#         user=user,
#         request=request,
#     )

#     db.delete(ticket)
#     db.commit()
#     return None


# # ============================================================
# # ADD MESSAGE
# # ============================================================

# @router.post("/{ticket_id}/messages", response_model=TicketMessageResponse, status_code=201)
# def add_message(
#     ticket_id: int,
#     payload: TicketMessageCreate,
#     user: User = Depends(require_feature_permission("tasks", "edit")),
#     db: Session = Depends(get_db),
# ):
#     ticket = _get_ticket_or_404(db, ticket_id, user)

#     message = TicketMessage(
#         ticket_id=ticket.id,
#         sender_id=user.id,
#         sender_type="agent",
#         sender_name=user.full_name,
#         sender_email=user.email,
#         message=payload.message,
#         is_internal=payload.is_internal or False,
#     )
#     db.add(message)

#     if not ticket.first_response_at:
#         ticket.first_response_at = datetime.utcnow()

#     db.commit()
#     db.refresh(message)
#     return message


# # ============================================================
# # UPLOAD ATTACHMENT
# # ============================================================

# @router.post("/{ticket_id}/attachments", response_model=TicketAttachmentResponse)
# async def upload_attachment(
#     ticket_id: int,
#     file: UploadFile = File(...),
#     user: User = Depends(require_feature_permission("tasks", "edit")),
#     db: Session = Depends(get_db),
# ):
#     ticket = _get_ticket_or_404(db, ticket_id, user)

#     if file.content_type not in ALLOWED_TYPES:
#         raise HTTPException(400, f"File type '{file.content_type}' not allowed")

#     content = await file.read()
#     if len(content) > MAX_FILE_SIZE:
#         raise HTTPException(400, "File size exceeds 10 MB")

#     ext = os.path.splitext(file.filename or "")[1]
#     unique_name = f"{uuid.uuid4().hex}{ext}"
#     file_path = os.path.join(UPLOAD_DIR, unique_name)

#     with open(file_path, "wb") as f:
#         f.write(content)

#     attachment = TicketAttachment(
#         ticket_id=ticket.id,
#         file_name=file.filename,
#         file_url=f"/uploads/tickets/{unique_name}",
#         file_size=len(content),
#         file_type=file.content_type,
#         uploaded_by=user.id,
#     )
#     db.add(attachment)
#     db.commit()
#     db.refresh(attachment)
#     return attachment


# # ============================================================
# # DELETE ATTACHMENT
# # ============================================================

# @router.delete("/{ticket_id}/attachments/{attachment_id}", status_code=204)
# def delete_attachment(
#     ticket_id: int,
#     attachment_id: int,
#     user: User = Depends(require_feature_permission("tasks", "edit")),
#     db: Session = Depends(get_db),
# ):
#     _get_ticket_or_404(db, ticket_id, user)

#     attachment = (
#         db.query(TicketAttachment)
#         .filter(
#             TicketAttachment.id == attachment_id,
#             TicketAttachment.ticket_id == ticket_id,
#         )
#         .first()
#     )
#     if not attachment:
#         raise HTTPException(404, "Attachment not found")

#     file_path = os.path.join(UPLOAD_DIR, os.path.basename(attachment.file_url))
#     if os.path.exists(file_path):
#         os.remove(file_path)

#     db.delete(attachment)
#     db.commit()
#     return None


# import os
# import uuid
# import logging
# import math
# from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, Request
# from sqlalchemy.orm import Session
# from sqlalchemy import desc, or_, func
# from sqlalchemy.orm.attributes import flag_modified
# from typing import Optional, List
# from datetime import datetime, timedelta
# from pydantic import BaseModel
# from fastapi import Form

# from app.db.database import get_db
# from app.core.deps import get_current_user
# from app.core.permissions import require_feature_permission
# from app.core.constants import (
#     SUPER_ADMIN_ROLE as SA_CONST,
#     ADMIN_ROLE,
#     MANAGER_ROLE,
#     EXECUTIVE_ROLE,
# )
# from app.core.scoping import scope_query, ensure_can_view
# from app.services.audit_service import AuditService
# from app.services.notification_service import NotificationService
# from app.models.user import User
# from app.models.tenant import Tenant
# from app.models.ticket import Ticket, TicketMessage, TicketAttachment
# from app.schemas.ticket import (
#     TicketCreate, TicketUpdate, TicketStatusUpdate,
#     TicketResponse, TicketDetailResponse, TicketStats,
#     TicketMessageCreate, TicketMessageResponse,
#     TicketAttachmentResponse,
# )

# logger = logging.getLogger(__name__)

# router = APIRouter(prefix="/tickets", tags=["Tickets"])

# SUPER_ADMIN_ROLE = "super_admin"
# OWNER_FIELD = "assigned_to"

# UPLOAD_DIR = "uploads/tickets"
# os.makedirs(UPLOAD_DIR, exist_ok=True)

# ALLOWED_TYPES = [
#     "image/jpeg", "image/png", "image/gif", "image/webp",
#     "application/pdf",
#     "application/msword",
#     "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
#     "application/vnd.ms-excel",
#     "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
#     "text/plain", "text/csv",
# ]
# MAX_FILE_SIZE = 10 * 1024 * 1024

# # Default fallback if tenant hasn't set custom rules
# DEFAULT_SLA_HOURS = {
#     "urgent": 4,
#     "high": 8,
#     "medium": 24,
#     "low": 72,
# }


# # ════════════════════════════════════════════════════════════
# # DYNAMIC SLA HELPERS
# # ════════════════════════════════════════════════════════════

# def _get_tenant_sla_hours(db: Session, tenant_id: int, priority: str) -> int:
#     """Fetch SLA hours from Tenant settings JSON. Fallback to default."""
#     tenant = db.query(Tenant).filter(Tenant.id == tenant_id).first()
#     prio = priority.lower()
    
#     if tenant and tenant.settings:
#         tenant_sla = tenant.settings.get("sla_hours", {})
#         if prio in tenant_sla:
#             return int(tenant_sla[prio])
            
#     return DEFAULT_SLA_HOURS.get(prio, 24)

# def _calculate_sla(db: Session, tenant_id: int, priority: str) -> datetime:
#     """Calculate dynamic SLA due date based on tenant settings."""
#     hours = _get_tenant_sla_hours(db, tenant_id, priority)
#     return datetime.utcnow() + timedelta(hours=hours)


# # ════════════════════════════════════════════════════════════
# # HELPERS
# # ════════════════════════════════════════════════════════════

# def _scope(query, user, db):
#     return scope_query(query, user, db, owner_field=OWNER_FIELD)

# def _get_ticket_or_404(db: Session, ticket_id: int, user: User) -> Ticket:
#     ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
#     if not ticket:
#         raise HTTPException(404, "Ticket not found")
#     ensure_can_view(user, ticket, db, owner_field=OWNER_FIELD)
#     return ticket

# def _generate_ticket_number(db: Session, tenant_id: int) -> str:
#     count = db.query(func.count(Ticket.id)).filter(Ticket.tenant_id == tenant_id).scalar() or 0
#     return f"TKT-{count + 1:04d}"

# # ════════════════════════════════════════════════════════════
# # SETTINGS API (Frontend calls this to set SLA rules)
# # ════════════════════════════════════════════════════════════

# class TenantSLASettings(BaseModel):
#     urgent: int = 4
#     high: int = 8
#     medium: int = 24
#     low: int = 72

# @router.patch("/settings/sla")
# def update_sla_settings(
#     payload: TenantSLASettings,
#     user: User = Depends(require_feature_permission("settings", "edit")), # Admin permission
#     db: Session = Depends(get_db),
# ):
#     """Update SLA hours for the current tenant dynamically."""
#     tenant = db.query(Tenant).filter(Tenant.id == user.tenant_id).first()
#     if not tenant:
#         raise HTTPException(404, "Tenant not found")
        
#     current_settings = tenant.settings or {}
#     current_settings["sla_hours"] = payload.model_dump()
    
#     tenant.settings = current_settings
#     flag_modified(tenant, "settings") # Tell SQLAlchemy JSON field changed
    
#     db.commit()
#     return {"message": "SLA settings updated successfully", "sla_hours": current_settings["sla_hours"]}


# # ════════════════════════════════════════════════════════════
# # SLA CHECK LOGIC
# # ════════════════════════════════════════════════════════════

# def _check_and_flag_sla_breach(db: Session, ticket: Ticket) -> None:
#     if not ticket.sla_due_at or ticket.sla_breached:
#         return
#     if ticket.status in ("resolved", "closed"):
#         return

#     now = datetime.utcnow()
#     due = ticket.sla_due_at
#     if due.tzinfo is not None:
#         due = due.replace(tzinfo=None)

#     if now <= due:
#         return

#     ticket.sla_breached = True

#     target_user_id = ticket.assigned_to or ticket.created_by
#     if target_user_id:
#         try:
#             NotificationService(db).notify_sla_breach(
#                 user_id=target_user_id,
#                 tenant_id=ticket.tenant_id,
#                 ticket_id=ticket.id,
#                 ticket_number=ticket.ticket_number or f"Ticket #{ticket.id}",
#             )
#         except Exception as e:
#             logger.exception("Failed to notify SLA breach: %s", e)

# def _run_sla_check_on_list(db: Session, tickets: List[Ticket]) -> None:
#     """Kept for on-demand checks, but ideally handled by background cron."""
#     changed = False
#     for t in tickets:
#         before = t.sla_breached
#         _check_and_flag_sla_breach(db, t)
#         if t.sla_breached != before:
#             changed = True
#     if changed:
#         try:
#             db.commit()
#         except Exception as e:
#             logger.exception("SLA check commit failed: %s", e)
#             db.rollback()


# # ════════════════════════════════════════════════════════════
# # LIST (UPDATED WITH PAGINATION)
# # ════════════════════════════════════════════════════════════

# @router.get("")
# def list_tickets(
#     status: Optional[str] = None,
#     industry_group: Optional[str] = None,
#     priority: Optional[str] = None,
#     urgency: Optional[str] = None,
#     assigned_to: Optional[int] = None,
#     sla_breached: Optional[bool] = None,
#     search: Optional[str] = None,
#     page: int = Query(1, ge=1, description="Page number"),
#     size: int = Query(20, ge=1, le=100, description="Items per page"),
#     user: User = Depends(require_feature_permission("tasks", "view")),
#     db: Session = Depends(get_db),
# ):
#     query = _scope(db.query(Ticket), user, db)

#     if status:
#         query = query.filter(Ticket.status == status)
#     if industry_group:
#         query = query.filter(Ticket.industry_group == industry_group)
#     if priority:
#         query = query.filter(Ticket.priority == priority)
#     if urgency:
#         query = query.filter(Ticket.urgency == urgency)
#     if assigned_to:
#         query = query.filter(Ticket.assigned_to == assigned_to)
#     if sla_breached is not None:
#         query = query.filter(Ticket.sla_breached == sla_breached)
#     if search:
#         pattern = f"%{search}%"
#         query = query.filter(
#             or_(
#                 Ticket.subject.ilike(pattern),
#                 Ticket.requester_email.ilike(pattern),
#                 Ticket.ticket_number.ilike(pattern),
#             )
#         )

#     # 1. Total count calculate karo
#     total_items = query.count()

#     # 2. Offset aur Limit calculate karo
#     offset = (page - 1) * size
#     tickets = (
#         query.order_by(desc(Ticket.created_at))
#         .offset(offset).limit(size).all()
#     )

#     # 3. SLA check chalao on fetched tickets
#     _run_sla_check_on_list(db, tickets)

#     # 4. Total pages calculate karo
#     total_pages = math.ceil(total_items / size) if size > 0 else 0

#     # 5. Return standard response
#     return {
#         "items": tickets,
#         "meta": {
#             "total_items": total_items,
#             "total_pages": total_pages,
#             "current_page": page,
#             "page_size": size,
#             "has_next": page < total_pages,
#             "has_previous": page > 1
#         }
#     }


# # ════════════════════════════════════════════════════════════
# # STATS
# # ════════════════════════════════════════════════════════════

# @router.get("/stats", response_model=TicketStats)
# def ticket_stats(
#     user: User = Depends(require_feature_permission("tasks", "view")),
#     db: Session = Depends(get_db),
# ):
#     query = _scope(db.query(Ticket), user, db)
#     return TicketStats(
#         all=query.count(),
#         open=query.filter(Ticket.status == "open").count(),
#         pending=query.filter(Ticket.status == "pending").count(),
#         resolved=query.filter(Ticket.status == "resolved").count(),
#         closed=query.filter(Ticket.status == "closed").count(),
#         sla_breached=query.filter(Ticket.sla_breached == True).count(),
#     )


# # ════════════════════════════════════════════════════════════
# # GET SINGLE
# # ════════════════════════════════════════════════════════════

# @router.get("/{ticket_id}", response_model=TicketDetailResponse)
# def get_ticket(
#     ticket_id: int,
#     user: User = Depends(require_feature_permission("tasks", "view")),
#     db: Session = Depends(get_db),
# ):
#     ticket = _get_ticket_or_404(db, ticket_id, user)

#     before = ticket.sla_breached
#     _check_and_flag_sla_breach(db, ticket)
#     if ticket.sla_breached != before:
#         db.commit()
#         db.refresh(ticket)

#     messages = (
#         db.query(TicketMessage)
#         .filter(TicketMessage.ticket_id == ticket.id)
#         .order_by(TicketMessage.created_at)
#         .all()
#     )

#     attachments = (
#         db.query(TicketAttachment)
#         .filter(TicketAttachment.ticket_id == ticket.id)
#         .all()
#     )

#     data = TicketDetailResponse.model_validate(ticket).model_dump()
#     data["messages"] = [TicketMessageResponse.model_validate(m) for m in messages]
#     data["attachments"] = [TicketAttachmentResponse.model_validate(a) for a in attachments]
#     return data


# # ════════════════════════════════════════════════════════════
# # CREATE
# # ════════════════════════════════════════════════════════════
# @router.post("", response_model=TicketResponse, status_code=201)
# async def create_ticket(
#     request: Request,
#     subject: str = Form(...),
#     description: Optional[str] = Form(None),
#     priority: Optional[str] = Form("medium"),
#     urgency: Optional[str] = Form("medium"),
#     requester_email: str = Form(...),
#     requester_name: Optional[str] = Form(None),
#     requester_phone: Optional[str] = Form(None),
#     category: Optional[str] = Form(None),
#     assigned_to_id: Optional[int] = Form(None, alias="assigned_to"), # Form field alias
#     files: Optional[List[UploadFile]] = File(None), # 👈 Attachment files
#     user: User = Depends(require_feature_permission("tasks", "create")),
#     db: Session = Depends(get_db),
# ):
#     if not user.tenant_id:
#         raise HTTPException(400, "User has no tenant")

#     # Assignee logic
#     assigned_to = assigned_to_id
#     if user.role == EXECUTIVE_ROLE:
#         assigned_to = user.id
#     elif user.role == MANAGER_ROLE:
#         if assigned_to_id:
#             target = db.query(User).filter(User.id == assigned_to_id).first()
#             if not target or not (
#                 target.id == user.id
#                 or getattr(target, "manager_id", None) == user.id
#                 or getattr(target, "invited_by", None) == user.id
#             ):
#                 raise HTTPException(403, "You can only assign to your team")
#         else:
#             assigned_to = user.id

#     # Create Ticket
#     ticket = Ticket(
#         tenant_id=user.tenant_id,
#         subject=subject,
#         description=description,
#         ticket_number=_generate_ticket_number(db, user.tenant_id),
#         requester_name=requester_name,
#         requester_email=requester_email,
#         requester_phone=requester_phone,
#         status="open",
#         priority=priority or "medium",
#         urgency=urgency or "medium",
#         category=category,
#         assigned_to=assigned_to,
#         created_by=user.id,
#         sla_due_at=_calculate_sla(db, user.tenant_id, priority or "medium"),
#         tags=[], # defaults
#         custom_fields={}, # defaults
#     )
#     db.add(ticket)
#     db.flush() # Flush to get ticket.id for attachments

#     # Audit Log
#     AuditService(db).log_created_obj(
#         entity_obj=ticket, tenant_id=user.tenant_id, user=user, request=request,
#     )

#     # Handle Attachments
#     if files:
#         for file in files:
#             if file.filename: # Check if a real file was uploaded
#                 if file.content_type not in ALLOWED_TYPES:
#                     raise HTTPException(400, f"File type '{file.content_type}' not allowed")
                
#                 content = await file.read()
#                 if len(content) > MAX_FILE_SIZE:
#                     raise HTTPException(400, f"File '{file.filename}' exceeds 10 MB")
                
#                 ext = os.path.splitext(file.filename)[1]
#                 unique_name = f"{uuid.uuid4().hex}{ext}"
#                 file_path = os.path.join(UPLOAD_DIR, unique_name)
                
#                 with open(file_path, "wb") as f:
#                     f.write(content)
                
#                 attachment = TicketAttachment(
#                     ticket_id=ticket.id,
#                     file_name=file.filename,
#                     file_url=f"/uploads/tickets/{unique_name}",
#                     file_size=len(content),
#                     file_type=file.content_type,
#                     uploaded_by=user.id,
#                 )
#                 db.add(attachment)

#     db.commit()
#     db.refresh(ticket)

#     # ⭐ NOTIFICATION: Notify assignee (if different from creator)
#     if ticket.assigned_to and ticket.assigned_to != user.id:
#         try:
#             NotificationService(db).notify_ticket_created(
#                 user_id=ticket.assigned_to,
#                 tenant_id=user.tenant_id,
#                 ticket_id=ticket.id,
#                 ticket_number=ticket.ticket_number,
#                 ticket_subject=ticket.subject,
#                 created_by_name=user.full_name or user.email,
#             )
#             logger.info(
#                 "Notification sent to user %s for new ticket %s",
#                 ticket.assigned_to, ticket.ticket_number,
#             )
#         except Exception as e:
#             logger.exception("Failed to send ticket creation notification: %s", e)

#     # Fetch the saved attachments
#     saved_attachments = (
#         db.query(TicketAttachment)
#         .filter(TicketAttachment.ticket_id == ticket.id)
#         .all()
#     )

#     # Convert to response with attachments
#     response_data = TicketResponse.model_validate(ticket).model_dump()
#     response_data["attachments"] = [
#         TicketAttachmentResponse.model_validate(a) for a in saved_attachments
#     ]

#     return response_data


# # ════════════════════════════════════════════════════════════
# # UPDATE
# # ════════════════════════════════════════════════════════════

# @router.put("/{ticket_id}", response_model=TicketResponse)
# def update_ticket(
#     ticket_id: int,
#     payload: TicketUpdate,
#     request: Request,
#     user: User = Depends(require_feature_permission("tasks", "edit")),
#     db: Session = Depends(get_db),
# ):
#     ticket = _get_ticket_or_404(db, ticket_id, user)

#     update_data = payload.model_dump(exclude_unset=True)

#     if user.role == EXECUTIVE_ROLE and "assigned_to" in update_data:
#         if update_data["assigned_to"] not in (user.id, None):
#             raise HTTPException(403, "Executives cannot reassign tickets")

#     if user.role == MANAGER_ROLE and "assigned_to" in update_data:
#         new_assignee = update_data["assigned_to"]
#         if new_assignee is not None:
#             target = db.query(User).filter(User.id == new_assignee).first()
#             if not target or not (
#                 target.id == user.id
#                 or getattr(target, "manager_id", None) == user.id
#                 or getattr(target, "invited_by", None) == user.id
#             ):
#                 raise HTTPException(403, "You can only assign to your team")

#     before = {c.name: getattr(ticket, c.name) for c in ticket.__table__.columns}

#     if update_data.get("status") == "resolved" and ticket.status != "resolved":
#         ticket.resolved_at = datetime.utcnow()
#     if update_data.get("status") == "closed" and ticket.status != "closed":
#         ticket.closed_at = datetime.utcnow()

#     # Recalculate SLA if priority changes
#     if "priority" in update_data and update_data["priority"] != ticket.priority:
#         ticket.sla_due_at = _calculate_sla(db, ticket.tenant_id, update_data["priority"])

#     for key, value in update_data.items():
#         setattr(ticket, key, value)
#     db.flush()

#     after = {c.name: getattr(ticket, c.name) for c in ticket.__table__.columns}

#     svc = AuditService(db)
#     changes = svc.diff(before, after, ignore_fields=["updated_at"])
#     if changes:
#         svc.log_updated_obj(
#             entity_obj=ticket, tenant_id=ticket.tenant_id, user=user,
#             changes=changes, request=request,
#         )

#     db.commit()
#     db.refresh(ticket)

#     # ⭐ NOTIFICATION: Reassignment
#     old_assigned_to = before.get("assigned_to")
#     new_assigned_to = after.get("assigned_to")

#     if new_assigned_to and new_assigned_to != old_assigned_to and new_assigned_to != user.id:
#         try:
#             NotificationService(db).notify_ticket_assigned(
#                 user_id=new_assigned_to,
#                 tenant_id=ticket.tenant_id,
#                 ticket_id=ticket.id,
#                 ticket_number=ticket.ticket_number,
#                 ticket_subject=ticket.subject,
#                 assigned_by_name=user.full_name or user.email,
#             )
#             logger.info(
#                 "Notification sent to user %s for ticket reassignment %s",
#                 new_assigned_to, ticket.ticket_number,
#             )
#         except Exception as e:
#             logger.exception("Failed to send ticket assignment notification: %s", e)

#     return ticket


# # ════════════════════════════════════════════════════════════
# # STATUS UPDATE
# # ════════════════════════════════════════════════════════════

# @router.patch("/{ticket_id}/status", response_model=TicketResponse)
# def update_ticket_status(
#     ticket_id: int,
#     payload: TicketStatusUpdate,
#     request: Request,
#     user: User = Depends(require_feature_permission("tasks", "edit")),
#     db: Session = Depends(get_db),
# ):
#     ticket = _get_ticket_or_404(db, ticket_id, user)

#     old_status = ticket.status

#     if payload.status == "resolved" and ticket.status != "resolved":
#         ticket.resolved_at = datetime.utcnow()
#     if payload.status == "closed" and ticket.status != "closed":
#         ticket.closed_at = datetime.utcnow()

#     ticket.status = payload.status

#     if old_status != payload.status:
#         AuditService(db).log_updated_obj(
#             entity_obj=ticket, tenant_id=ticket.tenant_id, user=user,
#             changes={"status": {"before": old_status, "after": payload.status}},
#             request=request,
#         )

#     db.commit()
#     db.refresh(ticket)

#     # ⭐ NOTIFICATION: Status change — notify creator + assignee
#     if old_status != payload.status:
#         notify_users = set()

#         # Creator (agar wahi change karne wala nahi hai)
#         if ticket.created_by and ticket.created_by != user.id:
#             notify_users.add(ticket.created_by)

#         # Assignee (agar wahi change karne wala nahi hai)
#         if ticket.assigned_to and ticket.assigned_to != user.id:
#             notify_users.add(ticket.assigned_to)

#         for notify_user_id in notify_users:
#             try:
#                 NotificationService(db).notify_ticket_status_changed(
#                     user_id=notify_user_id,
#                     tenant_id=ticket.tenant_id,
#                     ticket_id=ticket.id,
#                     ticket_number=ticket.ticket_number,
#                     ticket_subject=ticket.subject,
#                     old_status=old_status,
#                     new_status=payload.status,
#                     changed_by_name=user.full_name or user.email,
#                 )
#                 logger.info(
#                     "Notification sent to user %s for status change %s",
#                     notify_user_id, ticket.ticket_number,
#                 )
#             except Exception as e:
#                 logger.exception("Failed to send status change notification: %s", e)

#     return ticket

# # ════════════════════════════════════════════════════════════
# # DELETE
# # ════════════════════════════════════════════════════════════

# @router.delete("/{ticket_id}", status_code=204)
# def delete_ticket(
#     ticket_id: int,
#     request: Request,
#     user: User = Depends(require_feature_permission("tasks", "delete")),
#     db: Session = Depends(get_db),
# ):
#     ticket = _get_ticket_or_404(db, ticket_id, user)

#     AuditService(db).log_deleted_obj(
#         entity_obj=ticket, tenant_id=ticket.tenant_id, user=user, request=request,
#     )

#     db.delete(ticket)
#     db.commit()
#     return None


# # ════════════════════════════════════════════════════════════
# # ADD MESSAGE
# # ════════════════════════════════════════════════════════════

# @router.post("/{ticket_id}/messages", response_model=TicketMessageResponse, status_code=201)
# def add_message(
#     ticket_id: int,
#     payload: TicketMessageCreate,
#     user: User = Depends(require_feature_permission("tasks", "edit")),
#     db: Session = Depends(get_db),
# ):
#     ticket = _get_ticket_or_404(db, ticket_id, user)

#     message = TicketMessage(
#         ticket_id=ticket.id,
#         sender_id=user.id,
#         sender_type="agent",
#         sender_name=user.full_name,
#         sender_email=user.email,
#         message=payload.message,
#         is_internal=payload.is_internal or False,
#     )
#     db.add(message)

#     if not ticket.first_response_at:
#         ticket.first_response_at = datetime.utcnow()

#     db.commit()
#     db.refresh(message)
#     return message


# # ════════════════════════════════════════════════════════════
# # UPLOAD ATTACHMENT
# # ════════════════════════════════════════════════════════════

# @router.post("/{ticket_id}/attachments", response_model=TicketAttachmentResponse)
# async def upload_attachment(
#     ticket_id: int,
#     file: UploadFile = File(...),
#     user: User = Depends(require_feature_permission("tasks", "edit")),
#     db: Session = Depends(get_db),
# ):
#     ticket = _get_ticket_or_404(db, ticket_id, user)

#     if file.content_type not in ALLOWED_TYPES:
#         raise HTTPException(400, f"File type '{file.content_type}' not allowed")

#     content = await file.read()
#     if len(content) > MAX_FILE_SIZE:
#         raise HTTPException(400, "File size exceeds 10 MB")

#     ext = os.path.splitext(file.filename or "")[1]
#     unique_name = f"{uuid.uuid4().hex}{ext}"
#     file_path = os.path.join(UPLOAD_DIR, unique_name)

#     with open(file_path, "wb") as f:
#         f.write(content)

#     attachment = TicketAttachment(
#         ticket_id=ticket.id,
#         file_name=file.filename,
#         file_url=f"/uploads/tickets/{unique_name}",
#         file_size=len(content),
#         file_type=file.content_type,
#         uploaded_by=user.id,
#     )
#     db.add(attachment)
#     db.commit()
#     db.refresh(attachment)
#     return attachment


# # ════════════════════════════════════════════════════════════
# # DELETE ATTACHMENT
# # ════════════════════════════════════════════════════════════

# @router.delete("/{ticket_id}/attachments/{attachment_id}", status_code=204)
# def delete_attachment(
#     ticket_id: int,
#     attachment_id: int,
#     user: User = Depends(require_feature_permission("tasks", "edit")),
#     db: Session = Depends(get_db),
# ):
#     _get_ticket_or_404(db, ticket_id, user)

#     attachment = (
#         db.query(TicketAttachment)
#         .filter(
#             TicketAttachment.id == attachment_id,
#             TicketAttachment.ticket_id == ticket_id,
#         )
#         .first()
#     )
#     if not attachment:
#         raise HTTPException(404, "Attachment not found")

#     file_path = os.path.join(UPLOAD_DIR, os.path.basename(attachment.file_url))
#     if os.path.exists(file_path):
#         os.remove(file_path)

#     db.delete(attachment)
#     db.commit()
#     return None



import os
import uuid
import logging
import math
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, Request
from sqlalchemy.orm import Session
from sqlalchemy import desc, or_, func
from sqlalchemy.orm.attributes import flag_modified
from typing import Optional, List
from datetime import datetime, timedelta
from pydantic import BaseModel
from fastapi import Form

from app.db.database import get_db
from app.core.deps import get_current_user
from app.core.permissions import require_feature_permission
from app.core.constants import (
    SUPER_ADMIN_ROLE as SA_CONST,
    ADMIN_ROLE,
    MANAGER_ROLE,
    EXECUTIVE_ROLE,
)
from app.core.scoping import scope_query, ensure_can_view
from app.services.audit_service import AuditService
from app.services.notification_service import NotificationService
from app.models.user import User
from app.models.tenant import Tenant
from app.models.ticket import Ticket, TicketMessage, TicketAttachment
from app.schemas.ticket import (
    TicketCreate, TicketUpdate, TicketStatusUpdate,
    TicketResponse, TicketDetailResponse, TicketStats,
    TicketMessageCreate, TicketMessageResponse,
    TicketAttachmentResponse,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/tickets", tags=["Tickets"])

SUPER_ADMIN_ROLE = "super_admin"
OWNER_FIELD = "assigned_to"

UPLOAD_DIR = "uploads/tickets"
os.makedirs(UPLOAD_DIR, exist_ok=True)

ALLOWED_TYPES = [
    "image/jpeg", "image/png", "image/gif", "image/webp",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "text/plain", "text/csv",
]
MAX_FILE_SIZE = 10 * 1024 * 1024

DEFAULT_SLA_HOURS = {
    "urgent": 4,
    "high": 8,
    "medium": 24,
    "low": 72,
}


# ════════════════════════════════════════════════════════════
# DYNAMIC SLA HELPERS
# ════════════════════════════════════════════════════════════

def _get_tenant_sla_hours(db: Session, tenant_id: int, priority: str) -> int:
    tenant = db.query(Tenant).filter(Tenant.id == tenant_id).first()
    prio = priority.lower()
    if tenant and tenant.settings:
        tenant_sla = tenant.settings.get("sla_hours", {})
        if prio in tenant_sla:
            return int(tenant_sla[prio])
    return DEFAULT_SLA_HOURS.get(prio, 24)


def _calculate_sla(db: Session, tenant_id: int, priority: str) -> datetime:
    hours = _get_tenant_sla_hours(db, tenant_id, priority)
    return datetime.utcnow() + timedelta(hours=hours)


# ════════════════════════════════════════════════════════════
# HELPERS
# ════════════════════════════════════════════════════════════

def _scope(query, user, db):
    return scope_query(query, user, db, owner_field=OWNER_FIELD)


def _get_ticket_or_404(db: Session, ticket_id: int, user: User) -> Ticket:
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(404, "Ticket not found")
    ensure_can_view(user, ticket, db, owner_field=OWNER_FIELD)
    return ticket


def _generate_ticket_number(db: Session, tenant_id: int) -> str:
    """
    Generate next unique ticket number safely.
    """
    last_ticket = (
        db.query(Ticket.ticket_number)
        .filter(Ticket.tenant_id == tenant_id)
        .order_by(desc(Ticket.id))
        .first()
    )
    
    last_number = 0
    if last_ticket and last_ticket.ticket_number:
        try:
            parts = last_ticket.ticket_number.split("-")
            if len(parts) >= 2:
                last_number = int(parts[-1])
        except (ValueError, IndexError):
            last_number = 0
    
    next_number = last_number + 1
    
    max_attempts = 100
    for _ in range(max_attempts):
        candidate = f"TKT-{next_number:04d}"
        exists = (
            db.query(Ticket.id)
            .filter(Ticket.ticket_number == candidate)
            .first()
        )
        if not exists:
            return candidate
        next_number += 1
    
    return f"TKT-{uuid.uuid4().hex[:8].upper()}"


# ════════════════════════════════════════════════════════════
# SETTINGS API
# ════════════════════════════════════════════════════════════

class TenantSLASettings(BaseModel):
    urgent: int = 4
    high: int = 8
    medium: int = 24
    low: int = 72


@router.patch("/settings/sla")
def update_sla_settings(
    payload: TenantSLASettings,
    user: User = Depends(require_feature_permission("settings", "edit")),
    db: Session = Depends(get_db),
):
    tenant = db.query(Tenant).filter(Tenant.id == user.tenant_id).first()
    if not tenant:
        raise HTTPException(404, "Tenant not found")

    current_settings = tenant.settings or {}
    current_settings["sla_hours"] = payload.model_dump()

    tenant.settings = current_settings
    flag_modified(tenant, "settings")
    db.commit()
    return {"message": "SLA settings updated successfully", "sla_hours": current_settings["sla_hours"]}


# ════════════════════════════════════════════════════════════
# SLA CHECK LOGIC
# ════════════════════════════════════════════════════════════

def _check_and_flag_sla_breach(db: Session, ticket: Ticket) -> None:
    if not ticket.sla_due_at or ticket.sla_breached:
        return
    if ticket.status in ("resolved", "closed"):
        return

    now = datetime.utcnow()
    due = ticket.sla_due_at
    if due.tzinfo is not None:
        due = due.replace(tzinfo=None)

    if now <= due:
        return

    ticket.sla_breached = True

    target_user_id = ticket.assigned_to or ticket.created_by
    if target_user_id:
        try:
            NotificationService(db).notify_sla_breach(
                user_id=target_user_id,
                tenant_id=ticket.tenant_id,
                ticket_id=ticket.id,
                ticket_number=ticket.ticket_number or f"Ticket #{ticket.id}",
            )
        except Exception as e:
            logger.exception("Failed to notify SLA breach: %s", e)


def _run_sla_check_on_list(db: Session, tickets: List[Ticket]) -> None:
    changed = False
    for t in tickets:
        before = t.sla_breached
        _check_and_flag_sla_breach(db, t)
        if t.sla_breached != before:
            changed = True
    if changed:
        try:
            db.commit()
        except Exception as e:
            logger.exception("SLA check commit failed: %s", e)
            db.rollback()


# ════════════════════════════════════════════════════════════
# LIST
# ════════════════════════════════════════════════════════════

@router.get("")
def list_tickets(
    status: Optional[str] = None,
    industry_group: Optional[str] = None,
    priority: Optional[str] = None,
    urgency: Optional[str] = None,
    assigned_to: Optional[int] = None,
    sla_breached: Optional[bool] = None,
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    user: User = Depends(require_feature_permission("tasks", "view")),
    db: Session = Depends(get_db),
):
    query = _scope(db.query(Ticket), user, db)

    if status:
        query = query.filter(Ticket.status == status)
    if industry_group:
        query = query.filter(Ticket.industry_group == industry_group)
    if priority:
        query = query.filter(Ticket.priority == priority)
    if urgency:
        query = query.filter(Ticket.urgency == urgency)
    if assigned_to:
        query = query.filter(Ticket.assigned_to == assigned_to)
    if sla_breached is not None:
        query = query.filter(Ticket.sla_breached == sla_breached)
    if search:
        pattern = f"%{search}%"
        query = query.filter(
            or_(
                Ticket.subject.ilike(pattern),
                Ticket.requester_email.ilike(pattern),
                Ticket.ticket_number.ilike(pattern),
            )
        )

    total_items = query.count()
    offset = (page - 1) * size
    tickets = query.order_by(desc(Ticket.created_at)).offset(offset).limit(size).all()
    _run_sla_check_on_list(db, tickets)
    total_pages = math.ceil(total_items / size) if size > 0 else 0

    return {
        "items": tickets,
        "meta": {
            "total_items": total_items,
            "total_pages": total_pages,
            "current_page": page,
            "page_size": size,
            "has_next": page < total_pages,
            "has_previous": page > 1
        }
    }


# ════════════════════════════════════════════════════════════
# STATS (Updated with Reopened & Reassigned)
# ════════════════════════════════════════════════════════════

@router.get("/stats", response_model=TicketStats)
def ticket_stats(
    user: User = Depends(require_feature_permission("tasks", "view")),
    db: Session = Depends(get_db),
):
    query = _scope(db.query(Ticket), user, db)
    return TicketStats(
        all=query.count(),
        open=query.filter(Ticket.status == "open").count(),
        pending=query.filter(Ticket.status == "pending").count(),
        resolved=query.filter(Ticket.status == "resolved").count(),
        closed=query.filter(Ticket.status == "closed").count(),
        # ⭐ ADDED THESE 2 (Ensure TicketStats schema has these fields)
        reopened=query.filter(Ticket.status == "reopened").count(),
        reassigned=query.filter(Ticket.status == "reassigned").count(),
        sla_breached=query.filter(Ticket.sla_breached == True).count(),
    )


# ════════════════════════════════════════════════════════════
# GET SINGLE
# ════════════════════════════════════════════════════════════

@router.get("/{ticket_id}", response_model=TicketDetailResponse)
def get_ticket(
    ticket_id: int,
    user: User = Depends(require_feature_permission("tasks", "view")),
    db: Session = Depends(get_db),
):
    ticket = _get_ticket_or_404(db, ticket_id, user)

    if user.role != "super_admin":
        before = ticket.sla_breached
        _check_and_flag_sla_breach(db, ticket)
        if ticket.sla_breached != before:
            db.commit()
            db.refresh(ticket)

    messages = db.query(TicketMessage).filter(TicketMessage.ticket_id == ticket.id).order_by(TicketMessage.created_at).all()
    attachments = db.query(TicketAttachment).filter(TicketAttachment.ticket_id == ticket.id).all()

    data = TicketDetailResponse.model_validate(ticket).model_dump()
    data["messages"] = [TicketMessageResponse.model_validate(m) for m in messages]
    data["attachments"] = [TicketAttachmentResponse.model_validate(a) for a in attachments]
    return data


# ════════════════════════════════════════════════════════════
# CREATE
# ════════════════════════════════════════════════════════════

@router.post("", response_model=TicketResponse, status_code=201)
async def create_ticket(
    request: Request,
    subject: str = Form(...),
    description: Optional[str] = Form(None),
    priority: Optional[str] = Form("medium"),
    urgency: Optional[str] = Form("medium"),
    requester_email: str = Form(...),
    requester_name: Optional[str] = Form(None),
    requester_phone: Optional[str] = Form(None),
    category: Optional[str] = Form(None),
    assigned_to_id: Optional[int] = Form(None, alias="assigned_to"),
    configured_fields: Optional[str] = Form(None),
    files: Optional[List[UploadFile]] = File(None),
    user: User = Depends(require_feature_permission("tasks", "create")),
    db: Session = Depends(get_db),
):
    if not user.tenant_id:
        raise HTTPException(400, "User has no tenant")

    assigned_to = assigned_to_id
    if user.role == EXECUTIVE_ROLE:
        assigned_to = user.id
    elif user.role == MANAGER_ROLE:
        if assigned_to_id:
            target = db.query(User).filter(User.id == assigned_to_id).first()
            if not target or not (
                target.id == user.id
                or getattr(target, "manager_id", None) == user.id
                or getattr(target, "invited_by", None) == user.id
            ):
                raise HTTPException(403, "You can only assign to your team")
        else:
            assigned_to = user.id

    ticket_number = _generate_ticket_number(db, user.tenant_id)

    ticket = Ticket(
        tenant_id=user.tenant_id,
        subject=subject,
        description=description,
        ticket_number=ticket_number,
        requester_name=requester_name,
        requester_email=requester_email,
        requester_phone=requester_phone,
        status="open",
        priority=priority or "medium",
        urgency=urgency or "medium",
        category=category,
        assigned_to=assigned_to,
        created_by=user.id,
        sla_due_at=_calculate_sla(db, user.tenant_id, priority or "medium"),
        tags=[],
        custom_fields=create_custom_fields(db, user.tenant_id, "tickets", parse_multipart_answers(configured_fields)),
    )
    db.add(ticket)
    db.flush()

    AuditService(db).log_created_obj(
        entity_obj=ticket, tenant_id=user.tenant_id, user=user, request=request,
    )

    if files:
        for file in files:
            if not file or not file.filename:
                continue
            if not hasattr(file, 'content_type') or file.content_type not in ALLOWED_TYPES:
                continue

            content = await file.read()
            if len(content) > MAX_FILE_SIZE:
                continue

            ext = os.path.splitext(file.filename)[1]
            unique_name = f"{uuid.uuid4().hex}{ext}"
            file_path = os.path.join(UPLOAD_DIR, unique_name)

            with open(file_path, "wb") as f:
                f.write(content)

            attachment = TicketAttachment(
                ticket_id=ticket.id,
                file_name=file.filename,
                file_url=f"/uploads/tickets/{unique_name}",
                file_size=len(content),
                file_type=file.content_type,
                uploaded_by=user.id,
            )
            db.add(attachment)

    db.commit()
    db.refresh(ticket)

    if ticket.assigned_to and ticket.assigned_to != user.id:
        try:
            NotificationService(db).notify_ticket_created(
                user_id=ticket.assigned_to,
                tenant_id=user.tenant_id,
                ticket_id=ticket.id,
                ticket_number=ticket.ticket_number,
                ticket_subject=ticket.subject,
                created_by_name=user.full_name or user.email,
            )
        except Exception as e:
            logger.exception("Failed to send ticket creation notification: %s", e)

    saved_attachments = db.query(TicketAttachment).filter(TicketAttachment.ticket_id == ticket.id).all()
    response_data = TicketResponse.model_validate(ticket).model_dump()
    response_data["attachments"] = [TicketAttachmentResponse.model_validate(a) for a in saved_attachments]
    return response_data


# ════════════════════════════════════════════════════════════
# UPDATE (Handles Reassign AND Status Change via PUT)
# ════════════════════════════════════════════════════════════

@router.put("/{ticket_id}", response_model=TicketResponse)
def update_ticket(
    ticket_id: int,
    payload: TicketUpdate,
    request: Request,
    user: User = Depends(require_feature_permission("tasks", "edit")),
    db: Session = Depends(get_db),
):
    ticket = _get_ticket_or_404(db, ticket_id, user)

    update_data = payload.model_dump(exclude_unset=True)

    if user.role == EXECUTIVE_ROLE and "assigned_to" in update_data:
        if update_data["assigned_to"] not in (user.id, None):
            raise HTTPException(403, "Executives cannot reassign tickets")

    if user.role == MANAGER_ROLE and "assigned_to" in update_data:
        new_assignee = update_data["assigned_to"]
        if new_assignee is not None:
            target = db.query(User).filter(User.id == new_assignee).first()
            if not target or not (
                target.id == user.id
                or getattr(target, "manager_id", None) == user.id
                or getattr(target, "invited_by", None) == user.id
            ):
                raise HTTPException(403, "You can only assign to your team")

    before = {c.name: getattr(ticket, c.name) for c in ticket.__table__.columns}
    old_status = ticket.status
    old_assigned_to = ticket.assigned_to

    # ⭐ NEW LOGIC: Auto Reassign Status & Reopen Logic
    if "assigned_to" in update_data and update_data["assigned_to"] != old_assigned_to:
        if ticket.status in ["resolved", "closed"]:
            update_data["status"] = "reopened"
            ticket.resolved_at = None
            ticket.closed_at = None
        else:
            update_data["status"] = "reassigned"

    if update_data.get("status") == "resolved" and ticket.status != "resolved":
        ticket.resolved_at = datetime.utcnow()
    elif update_data.get("status") == "closed" and ticket.status != "closed":
        ticket.closed_at = datetime.utcnow()
    elif update_data.get("status") == "reopened":
        ticket.resolved_at = None
        ticket.closed_at = None

    if "priority" in update_data and update_data["priority"] != ticket.priority:
        ticket.sla_due_at = _calculate_sla(db, ticket.tenant_id, update_data["priority"])

    apply_custom_fields_update(db, ticket, "tickets", update_data)
    for key, value in update_data.items():
        setattr(ticket, key, value)
    db.flush()

    after = {c.name: getattr(ticket, c.name) for c in ticket.__table__.columns}

    svc = AuditService(db)
    changes = svc.diff(before, after, ignore_fields=["updated_at"])
    if changes:
        svc.log_updated_obj(
            entity_obj=ticket, tenant_id=ticket.tenant_id, user=user,
            changes=changes, request=request,
        )

    db.commit()
    db.refresh(ticket)

    print("🔥🔥🔥 PUT UPDATE TICKET HIT 🔥🔥🔥")
    print("🔥 FRONTEND PAYLOAD:", update_data)

    new_assigned_to = ticket.assigned_to
    new_status = ticket.status

    # 1. REASSIGN NOTIFICATION (Assignee + Creator)
    if new_assigned_to and new_assigned_to != old_assigned_to:
        print(f"🔥 ASSIGNEE CHANGED: {old_assigned_to} -> {new_assigned_to}")
        if new_assigned_to != user.id:
            try:
                NotificationService(db).notify_ticket_assigned(
                    user_id=new_assigned_to,
                    tenant_id=ticket.tenant_id,
                    ticket_id=ticket.id,
                    ticket_number=ticket.ticket_number,
                    ticket_subject=ticket.subject,
                    assigned_by_name=user.full_name or user.email,
                )
                print("🔥 NOTIFIED NEW ASSIGNEE")
            except Exception as e:
                logger.exception("Failed to send ticket assignment notification: %s", e)

        if ticket.created_by and ticket.created_by != user.id and ticket.created_by != new_assigned_to:
            try:
                NotificationService(db).create(
                    user_id=ticket.created_by,
                    tenant_id=ticket.tenant_id,
                    type="ticket_reassigned",
                    title=f"Ticket Reassigned: {ticket.ticket_number}",
                    message=f"{user.full_name or user.email} reassigned this ticket.",
                    entity_type="ticket",
                    entity_id=ticket.id,
                    action_url=f"/tickets/{ticket.id}",
                )
                print("🔥 NOTIFIED CREATOR (REASSIGN)")
            except Exception as e:
                logger.exception("Failed to notify creator: %s", e)

    # 2. STATUS CHANGE NOTIFICATION
    if old_status != new_status:
        print(f"🔥 STATUS CHANGED: {old_status} -> {new_status}")
        notify_users = set()
        if ticket.created_by: notify_users.add(ticket.created_by)
        if ticket.assigned_to: notify_users.add(ticket.assigned_to)
        notify_users.discard(user.id)

        for notify_user_id in notify_users:
            try:
                NotificationService(db).notify_ticket_status_changed(
                    user_id=notify_user_id,
                    tenant_id=ticket.tenant_id,
                    ticket_id=ticket.id,
                    ticket_number=ticket.ticket_number,
                    ticket_subject=ticket.subject,
                    old_status=old_status,
                    new_status=new_status,
                    changed_by_name=user.full_name or user.email,
                )
                print(f"🔥 NOTIFIED USER {notify_user_id} ABOUT STATUS")
            except Exception as e:
                logger.exception("Failed to send status change notification: %s", e)

    return ticket


# ════════════════════════════════════════════════════════════
# STATUS UPDATE (PATCH)
# ════════════════════════════════════════════════════════════

@router.patch("/{ticket_id}/status", response_model=TicketResponse)
def update_ticket_status(
    ticket_id: int,
    payload: TicketStatusUpdate,
    request: Request,
    user: User = Depends(require_feature_permission("tasks", "edit")),
    db: Session = Depends(get_db),
):
    ticket = _get_ticket_or_404(db, ticket_id, user)

    old_status = ticket.status

    # ⭐ REOPEN LOGIC
    if payload.status == "reopened":
        ticket.resolved_at = None
        ticket.closed_at = None
    elif payload.status == "resolved" and ticket.status != "resolved":
        ticket.resolved_at = datetime.utcnow()
    elif payload.status == "closed" and ticket.status != "closed":
        ticket.closed_at = datetime.utcnow()

    ticket.status = payload.status

    if old_status != payload.status:
        AuditService(db).log_updated_obj(
            entity_obj=ticket, tenant_id=ticket.tenant_id, user=user,
            changes={"status": {"before": old_status, "after": payload.status}},
            request=request,
        )

    db.commit()
    db.refresh(ticket)

    print(f"🔥 STATUS CHANGED (PATCH): {old_status} -> {payload.status}")

    if old_status != payload.status:
        notify_users = set()
        
        if ticket.created_by:
            notify_users.add(ticket.created_by)
            
        if ticket.assigned_to:
            notify_users.add(ticket.assigned_to)

        notify_users.discard(user.id)

        for notify_user_id in notify_users:
            try:
                NotificationService(db).notify_ticket_status_changed(
                    user_id=notify_user_id,
                    tenant_id=ticket.tenant_id,
                    ticket_id=ticket.id,
                    ticket_number=ticket.ticket_number,
                    ticket_subject=ticket.subject,
                    old_status=old_status,
                    new_status=payload.status,
                    changed_by_name=user.full_name or user.email,
                )
                print(f"🔥 NOTIFIED USER {notify_user_id} ABOUT STATUS (PATCH)")
            except Exception as e:
                logger.exception("Failed to send status change notification: %s", e)

    return ticket


# ════════════════════════════════════════════════════════════
# DELETE
# ════════════════════════════════════════════════════════════

@router.delete("/{ticket_id}", status_code=204)
def delete_ticket(
    ticket_id: int,
    request: Request,
    user: User = Depends(require_feature_permission("tasks", "delete")),
    db: Session = Depends(get_db),
):
    ticket = _get_ticket_or_404(db, ticket_id, user)

    AuditService(db).log_deleted_obj(
        entity_obj=ticket, tenant_id=ticket.tenant_id, user=user, request=request,
    )

    from app.services.recycle_bin import archive
    archive(db, user, ticket)
    db.delete(ticket)
    db.commit()
    return None


# ════════════════════════════════════════════════════════════
# ADD MESSAGE
# ════════════════════════════════════════════════════════════

@router.post("/{ticket_id}/messages", response_model=TicketMessageResponse, status_code=201)
def add_message(
    ticket_id: int,
    payload: TicketMessageCreate,
    user: User = Depends(require_feature_permission("tasks", "edit")),
    db: Session = Depends(get_db),
):
    ticket = _get_ticket_or_404(db, ticket_id, user)

    message = TicketMessage(
        ticket_id=ticket.id,
        sender_id=user.id,
        sender_type="agent",
        sender_name=user.full_name,
        sender_email=user.email,
        message=payload.message,
        is_internal=payload.is_internal or False,
    )
    db.add(message)

    if not ticket.first_response_at:
        ticket.first_response_at = datetime.utcnow()

    db.commit()
    db.refresh(message)
    return message


# ════════════════════════════════════════════════════════════
# UPLOAD ATTACHMENT
# ════════════════════════════════════════════════════════════

@router.post("/{ticket_id}/attachments", response_model=TicketAttachmentResponse)
async def upload_attachment(
    ticket_id: int,
    file: UploadFile = File(...),
    user: User = Depends(require_feature_permission("tasks", "edit")),
    db: Session = Depends(get_db),
):
    ticket = _get_ticket_or_404(db, ticket_id, user)

    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(400, f"File type '{file.content_type}' not allowed")

    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(400, "File size exceeds 10 MB")

    ext = os.path.splitext(file.filename or "")[1]
    unique_name = f"{uuid.uuid4().hex}{ext}"
    file_path = os.path.join(UPLOAD_DIR, unique_name)

    with open(file_path, "wb") as f:
        f.write(content)

    attachment = TicketAttachment(
        ticket_id=ticket.id,
        file_name=file.filename,
        file_url=f"/uploads/tickets/{unique_name}",
        file_size=len(content),
        file_type=file.content_type,
        uploaded_by=user.id,
    )
    db.add(attachment)
    db.commit()
    db.refresh(attachment)
    return attachment


# ════════════════════════════════════════════════════════════
# DELETE ATTACHMENT
# ════════════════════════════════════════════════════════════

@router.delete("/{ticket_id}/attachments/{attachment_id}", status_code=204)
def delete_attachment(
    ticket_id: int,
    attachment_id: int,
    user: User = Depends(require_feature_permission("tasks", "edit")),
    db: Session = Depends(get_db),
):
    _get_ticket_or_404(db, ticket_id, user)

    attachment = (
        db.query(TicketAttachment)
        .filter(
            TicketAttachment.id == attachment_id,
            TicketAttachment.ticket_id == ticket_id,
        )
        .first()
    )
    if not attachment:
        raise HTTPException(404, "Attachment not found")

    file_path = os.path.join(UPLOAD_DIR, os.path.basename(attachment.file_url))
    if os.path.exists(file_path):
        os.remove(file_path)

    db.delete(attachment)
    db.commit()
    return None