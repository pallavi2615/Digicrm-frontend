# from fastapi import APIRouter, Depends, HTTPException, Query, Request, UploadFile, File
# from sqlalchemy.orm import Session
# from sqlalchemy import desc
# from typing import Optional, List, Dict, Any
# from fastapi.responses import StreamingResponse
# import csv
# import io
# import json
# import logging
# import pandas as pd
# import math
# from io import StringIO
# from datetime import datetime, timezone
# from decimal import Decimal

# from app.db.database import get_db
# from app.core.deps import get_current_user
# from app.core.permissions import require_feature_permission
# from app.core.constants import (
#     SUPER_ADMIN_ROLE as SA_CONST,
#     ADMIN_ROLE,
#     MANAGER_ROLE,
#     EXECUTIVE_ROLE,
# )
# from app.core.scoping import scope_leads, ensure_can_view_lead
# from app.services.audit_service import AuditService
# from app.services.notification_service import NotificationService
# from app.services.lead_service import auto_assign_lead, bulk_auto_assign_leads
# from app.models.user import User
# from app.models.lead import Lead
# from app.models.company import Company
# from app.models.contact import Contact
# from app.models.fintech import LoanApplication
# from app.services.fintech_workflow import lead_is_won, create_draft_from_lead
# from app.models.lead_schedule import LeadSchedule, ScheduleStatus
# from app.schemas.lead import (
#     LeadCreate,
#     LeadUpdate,
#     LeadResponse,
#     LeadStatusUpdate,
#     LeadImportResult,
# )

# # ── Optional models (present in most projects) ──
# try:
#     from app.models.proposal import Proposal
# except ImportError:
#     Proposal = None

# try:
#     from app.models.Followup import FollowupTask
# except ImportError:
#     FollowupTask = None

# try:
#     from app.models.task import Task
# except ImportError:
#     Task = None


# logger = logging.getLogger(__name__)

# router = APIRouter(prefix="/leads", tags=["Leads"])


# # ════════════════════════════════════════════════════════════
# # HELPER — datetime timezone normalization
# # ════════════════════════════════════════════════════════════
# def _aware_utc(dt):
#     """
#     Convert any datetime to timezone-aware UTC.
#     Safe for None / strings / naive datetimes.
#     """
#     if dt is None:
#         return None
#     if isinstance(dt, str):
#         try:
#             dt = datetime.fromisoformat(dt.replace("Z", "+00:00"))
#         except (ValueError, TypeError):
#             return None
#     if isinstance(dt, datetime):
#         if dt.tzinfo is None:
#             return dt.replace(tzinfo=timezone.utc)
#         return dt.astimezone(timezone.utc)
#     return None


# def _status_str(val) -> str:
#     """Get string value from Enum or plain string."""
#     if val is None:
#         return ""
#     return val.value if hasattr(val, "value") else str(val)


# # ════════════════════════════════════════════════════════════
# # HELPER — Attach Assignee Details to Lead Response
# # ════════════════════════════════════════════════════════════
# def _attach_assignee_details(lead: Lead, db: Session) -> LeadResponse:
#     """Helper for single lead endpoints (get, create, update)"""
#     response = LeadResponse.model_validate(lead)
    
#     if lead.assigned_to:
#         assignee = db.query(User).filter(User.id == lead.assigned_to).first()
#         if assignee:
#             response.assigned_to_name = getattr(assignee, "full_name", None) or getattr(assignee, "email", "Unknown")
#             response.assigned_to_phone = getattr(assignee, "phone", None)
            
#     if lead.company_id:
#         company = db.query(Company).filter(Company.id == lead.company_id).first()
#         if company:
#             response.company_name = company.name

#     if lead.contact_id:
#         contact = db.query(Contact).filter(Contact.id == lead.contact_id).first()
#         if contact:
#             full_name = f"{contact.first_name or ''} {contact.last_name or ''}".strip()
#             response.contact_name = full_name or None

#     return response


# # ════════════════════════════════════════════════════════════
# # LIST (UPDATED: Pagination + Priority + Date Filters)
# # ════════════════════════════════════════════════════════════
# @router.get("")
# def list_leads(
#     status_filter: Optional[str] = Query(None, alias="status"),
#     source: Optional[str] = None,
#     priority: Optional[str] = None,                        # 👈 Added Priority
#     search: Optional[str] = None,
#     from_date: Optional[str] = Query(None),                # 👈 Added from_date
#     to_date: Optional[str] = Query(None),                  # 👈 Added to_date
#     page: int = Query(1, ge=1, description="Page number"),
#     size: int = Query(20, ge=1, le=100, description="Items per page"),
#     user: User = Depends(require_feature_permission("leads", "view")),
#     db: Session = Depends(get_db),
# ):
#     query = db.query(Lead)
#     query = scope_leads(query, user, db)

#     if status_filter:
#         query = query.filter(Lead.status == status_filter)
#     if source:
#         query = query.filter(Lead.source == source)
#     if priority:                                           # 👈 Priority Filter
#         query = query.filter(Lead.priority == priority)
#     if search:
#         query = query.filter(
#             (Lead.name.ilike(f"%{search}%")) |
#             (Lead.email.ilike(f"%{search}%")) |
#             (Lead.phone.ilike(f"%{search}%"))
#         )

#     # 👈 Date Filters Apply
#     if from_date:
#         try:
#             from_dt = datetime.strptime(from_date, "%Y-%m-%d").replace(
#                 hour=0, minute=0, second=0, microsecond=0
#             )
#             query = query.filter(Lead.created_at >= from_dt)
#         except ValueError:
#             raise HTTPException(400, "Invalid from_date. Use YYYY-MM-DD")

#     if to_date:
#         try:
#             to_dt = datetime.strptime(to_date, "%Y-%m-%d").replace(
#                 hour=23, minute=59, second=59, microsecond=999999
#             )
#             query = query.filter(Lead.created_at <= to_dt)
#         except ValueError:
#             raise HTTPException(400, "Invalid to_date. Use YYYY-MM-DD")

#     # 1. Total count calculate karo (filters lagne ke baad)
#     total_items = query.count()
    
#     # 2. Offset aur limit calculate karo
#     offset = (page - 1) * size
#     leads = query.order_by(desc(Lead.created_at)).offset(offset).limit(size).all()

#     # ⭐ FETCH ALL ASSIGNED USERS AT ONCE
#     assignee_ids = list(set([l.assigned_to for l in leads if l.assigned_to]))
#     users_map = {}
#     if assignee_ids:
#         users = db.query(User).filter(User.id.in_(assignee_ids)).all()
#         users_map = {u.id: u for u in users}

#     # ⭐ MAP THE DATA TO THE RESPONSE
#     response_list = []
#     for lead in leads:
#         lead_dict = lead.__dict__.copy()
        
#         if lead.assigned_to and lead.assigned_to in users_map:
#             assignee = users_map[lead.assigned_to]
#             lead_dict["assigned_to_name"] = getattr(assignee, "full_name", None) or getattr(assignee, "email", "Unknown")
#             lead_dict["assigned_to_phone"] = getattr(assignee, "phone", None)
            
#         response_list.append(LeadResponse(**lead_dict))

#     # 3. Calculate total pages
#     total_pages = math.ceil(total_items / size) if size > 0 else 0

#     return {
#         "items": response_list,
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
# @router.get("/stats")
# def lead_stats(
#     user: User = Depends(require_feature_permission("leads", "view")),
#     db: Session = Depends(get_db),
# ):
#     query = db.query(Lead)
#     query = scope_leads(query, user, db)

#     return {
#         "total": query.count(),
#         "new": query.filter(Lead.status == "new").count(),
#         "attempt_to_call": query.filter(Lead.status == "attempt_to_call").count(), 
#         "call_again": query.filter(Lead.status == "call_again").count(), 
#         "contacted": query.filter(Lead.status == "contacted").count(),
#         "qualified": query.filter(Lead.status == "qualified").count(),
#         "proposal_sent": query.filter(Lead.status == "proposal_sent").count(), 
#         "negotiation": query.filter(Lead.status == "negotiation").count(),
#         "won": query.filter(Lead.status == "won").count(),
#         "lost": query.filter(Lead.status == "lost").count(),
#     }


# # ════════════════════════════════════════════════════════════
# # EXPORT — with date filter
# # ════════════════════════════════════════════════════════════
# @router.get("/export")
# def export_leads(
#     format: str = "csv",
#     status: Optional[str] = None,
#     source: Optional[str] = None,
#     priority: Optional[str] = None,
#     assigned_to: Optional[int] = None,
#     from_date: Optional[str] = Query(None, description="Start date YYYY-MM-DD"),
#     to_date: Optional[str] = Query(None, description="End date YYYY-MM-DD"),
#     user: User = Depends(require_feature_permission("leads", "view")),
#     db: Session = Depends(get_db),
# ):
#     if format not in ("csv", "json"):
#         raise HTTPException(400, "format must be 'csv' or 'json'")

#     query = db.query(Lead)
#     query = scope_leads(query, user, db)

#     if status:
#         query = query.filter(Lead.status == status)
#     if source:
#         query = query.filter(Lead.source == source)
#     if priority:
#         query = query.filter(Lead.priority == priority)
#     if assigned_to:
#         query = query.filter(Lead.assigned_to == assigned_to)

#     if from_date:
#         try:
#             from_dt = datetime.strptime(from_date, "%Y-%m-%d").replace(
#                 hour=0, minute=0, second=0, microsecond=0
#             )
#             query = query.filter(Lead.created_at >= from_dt)
#         except ValueError:
#             raise HTTPException(400, "Invalid from_date. Use YYYY-MM-DD")

#     if to_date:
#         try:
#             to_dt = datetime.strptime(to_date, "%Y-%m-%d").replace(
#                 hour=23, minute=59, second=59, microsecond=999999
#             )
#             query = query.filter(Lead.created_at <= to_dt)
#         except ValueError:
#             raise HTTPException(400, "Invalid to_date. Use YYYY-MM-DD")

#     if from_date and to_date and from_date > to_date:
#         raise HTTPException(400, "from_date cannot be after to_date")

#     leads = query.order_by(desc(Lead.created_at)).all()
#     timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")

#     date_suffix = ""
#     if from_date and to_date:
#         date_suffix = f"_{from_date}_to_{to_date}"
#     elif from_date:
#         date_suffix = f"_from_{from_date}"
#     elif to_date:
#         date_suffix = f"_until_{to_date}"

#     if format == "csv":
#         output = io.StringIO()
#         writer = csv.writer(output)
#         writer.writerow([
#             "id", "name", "email", "phone", "company_name",
#             "status", "priority", "estimated_value", "source",
#             "message", "created_at",
#         ])
#         for lead in leads:
#             writer.writerow([
#                 lead.id, lead.name or "", lead.email or "",
#                 lead.phone or "", lead.company_name or "", lead.status or "",
#                 lead.priority or "",
#                 float(lead.estimated_value) if lead.estimated_value else 0,
#                 lead.source or "", lead.message or "",
#                 lead.created_at.isoformat() if lead.created_at else "",
#             ])
#         output.seek(0)
#         filename = f"leads_export{date_suffix}_{timestamp}.csv"
#         return StreamingResponse(
#             iter([output.getvalue()]),
#             media_type="text/csv",
#             headers={"Content-Disposition": f"attachment; filename={filename}"},
#         )

#     data = [
#         {
#             "id": lead.id, "name": lead.name, "email": lead.email,
#             "phone": lead.phone, "company_name": lead.company_name,
#             "status": lead.status, "priority": lead.priority,
#             "estimated_value": float(lead.estimated_value) if lead.estimated_value else 0,
#             "source": lead.source, "message": lead.message,
#             "custom_fields": lead.custom_fields,
#             "created_at": lead.created_at.isoformat() if lead.created_at else None,
#         }
#         for lead in leads
#     ]
#     filename = f"leads_export{date_suffix}_{timestamp}.json"
#     return StreamingResponse(
#         iter([json.dumps(data, indent=2)]),
#         media_type="application/json",
#         headers={"Content-Disposition": f"attachment; filename={filename}"},
#     )


# # ════════════════════════════════════════════════════════════
# # IMPORT (CSV) — AUTO-ASSIGN ENABLED
# # ════════════════════════════════════════════════════════════
# @router.post("/import", response_model=LeadImportResult)
# async def import_leads(
#     file: UploadFile = File(...),
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user),
# ):
#     tenant_id = current_user.tenant_id
#     if not tenant_id:
#         raise HTTPException(400, "User has no tenant")

#     # content = (await file.read()).decode("utf-8-sig")
#     # reader = csv.DictReader(StringIO(content))
#     content = await file.read()
#     if file.filename.endswith(".csv"):
#         try:
#             decoded = content.decode("utf-8-sig")
#             reader = list(csv.DictReader(StringIO(decoded)))
#         except Exception as e:
#             raise HTTPException(400, f"Invalid CSV file: {str(e)}")
#     elif file.filename.endswith((".xls", ".xlsx")):
#         try:
#             df = pd.read_excel(io.BytesIO(content))
#             # NaN ko None me convert karo taaki JSON valid rahe
#             df = df.where(pd.notnull(df), None)
#             reader = df.to_dict(orient="records")
#         except Exception as e:
#             raise HTTPException(400, f"Invalid Excel file: {str(e)}")
#     else:
#         raise HTTPException(400, "Only CSV and Excel files are supported")
    
#     LEAD_COLUMNS = {
#         "name", "email", "phone", "company_name", "designation", "website",
#         "industry", "country", "city", "message", "contact_person",
#         "source", "status", "priority", "industry_group",
#         "estimated_value", "expected_close_date",
#         "company_id", "contact_id", "assigned_to",
#         "score", "custom_fields",
#     }

#     total_rows = imported = failed = 0
#     errors: List[str] = []
#     created_leads: List[Lead] = []

#     for idx, row in enumerate(reader, start=2):
#         total_rows += 1
#         try:
#             cleaned = {
#                 k: (v.strip() if isinstance(v, str) and v.strip() != "" else None)
#                 for k, v in row.items()
#             }
#             cleaned = {k: v for k, v in cleaned.items() if k in LEAD_COLUMNS}

#             if cleaned.get("custom_fields"):
#                 try:
#                     cleaned["custom_fields"] = json.loads(cleaned["custom_fields"])
#                 except (json.JSONDecodeError, TypeError):
#                     cleaned["custom_fields"] = {}

#             if cleaned.get("expected_close_date"):
#                 try:
#                     cleaned["expected_close_date"] = datetime.strptime(
#                         str(cleaned["expected_close_date"]), "%Y-%m-%d"
#                     ).date()
#                 except (ValueError, TypeError):
#                     cleaned["expected_close_date"] = None

#             if cleaned.get("estimated_value") is not None:
#                 try:
#                     cleaned["estimated_value"] = Decimal(str(cleaned["estimated_value"]))
#                 except (ValueError, TypeError):
#                     cleaned["estimated_value"] = Decimal("0")

#             for f in ("assigned_to", "company_id", "contact_id", "score"):
#                 if cleaned.get(f) is not None:
#                     try:
#                         cleaned[f] = int(cleaned[f])
#                     except (ValueError, TypeError):
#                         cleaned[f] = None

#             lead_in = LeadCreate(**cleaned)

#             if current_user.role == EXECUTIVE_ROLE:
#                 lead_in.assigned_to = current_user.id

#             manual_assigned_to = lead_in.assigned_to

#             nested = db.begin_nested()
#             try:
#                 lead_data = lead_in.model_dump(exclude_none=True)
#                 lead_data.pop("assigned_to", None)

#                 lead = Lead(
#                     **lead_data,
#                     tenant_id=tenant_id,
#                     status="new",
#                     score=0,
#                     assigned_to=manual_assigned_to,
#                 )
#                 db.add(lead)
#                 db.flush()
#                 nested.commit()
#                 imported += 1
#                 created_leads.append(lead)
#             except Exception:
#                 nested.rollback()
#                 raise

#         except Exception as e:
#             failed += 1
#             errors.append(f"Row {idx}: {str(e)}")
#             continue

#     unassigned = [l for l in created_leads if not l.assigned_to]
#     if unassigned:
#         assigned_count = bulk_auto_assign_leads(db, unassigned)
#         logger.info(f"Bulk auto-assigned {assigned_count} leads from import (tenant {tenant_id})")

#     try:
#         db.commit()
#     except Exception as e:
#         db.rollback()
#         return LeadImportResult(
#             total_rows=total_rows,
#             imported=0,
#             failed=total_rows,
#             errors=[f"Commit failed: {str(e)}"],
#         )

#     return LeadImportResult(
#         total_rows=total_rows,
#         imported=imported,
#         failed=failed,
#         errors=errors,
#     )


# # ════════════════════════════════════════════════════════════
# # CREATE (Manual) — AUTO-ASSIGN ENABLED (UPDATED)
# # ════════════════════════════════════════════════════════════
# @router.post("", response_model=LeadResponse, status_code=201)
# def create_lead(
#     payload: LeadCreate,
#     request: Request,
#     user: User = Depends(require_feature_permission("leads", "create")),
#     db: Session = Depends(get_db),
# ):
#     if not user.tenant_id:
#         raise HTTPException(400, "User has no tenant")

#     if user.role == EXECUTIVE_ROLE:
#         assigned_to = user.id
#     elif payload.assigned_to:
#         if user.role == MANAGER_ROLE:
#             target = db.query(User).filter(User.id == payload.assigned_to).first()
#             if not target:
#                 raise HTTPException(404, "Assignee not found")
#             if not (
#                 target.invited_by == user.id
#                 or getattr(target, "manager_id", None) == user.id
#                 or target.id == user.id
#             ):
#                 raise HTTPException(403, "You can only assign leads to your team")
#         assigned_to = payload.assigned_to
#     else:
#         assigned_to = None

#     lead = Lead(
#         tenant_id=user.tenant_id,
#         name=payload.name,
#         email=payload.email,
#         phone=payload.phone,
#         company_name=payload.company_name if hasattr(payload, 'company_name') else payload.company,
#         message=payload.message,
#         source=payload.source or "manual",
#         status="new",
#         priority=payload.priority or "medium",
#         estimated_value=payload.estimated_value or 0,
#         assigned_to=assigned_to,
#         custom_fields=payload.custom_fields or {},
#     )
#     db.add(lead)
#     db.flush()

#     if not lead.assigned_to:
#         auto_assign_lead(db, lead)
#         db.flush()

#     AuditService(db).log_created_obj(
#         entity_obj=lead, tenant_id=user.tenant_id, user=user, request=request,
#     )

#     if lead.assigned_to and lead.assigned_to != user.id:
#         try:
#             NotificationService(db).notify_lead_assigned(
#                 user_id=lead.assigned_to,
#                 tenant_id=user.tenant_id,
#                 lead_id=lead.id,
#                 lead_name=lead.name or lead.email or f"Lead #{lead.id}",
#             )
#         except Exception as e:
#             logger.exception("Notification failed: %s", e)

#     db.commit()
#     db.refresh(lead)
    
#     # ⭐ RETURN WITH ASSIGNEE DETAILS
#     return _attach_assignee_details(lead, db)


# # ════════════════════════════════════════════════════════════
# # ⭐ 360° VIEW — MUST come BEFORE /{lead_id} route
# # ════════════════════════════════════════════════════════════
# @router.get("/{lead_id}/360")
# def get_lead_360(
#     lead_id: int,
#     user: User = Depends(require_feature_permission("leads", "view")),
#     db: Session = Depends(get_db),
# ):
#     """
#     Aggregated 360° view of a lead:
#     profile, company, contact, schedules, tasks, proposals, timeline, stats.
#     """
#     lead = db.query(Lead).filter(Lead.id == lead_id).first()
#     if not lead:
#         raise HTTPException(404, "Lead not found")
#     ensure_can_view_lead(user, lead, db)

#     now = datetime.now(timezone.utc)
#     cf = lead.custom_fields or {}

#     # ── Basic info ──
#     profile = {
#         "id": lead.id,
#         "name": lead.name,
#         "email": lead.email,
#         "phone": lead.phone,
#         "designation": getattr(lead, "designation", None) or cf.get("designation"),
#         "company_name": getattr(lead, "company_name", None),
#         "industry": cf.get("industry") or getattr(lead, "industry", None),
#         "city": cf.get("city") or getattr(lead, "city", None),
#         "country": cf.get("country") or getattr(lead, "country", None),
#         "source": getattr(lead, "source", None),
#         "status": getattr(lead, "status", None),
#         "priority": getattr(lead, "priority", None),
#         "score": getattr(lead, "score", 0),
#         "estimated_value": float(getattr(lead, "estimated_value", 0) or 0),
#         "assigned_to": getattr(lead, "assigned_to", None),
#         "assigned_to_name": None,
#         "assigned_to_phone": None, # ⭐ Added to 360 view
#         "message": getattr(lead, "message", None),
#         "created_at": getattr(lead, "created_at", None),
#         "updated_at": getattr(lead, "updated_at", None),
#         "contact_id": getattr(lead, "contact_id", None),
#         "company_id": getattr(lead, "company_id", None),
#     }

#     if profile["assigned_to"]:
#         assignee = db.query(User).filter(User.id == profile["assigned_to"]).first()
#         if assignee:
#             profile["assigned_to_name"] = (
#                 getattr(assignee, "full_name", None) or assignee.email
#             )
#             profile["assigned_to_phone"] = getattr(assignee, "phone", None) # ⭐ Added

#     # ── Company info ──
#     company = None
#     if profile["company_id"]:
#         c = db.query(Company).filter(Company.id == profile["company_id"]).first()
#         if c:
#             company = {
#                 "id": c.id,
#                 "name": c.name,
#                 "industry": getattr(c, "industry", None),
#                 "location": getattr(c, "location", None),
#                 "website": getattr(c, "website", None),
#             }

#     # ── Contact info ──
#     contact = None
#     if profile["contact_id"]:
#         ct = db.query(Contact).filter(Contact.id == profile["contact_id"]).first()
#         if ct:
#             contact = {
#                 "id": ct.id,
#                 "first_name": getattr(ct, "first_name", None),
#                 "last_name": getattr(ct, "last_name", None),
#                 "email": getattr(ct, "email", None),
#                 "phone": getattr(ct, "phone", None),
#                 "designation": getattr(ct, "designation", None),
#             }

#     # ── Schedules ──
#     all_schedules_raw = (
#         db.query(LeadSchedule)
#         .filter(LeadSchedule.lead_id == lead.id)
#         .order_by(LeadSchedule.scheduled_at.desc())
#         .all()
#     )

#     all_schedules = []
#     for s in all_schedules_raw:
#         try:
#             all_schedules.append({
#                 "id": s.id,
#                 "activity_type": s.activity_type,
#                 "display_type": getattr(s, "display_type", None) or s.activity_type,
#                 "title": s.title,
#                 "notes": s.notes,
#                 "status": _status_str(s.status),
#                 "priority": _status_str(getattr(s, "priority", "medium")),
#                 "scheduled_at": s.scheduled_at,
#                 "duration_minutes": s.duration_minutes,
#                 "reminder_minutes_before": getattr(s, "reminder_minutes_before", 5),
#                 "attachment_url": getattr(s, "attachment_url", None),
#                 "attachment_name": getattr(s, "attachment_name", None),
#                 "completed_at": getattr(s, "completed_at", None),
#             })
#         except Exception as e:
#             logger.warning(f"Skipping schedule {getattr(s, 'id', '?')}: {e}")

#     upcoming_schedules = [
#         s for s in all_schedules
#         if _aware_utc(s["scheduled_at"]) is not None
#         and _aware_utc(s["scheduled_at"]) >= now
#         and s["status"] == "pending"
#     ][::-1]

#     past_schedules = [
#         s for s in all_schedules
#         if not (
#             _aware_utc(s["scheduled_at"]) is not None
#             and _aware_utc(s["scheduled_at"]) >= now
#             and s["status"] == "pending"
#         )
#     ]

#     # ── Follow-up tasks ──
#     tasks = []
#     if FollowupTask is not None:
#         try:
#             ftasks = (
#                 db.query(FollowupTask)
#                 .filter(FollowupTask.lead_id == lead.id)
#                 .order_by(desc(FollowupTask.created_at))
#                 .limit(20)
#                 .all()
#             )
#             tasks = [
#                 {
#                     "id": t.id,
#                     "title": getattr(t, "title", None) or getattr(t, "subject", None) or "Task",
#                     "status": _status_str(getattr(t, "status", None)),
#                     "due_at": getattr(t, "due_at", None) or getattr(t, "due_date", None),
#                     "created_at": getattr(t, "created_at", None),
#                 }
#                 for t in ftasks
#             ]
#         except Exception as e:
#             logger.warning(f"FollowupTask fetch failed: {e}")
#             tasks = []

#     # ── Proposals ──
#     proposals = []
#     if Proposal is not None:
#         try:
#             props = (
#                 db.query(Proposal)
#                 .filter(Proposal.lead_id == lead.id)
#                 .order_by(desc(Proposal.created_at))
#                 .limit(20)
#                 .all()
#             )
#             proposals = [
#                 {
#                     "id": p.id,
#                     "title": getattr(p, "title", None) or "Proposal",
#                     "status": _status_str(getattr(p, "status", None)),
#                     "amount": float(getattr(p, "amount", 0) or 0),
#                     "created_at": p.created_at,
#                 }
#                 for p in props
#             ]
#         except Exception as e:
#             logger.warning(f"Proposal fetch failed: {e}")
#             proposals = []

#     # ── Timeline ──
#     timeline = []

#     if profile["created_at"]:
#         timeline.append({
#             "type": "created",
#             "at": profile["created_at"],
#             "title": "Lead created",
#             "description": f"Source: {profile['source'] or 'manual'}",
#         })

#     if profile["updated_at"] and profile["created_at"]:
#         if _aware_utc(profile["updated_at"]) != _aware_utc(profile["created_at"]):
#             timeline.append({
#                 "type": "updated",
#                 "at": profile["updated_at"],
#                 "title": "Lead updated",
#                 "description": None,
#             })

#     for s in all_schedules:
#         timeline.append({
#             "type": "schedule",
#             "subtype": s["activity_type"],
#             "at": s["scheduled_at"],
#             "title": s["title"],
#             "description": s["notes"],
#             "status": s["status"],
#             "schedule_id": s["id"],
#         })
#         if s.get("completed_at"):
#             timeline.append({
#                 "type": "schedule_completed",
#                 "at": s["completed_at"],
#                 "title": f"Completed: {s['title']}",
#                 "description": None,
#             })

#     for t in tasks:
#         timeline.append({
#             "type": "task",
#             "at": t.get("created_at"),
#             "title": t.get("title") or "Follow-up task",
#             "description": f"Status: {t.get('status')}",
#         })

#     for p in proposals:
#         timeline.append({
#             "type": "proposal",
#             "at": p.get("created_at"),
#             "title": p.get("title") or "Proposal",
#             "description": f"Status: {p.get('status')} · ₹{p.get('amount', 0):,.0f}",
#         })

#     for t in timeline:
#         t["at"] = _aware_utc(t.get("at"))

#     timeline = sorted(
#         [t for t in timeline if t.get("at")],
#         key=lambda x: x["at"],
#         reverse=True,
#     )[:50]

#     # ── Stats ──
#     total_schedules = len(all_schedules)
#     completed = sum(1 for s in all_schedules if s["status"] == "completed")
#     pending = sum(1 for s in all_schedules if s["status"] == "pending")
#     overdue = sum(
#         1 for s in all_schedules
#         if s["status"] == "pending"
#         and _aware_utc(s["scheduled_at"]) is not None
#         and _aware_utc(s["scheduled_at"]) < now
#     )

#     next_schedule = None
#     if upcoming_schedules:
#         ns = upcoming_schedules[0]
#         next_schedule = {
#             "id": ns["id"],
#             "title": ns["title"],
#             "activity_type": ns["activity_type"],
#             "scheduled_at": ns["scheduled_at"],
#         }

#     stats = {
#         "total_schedules": total_schedules,
#         "completed_schedules": completed,
#         "pending_schedules": pending,
#         "overdue_schedules": overdue,
#         "total_proposals": len(proposals),
#         "total_tasks": len(tasks),
#         "estimated_value": profile["estimated_value"],
#         "next_schedule": next_schedule,
#     }

#     return {
#         "profile": profile,
#         "company": company,
#         "contact": contact,
#         "schedules": {
#             "upcoming": upcoming_schedules,
#             "past": past_schedules,
#         },
#         "tasks": tasks,
#         "proposals": proposals,
#         "timeline": timeline,
#         "stats": stats,
#     }


# # ════════════════════════════════════════════════════════════
# # GET SINGLE (UPDATED: Assignee Name & Phone)
# # ════════════════════════════════════════════════════════════
# @router.get("/{lead_id}", response_model=LeadResponse)
# def get_lead(
#     lead_id: int,
#     user: User = Depends(require_feature_permission("leads", "view")),
#     db: Session = Depends(get_db),
# ):
#     lead = db.query(Lead).filter(Lead.id == lead_id).first()
#     if not lead:
#         raise HTTPException(404, "Lead not found")
#     ensure_can_view_lead(user, lead, db)

#     # ⭐ RETURN WITH ASSIGNEE DETAILS
#     return _attach_assignee_details(lead, db)


# # ════════════════════════════════════════════════════════════
# # UPDATE (UPDATED: Assignee Name & Phone)
# # ════════════════════════════════════════════════════════════
# @router.put("/{lead_id}", response_model=LeadResponse)
# def update_lead(
#     lead_id: int,
#     payload: LeadUpdate,
#     request: Request,
#     user: User = Depends(require_feature_permission("leads", "edit")),
#     db: Session = Depends(get_db),
# ):
#     lead = db.query(Lead).filter(Lead.id == lead_id).first()
#     if not lead:
#         raise HTTPException(404, "Lead not found")
#     ensure_can_view_lead(user, lead, db)

#     before = {c.name: getattr(lead, c.name) for c in lead.__table__.columns}
#     old_assigned_to = lead.assigned_to

#     update_data = payload.model_dump(exclude_unset=True)

#     if user.role == EXECUTIVE_ROLE and "assigned_to" in update_data:
#         if update_data["assigned_to"] not in (user.id, None):
#             raise HTTPException(403, "Executives can only keep leads assigned to themselves")

#     if user.role == MANAGER_ROLE and "assigned_to" in update_data:
#         new_assignee = update_data["assigned_to"]
#         if new_assignee is not None:
#             target = db.query(User).filter(User.id == new_assignee).first()
#             if not target:
#                 raise HTTPException(404, "Assignee not found")
#             if not (
#                 target.invited_by == user.id
#                 or getattr(target, "manager_id", None) == user.id
#                 or target.id == user.id
#             ):
#                 raise HTTPException(403, "You can only assign leads to your team")

#     for key, value in update_data.items():
#         setattr(lead, key, value)
#     db.flush()

#     after = {c.name: getattr(lead, c.name) for c in lead.__table__.columns}
#     svc = AuditService(db)
#     changes = svc.diff(before, after, ignore_fields=["updated_at"])
#     if changes:
#         svc.log_updated_obj(
#             entity_obj=lead, tenant_id=lead.tenant_id, user=user,
#             changes=changes, request=request,
#         )

#     new_assigned_to = lead.assigned_to
#     if new_assigned_to and new_assigned_to != old_assigned_to:
#         try:
#             NotificationService(db).notify_lead_assigned(
#                 user_id=new_assigned_to,
#                 tenant_id=lead.tenant_id,
#                 lead_id=lead.id,
#                 lead_name=lead.name or lead.email or f"Lead #{lead.id}",
#             )
#         except Exception as e:
#             logger.exception("Notification failed: %s", e)

#     db.commit()
#     db.refresh(lead)
    
#     # ⭐ RETURN WITH ASSIGNEE DETAILS
#     return _attach_assignee_details(lead, db)


# # ════════════════════════════════════════════════════════════
# # PATCH STATUS — AUTO FOLLOW-UP ON CALL STATUSES (UPDATED)
# # ════════════════════════════════════════════════════════════
# @router.patch("/{lead_id}/status", response_model=LeadResponse)
# def update_lead_status(
#     lead_id: int,
#     payload: LeadStatusUpdate,
#     request: Request,
#     user: User = Depends(require_feature_permission("leads", "edit")),
#     db: Session = Depends(get_db),
# ):
#     lead = db.query(Lead).filter(Lead.id == lead_id).first()
#     if not lead:
#         raise HTTPException(404, "Lead not found")
#     ensure_can_view_lead(user, lead, db)

#     old_status = lead.status
#     new_status = payload.status

#     if old_status == new_status:
#         # ⭐ RETURN WITH ASSIGNEE DETAILS
#         return _attach_assignee_details(lead, db)

#     lead.status = new_status
#     db.flush()

#     AuditService(db).log_updated_obj(
#         entity_obj=lead, tenant_id=lead.tenant_id, user=user,
#         changes={"status": {"before": old_status, "after": new_status}},
#         request=request,
#     )

#     if new_status in ("attempt_to_call", "call_again"):
#         from datetime import timedelta
#         from app.models.lead_schedule import LeadSchedule, ScheduleStatus

#         schedule = LeadSchedule(
#             tenant_id=lead.tenant_id,
#             lead_id=lead.id,
#             user_id=lead.assigned_to or user.id,
#             activity_type="call",
#             activity_label="Follow-up Call",
#             title=f"Call Again: {lead.name or lead.email or f'Lead #{lead.id}'}",
#             notes=(
#                 f"Auto-created after status changed from '{old_status}' to '{new_status}'. "
#                 f"Please follow up with the lead."
#             ),
#             scheduled_at=datetime.now(timezone.utc) + timedelta(days=1),
#             duration_minutes=15,
#             reminder_minutes_before=10,
#             priority="high" if new_status == "call_again" else "medium",
#             status=ScheduleStatus.PENDING,
#         )
#         db.add(schedule)

#         if lead.assigned_to:
#             try:
#                 NotificationService(db).notify_lead_assigned(
#                     user_id=lead.assigned_to,
#                     tenant_id=lead.tenant_id,
#                     lead_id=lead.id,
#                     lead_name=lead.name or lead.email or f"Lead #{lead.id}",
#                 )
#             except Exception as e:
#                 logger.exception("Notification failed: %s", e)

#     db.commit()
#     db.refresh(lead)
    
#     # ⭐ RETURN WITH ASSIGNEE DETAILS
#     return _attach_assignee_details(lead, db)

# # ════════════════════════════════════════════════════════════
# # DELETE
# # ════════════════════════════════════════════════════════════
# @router.delete("/{lead_id}", status_code=204)
# def delete_lead(
#     lead_id: int,
#     request: Request,
#     user: User = Depends(require_feature_permission("leads", "delete")),
#     db: Session = Depends(get_db),
# ):
#     lead = db.query(Lead).filter(Lead.id == lead_id).first()
#     if not lead:
#         raise HTTPException(404, "Lead not found")
#     ensure_can_view_lead(user, lead, db)

#     AuditService(db).log_deleted_obj(
#         entity_obj=lead, tenant_id=lead.tenant_id, user=user, request=request,
#     )

#     db.delete(lead)
#     db.commit()
#     return None


# # ════════════════════════════════════════════════════════════
# # BULK RE-ASSIGN
# # ════════════════════════════════════════════════════════════
# @router.post("/reassign-all")
# def reassign_all_leads(
#     user: User = Depends(require_feature_permission("leads", "edit")),
#     db: Session = Depends(get_db),
# ):
#     if user.role not in (SA_CONST, ADMIN_ROLE, MANAGER_ROLE):
#         raise HTTPException(403, "Only admins/managers can reassign")

#     if not user.tenant_id:
#         raise HTTPException(400, "User has no tenant")

#     from app.services.lead_service import get_assignable_users

#     users = get_assignable_users(db, user.tenant_id)
#     if not users:
#         raise HTTPException(400, "No assignable users found")

#     leads = (
#         db.query(Lead)
#         .filter(
#             Lead.tenant_id == user.tenant_id,
#             Lead.status.in_(["new", "contacted", "qualified"]),
#         )
#         .order_by(Lead.created_at)
#         .all()
#     )

#     if not leads:
#         return {"total_leads": 0, "reassigned": 0, "users": len(users)}

#     for lead in leads:
#         lead.assigned_to = None
#     db.flush()

#     reassigned = bulk_auto_assign_leads(db, leads)

#     db.commit()

#     return {
#         "total_leads": len(leads),
#         "reassigned": reassigned,
#         "users": len(users),
#     }





from fastapi import APIRouter, Depends, HTTPException, Query, Request, UploadFile, File
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import Optional, List, Dict, Any
from fastapi.responses import StreamingResponse
import csv
import io
import json
import logging
import pandas as pd
import math
from io import StringIO
from datetime import datetime, timezone
from decimal import Decimal

from app.db.database import get_db
from app.core.deps import get_current_user
from app.core.permissions import require_feature_permission
from app.core.constants import (
    SUPER_ADMIN_ROLE as SA_CONST,
    ADMIN_ROLE,
    MANAGER_ROLE,
    EXECUTIVE_ROLE,
)
from app.core.scoping import scope_leads, ensure_can_view_lead
from app.services.audit_service import AuditService
from app.services.notification_service import NotificationService
from app.services.lead_service import auto_assign_lead, bulk_auto_assign_leads
from app.models.user import User
from app.models.lead import Lead
from app.models.company import Company
from app.models.contact import Contact
from app.models.fintech import LoanApplication
from app.services.fintech_workflow import lead_is_won, create_draft_from_lead
from app.models.lead_schedule import LeadSchedule, ScheduleStatus
from app.schemas.lead import (
    LeadCreate,
    LeadUpdate,
    LeadResponse,
    LeadStatusUpdate,
    LeadImportResult,
)

# ── Optional models (present in most projects) ──
try:
    from app.models.proposal import Proposal
except ImportError:
    Proposal = None

try:
    from app.models.Followup import FollowupTask
except ImportError:
    FollowupTask = None

try:
    from app.models.task import Task
except ImportError:
    Task = None


logger = logging.getLogger(__name__)

router = APIRouter(prefix="/leads", tags=["Leads"])


# ════════════════════════════════════════════════════════════
# HELPER — datetime timezone normalization
# ════════════════════════════════════════════════════════════
def _aware_utc(dt):
    """
    Convert any datetime to timezone-aware UTC.
    Safe for None / strings / naive datetimes.
    """
    if dt is None:
        return None
    if isinstance(dt, str):
        try:
            dt = datetime.fromisoformat(dt.replace("Z", "+00:00"))
        except (ValueError, TypeError):
            return None
    if isinstance(dt, datetime):
        if dt.tzinfo is None:
            return dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc)
    return None


def _status_str(val) -> str:
    """Get string value from Enum or plain string."""
    if val is None:
        return ""
    return val.value if hasattr(val, "value") else str(val)


# ════════════════════════════════════════════════════════════
# HELPER — Attach Assignee Details to Lead Response
# ════════════════════════════════════════════════════════════
def _attach_assignee_details(lead: Lead, db: Session) -> LeadResponse:
    """Helper for single lead endpoints (get, create, update)"""
    response = LeadResponse.model_validate(lead)
    
    if lead.assigned_to:
        assignee = db.query(User).filter(User.id == lead.assigned_to).first()
        if assignee:
            response.assigned_to_name = getattr(assignee, "full_name", None) or getattr(assignee, "email", "Unknown")
            response.assigned_to_phone = getattr(assignee, "phone", None)
            
    if lead.company_id:
        company = db.query(Company).filter(Company.id == lead.company_id).first()
        if company:
            response.company_name = company.name

    if lead.contact_id:
        contact = db.query(Contact).filter(Contact.id == lead.contact_id).first()
        if contact:
            full_name = f"{contact.first_name or ''} {contact.last_name or ''}".strip()
            response.contact_name = full_name or None

    return response


# ════════════════════════════════════════════════════════════
# ⭐ HELPER — Auto-create Loan when Lead becomes "Won"
# ════════════════════════════════════════════════════════════
def _trigger_loan_from_won_lead(db: Session, lead: Lead, user: User) -> Optional[LoanApplication]:
    """
    Jab lead 'won' ho jaye, toh automatically Loan Application create karo.
    Idempotent: agar already exists toh skip karo.
    """
    if not lead_is_won(lead):
        return None
    
    # Check if loan already exists
    existing = db.query(LoanApplication).filter(
        LoanApplication.lead_id == lead.id,
        LoanApplication.tenant_id == lead.tenant_id,
    ).first()
    
    if existing:
        return existing
    
    try:
        new_loan = create_draft_from_lead(db, lead, user.id)
        logger.info(f"✅ Auto-created Loan {new_loan.application_number} from Won Lead {lead.id}")
        
        # ⭐ Optional: Notification
        try:
            NotificationService(db).notify_lead_assigned(
                user_id=user.id,
                tenant_id=lead.tenant_id,
                lead_id=lead.id,
                lead_name=f"Loan {new_loan.application_number} created for {lead.name}",
            )
        except Exception:
            pass  # Notification fail ho toh loan creation rok na sake
        
        return new_loan
    except Exception as e:
        logger.exception(f"❌ Failed to create loan from won lead {lead.id}: {e}")
        return None


# ════════════════════════════════════════════════════════════
# LIST (UPDATED: Pagination + Priority + Date Filters)
# ════════════════════════════════════════════════════════════
@router.get("")
def list_leads(
    status_filter: Optional[str] = Query(None, alias="status"),
    source: Optional[str] = None,
    priority: Optional[str] = None,
    search: Optional[str] = None,
    from_date: Optional[str] = Query(None),
    to_date: Optional[str] = Query(None),
    page: int = Query(1, ge=1, description="Page number"),
    size: int = Query(20, ge=1, le=100, description="Items per page"),
    user: User = Depends(require_feature_permission("leads", "view")),
    db: Session = Depends(get_db),
):
    query = db.query(Lead)
    query = scope_leads(query, user, db)

    if status_filter:
        query = query.filter(Lead.status == status_filter)
    if source:
        query = query.filter(Lead.source == source)
    if priority:
        query = query.filter(Lead.priority == priority)
    if search:
        query = query.filter(
            (Lead.name.ilike(f"%{search}%")) |
            (Lead.email.ilike(f"%{search}%")) |
            (Lead.phone.ilike(f"%{search}%"))
        )

    if from_date:
        try:
            from_dt = datetime.strptime(from_date, "%Y-%m-%d").replace(
                hour=0, minute=0, second=0, microsecond=0
            )
            query = query.filter(Lead.created_at >= from_dt)
        except ValueError:
            raise HTTPException(400, "Invalid from_date. Use YYYY-MM-DD")

    if to_date:
        try:
            to_dt = datetime.strptime(to_date, "%Y-%m-%d").replace(
                hour=23, minute=59, second=59, microsecond=999999
            )
            query = query.filter(Lead.created_at <= to_dt)
        except ValueError:
            raise HTTPException(400, "Invalid to_date. Use YYYY-MM-DD")

    total_items = query.count()
    offset = (page - 1) * size
    leads = query.order_by(desc(Lead.created_at)).offset(offset).limit(size).all()

    # ⭐ FETCH ALL ASSIGNED USERS AT ONCE
    assignee_ids = list(set([l.assigned_to for l in leads if l.assigned_to]))
    users_map = {}
    if assignee_ids:
        users = db.query(User).filter(User.id.in_(assignee_ids)).all()
        users_map = {u.id: u for u in users}

    response_list = []
    for lead in leads:
        lead_dict = lead.__dict__.copy()
        
        if lead.assigned_to and lead.assigned_to in users_map:
            assignee = users_map[lead.assigned_to]
            lead_dict["assigned_to_name"] = getattr(assignee, "full_name", None) or getattr(assignee, "email", "Unknown")
            lead_dict["assigned_to_phone"] = getattr(assignee, "phone", None)
            
        response_list.append(LeadResponse(**lead_dict))

    total_pages = math.ceil(total_items / size) if size > 0 else 0

    return {
        "items": response_list,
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
# STATS
# ════════════════════════════════════════════════════════════
@router.get("/stats")
def lead_stats(
    user: User = Depends(require_feature_permission("leads", "view")),
    db: Session = Depends(get_db),
):
    query = db.query(Lead)
    query = scope_leads(query, user, db)

    return {
        "total": query.count(),
        "new": query.filter(Lead.status == "new").count(),
        "attempt_to_call": query.filter(Lead.status == "attempt_to_call").count(), 
        "call_again": query.filter(Lead.status == "call_again").count(), 
        "contacted": query.filter(Lead.status == "contacted").count(),
        "qualified": query.filter(Lead.status == "qualified").count(),
        "proposal_sent": query.filter(Lead.status == "proposal_sent").count(), 
        "negotiation": query.filter(Lead.status == "negotiation").count(),
        "won": query.filter(Lead.status == "won").count(),
        "lost": query.filter(Lead.status == "lost").count(),
    }


# ════════════════════════════════════════════════════════════
# EXPORT — with date filter
# ════════════════════════════════════════════════════════════
@router.get("/export")
def export_leads(
    format: str = "csv",
    status: Optional[str] = None,
    source: Optional[str] = None,
    priority: Optional[str] = None,
    assigned_to: Optional[int] = None,
    from_date: Optional[str] = Query(None, description="Start date YYYY-MM-DD"),
    to_date: Optional[str] = Query(None, description="End date YYYY-MM-DD"),
    user: User = Depends(require_feature_permission("leads", "view")),
    db: Session = Depends(get_db),
):
    if format not in ("csv", "json"):
        raise HTTPException(400, "format must be 'csv' or 'json'")

    query = db.query(Lead)
    query = scope_leads(query, user, db)

    if status:
        query = query.filter(Lead.status == status)
    if source:
        query = query.filter(Lead.source == source)
    if priority:
        query = query.filter(Lead.priority == priority)
    if assigned_to:
        query = query.filter(Lead.assigned_to == assigned_to)

    if from_date:
        try:
            from_dt = datetime.strptime(from_date, "%Y-%m-%d").replace(
                hour=0, minute=0, second=0, microsecond=0
            )
            query = query.filter(Lead.created_at >= from_dt)
        except ValueError:
            raise HTTPException(400, "Invalid from_date. Use YYYY-MM-DD")

    if to_date:
        try:
            to_dt = datetime.strptime(to_date, "%Y-%m-%d").replace(
                hour=23, minute=59, second=59, microsecond=999999
            )
            query = query.filter(Lead.created_at <= to_dt)
        except ValueError:
            raise HTTPException(400, "Invalid to_date. Use YYYY-MM-DD")

    if from_date and to_date and from_date > to_date:
        raise HTTPException(400, "from_date cannot be after to_date")

    leads = query.order_by(desc(Lead.created_at)).all()
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")

    date_suffix = ""
    if from_date and to_date:
        date_suffix = f"_{from_date}_to_{to_date}"
    elif from_date:
        date_suffix = f"_from_{from_date}"
    elif to_date:
        date_suffix = f"_until_{to_date}"

    if format == "csv":
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow([
            "id", "name", "email", "phone", "company_name",
            "status", "priority", "estimated_value", "source",
            "message", "created_at",
        ])
        for lead in leads:
            writer.writerow([
                lead.id, lead.name or "", lead.email or "",
                lead.phone or "", lead.company_name or "", lead.status or "",
                lead.priority or "",
                float(lead.estimated_value) if lead.estimated_value else 0,
                lead.source or "", lead.message or "",
                lead.created_at.isoformat() if lead.created_at else "",
            ])
        output.seek(0)
        filename = f"leads_export{date_suffix}_{timestamp}.csv"
        return StreamingResponse(
            iter([output.getvalue()]),
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename={filename}"},
        )

    data = [
        {
            "id": lead.id, "name": lead.name, "email": lead.email,
            "phone": lead.phone, "company_name": lead.company_name,
            "status": lead.status, "priority": lead.priority,
            "estimated_value": float(lead.estimated_value) if lead.estimated_value else 0,
            "source": lead.source, "message": lead.message,
            "custom_fields": lead.custom_fields,
            "created_at": lead.created_at.isoformat() if lead.created_at else None,
        }
        for lead in leads
    ]
    filename = f"leads_export{date_suffix}_{timestamp}.json"
    return StreamingResponse(
        iter([json.dumps(data, indent=2)]),
        media_type="application/json",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )


# ════════════════════════════════════════════════════════════
# IMPORT (CSV) — AUTO-ASSIGN ENABLED
# ════════════════════════════════════════════════════════════
@router.post("/import", response_model=LeadImportResult)
async def import_leads(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    tenant_id = current_user.tenant_id
    if not tenant_id:
        raise HTTPException(400, "User has no tenant")

    content = await file.read()
    if file.filename.endswith(".csv"):
        try:
            decoded = content.decode("utf-8-sig")
            reader = list(csv.DictReader(StringIO(decoded)))
        except Exception as e:
            raise HTTPException(400, f"Invalid CSV file: {str(e)}")
    elif file.filename.endswith((".xls", ".xlsx")):
        try:
            df = pd.read_excel(io.BytesIO(content))
            df = df.where(pd.notnull(df), None)
            reader = df.to_dict(orient="records")
        except Exception as e:
            raise HTTPException(400, f"Invalid Excel file: {str(e)}")
    else:
        raise HTTPException(400, "Only CSV and Excel files are supported")
    
    LEAD_COLUMNS = {
        "name", "email", "phone", "company_name", "designation", "website",
        "industry", "country", "city", "message", "contact_person",
        "source", "status", "priority", "industry_group",
        "estimated_value", "expected_close_date",
        "company_id", "contact_id", "assigned_to",
        "score", "custom_fields",
    }

    total_rows = imported = failed = 0
    errors: List[str] = []
    created_leads: List[Lead] = []

    for idx, row in enumerate(reader, start=2):
        total_rows += 1
        try:
            cleaned = {
                k: (v.strip() if isinstance(v, str) and v.strip() != "" else None)
                for k, v in row.items()
            }
            cleaned = {k: v for k, v in cleaned.items() if k in LEAD_COLUMNS}

            if cleaned.get("custom_fields"):
                try:
                    cleaned["custom_fields"] = json.loads(cleaned["custom_fields"])
                except (json.JSONDecodeError, TypeError):
                    cleaned["custom_fields"] = {}

            if cleaned.get("expected_close_date"):
                try:
                    cleaned["expected_close_date"] = datetime.strptime(
                        str(cleaned["expected_close_date"]), "%Y-%m-%d"
                    ).date()
                except (ValueError, TypeError):
                    cleaned["expected_close_date"] = None

            if cleaned.get("estimated_value") is not None:
                try:
                    cleaned["estimated_value"] = Decimal(str(cleaned["estimated_value"]))
                except (ValueError, TypeError):
                    cleaned["estimated_value"] = Decimal("0")

            for f in ("assigned_to", "company_id", "contact_id", "score"):
                if cleaned.get(f) is not None:
                    try:
                        cleaned[f] = int(cleaned[f])
                    except (ValueError, TypeError):
                        cleaned[f] = None

            lead_in = LeadCreate(**cleaned)

            if current_user.role == EXECUTIVE_ROLE:
                lead_in.assigned_to = current_user.id

            manual_assigned_to = lead_in.assigned_to

            nested = db.begin_nested()
            try:
                lead_data = lead_in.model_dump(exclude_none=True)
                lead_data.pop("assigned_to", None)

                lead = Lead(
                    **lead_data,
                    tenant_id=tenant_id,
                    status="new",
                    score=0,
                    assigned_to=manual_assigned_to,
                )
                db.add(lead)
                db.flush()
                nested.commit()
                imported += 1
                created_leads.append(lead)
            except Exception:
                nested.rollback()
                raise

        except Exception as e:
            failed += 1
            errors.append(f"Row {idx}: {str(e)}")
            continue

    unassigned = [l for l in created_leads if not l.assigned_to]
    if unassigned:
        assigned_count = bulk_auto_assign_leads(db, unassigned)
        logger.info(f"Bulk auto-assigned {assigned_count} leads from import (tenant {tenant_id})")

    try:
        db.commit()
    except Exception as e:
        db.rollback()
        return LeadImportResult(
            total_rows=total_rows,
            imported=0,
            failed=total_rows,
            errors=[f"Commit failed: {str(e)}"],
        )

    return LeadImportResult(
        total_rows=total_rows,
        imported=imported,
        failed=failed,
        errors=errors,
    )


# ════════════════════════════════════════════════════════════
# CREATE (Manual) — AUTO-ASSIGN ENABLED (UPDATED)
# ════════════════════════════════════════════════════════════
@router.post("", response_model=LeadResponse, status_code=201)
def create_lead(
    payload: LeadCreate,
    request: Request,
    user: User = Depends(require_feature_permission("leads", "create")),
    db: Session = Depends(get_db),
):
    if not user.tenant_id:
        raise HTTPException(400, "User has no tenant")

    if user.role == EXECUTIVE_ROLE:
        assigned_to = user.id
    elif payload.assigned_to:
        if user.role == MANAGER_ROLE:
            target = db.query(User).filter(User.id == payload.assigned_to).first()
            if not target:
                raise HTTPException(404, "Assignee not found")
            if not (
                target.invited_by == user.id
                or getattr(target, "manager_id", None) == user.id
                or target.id == user.id
            ):
                raise HTTPException(403, "You can only assign leads to your team")
        assigned_to = payload.assigned_to
    else:
        assigned_to = None

    lead = Lead(
        tenant_id=user.tenant_id,
        name=payload.name,
        email=payload.email,
        phone=payload.phone,
        company_name=payload.company_name if hasattr(payload, 'company_name') else payload.company,
        message=payload.message,
        source=payload.source or "manual",
        status="new",
        priority=payload.priority or "medium",
        estimated_value=payload.estimated_value or 0,
        assigned_to=assigned_to,
        custom_fields=payload.custom_fields or {},
    )
    db.add(lead)
    db.flush()

    if not lead.assigned_to:
        auto_assign_lead(db, lead)
        db.flush()

    AuditService(db).log_created_obj(
        entity_obj=lead, tenant_id=user.tenant_id, user=user, request=request,
    )

    if lead.assigned_to and lead.assigned_to != user.id:
        try:
            NotificationService(db).notify_lead_assigned(
                user_id=lead.assigned_to,
                tenant_id=user.tenant_id,
                lead_id=lead.id,
                lead_name=lead.name or lead.email or f"Lead #{lead.id}",
            )
        except Exception as e:
            logger.exception("Notification failed: %s", e)

    db.commit()
    db.refresh(lead)
    
    return _attach_assignee_details(lead, db)


# ════════════════════════════════════════════════════════════
# ⭐ 360° VIEW — MUST come BEFORE /{lead_id} route
# ════════════════════════════════════════════════════════════
@router.get("/{lead_id}/360")
def get_lead_360(
    lead_id: int,
    user: User = Depends(require_feature_permission("leads", "view")),
    db: Session = Depends(get_db),
):
    """
    Aggregated 360° view of a lead:
    profile, company, contact, schedules, tasks, proposals, timeline, stats.
    """
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(404, "Lead not found")
    ensure_can_view_lead(user, lead, db)

    now = datetime.now(timezone.utc)
    cf = lead.custom_fields or {}

    profile = {
        "id": lead.id,
        "name": lead.name,
        "email": lead.email,
        "phone": lead.phone,
        "designation": getattr(lead, "designation", None) or cf.get("designation"),
        "company_name": getattr(lead, "company_name", None),
        "industry": cf.get("industry") or getattr(lead, "industry", None),
        "city": cf.get("city") or getattr(lead, "city", None),
        "country": cf.get("country") or getattr(lead, "country", None),
        "source": getattr(lead, "source", None),
        "status": getattr(lead, "status", None),
        "priority": getattr(lead, "priority", None),
        "score": getattr(lead, "score", 0),
        "estimated_value": float(getattr(lead, "estimated_value", 0) or 0),
        "assigned_to": getattr(lead, "assigned_to", None),
        "assigned_to_name": None,
        "assigned_to_phone": None,
        "message": getattr(lead, "message", None),
        "created_at": getattr(lead, "created_at", None),
        "updated_at": getattr(lead, "updated_at", None),
        "contact_id": getattr(lead, "contact_id", None),
        "company_id": getattr(lead, "company_id", None),
    }

    if profile["assigned_to"]:
        assignee = db.query(User).filter(User.id == profile["assigned_to"]).first()
        if assignee:
            profile["assigned_to_name"] = (
                getattr(assignee, "full_name", None) or assignee.email
            )
            profile["assigned_to_phone"] = getattr(assignee, "phone", None)

    company = None
    if profile["company_id"]:
        c = db.query(Company).filter(Company.id == profile["company_id"]).first()
        if c:
            company = {
                "id": c.id,
                "name": c.name,
                "industry": getattr(c, "industry", None),
                "location": getattr(c, "location", None),
                "website": getattr(c, "website", None),
            }

    contact = None
    if profile["contact_id"]:
        ct = db.query(Contact).filter(Contact.id == profile["contact_id"]).first()
        if ct:
            contact = {
                "id": ct.id,
                "first_name": getattr(ct, "first_name", None),
                "last_name": getattr(ct, "last_name", None),
                "email": getattr(ct, "email", None),
                "phone": getattr(ct, "phone", None),
                "designation": getattr(ct, "designation", None),
            }

    all_schedules_raw = (
        db.query(LeadSchedule)
        .filter(LeadSchedule.lead_id == lead.id)
        .order_by(LeadSchedule.scheduled_at.desc())
        .all()
    )

    all_schedules = []
    for s in all_schedules_raw:
        try:
            all_schedules.append({
                "id": s.id,
                "activity_type": s.activity_type,
                "display_type": getattr(s, "display_type", None) or s.activity_type,
                "title": s.title,
                "notes": s.notes,
                "status": _status_str(s.status),
                "priority": _status_str(getattr(s, "priority", "medium")),
                "scheduled_at": s.scheduled_at,
                "duration_minutes": s.duration_minutes,
                "reminder_minutes_before": getattr(s, "reminder_minutes_before", 5),
                "attachment_url": getattr(s, "attachment_url", None),
                "attachment_name": getattr(s, "attachment_name", None),
                "completed_at": getattr(s, "completed_at", None),
            })
        except Exception as e:
            logger.warning(f"Skipping schedule {getattr(s, 'id', '?')}: {e}")

    upcoming_schedules = [
        s for s in all_schedules
        if _aware_utc(s["scheduled_at"]) is not None
        and _aware_utc(s["scheduled_at"]) >= now
        and s["status"] == "pending"
    ][::-1]

    past_schedules = [
        s for s in all_schedules
        if not (
            _aware_utc(s["scheduled_at"]) is not None
            and _aware_utc(s["scheduled_at"]) >= now
            and s["status"] == "pending"
        )
    ]

    tasks = []
    if FollowupTask is not None:
        try:
            ftasks = (
                db.query(FollowupTask)
                .filter(FollowupTask.lead_id == lead.id)
                .order_by(desc(FollowupTask.created_at))
                .limit(20)
                .all()
            )
            tasks = [
                {
                    "id": t.id,
                    "title": getattr(t, "title", None) or getattr(t, "subject", None) or "Task",
                    "status": _status_str(getattr(t, "status", None)),
                    "due_at": getattr(t, "due_at", None) or getattr(t, "due_date", None),
                    "created_at": getattr(t, "created_at", None),
                }
                for t in ftasks
            ]
        except Exception as e:
            logger.warning(f"FollowupTask fetch failed: {e}")
            tasks = []

    proposals = []
    if Proposal is not None:
        try:
            props = (
                db.query(Proposal)
                .filter(Proposal.lead_id == lead.id)
                .order_by(desc(Proposal.created_at))
                .limit(20)
                .all()
            )
            proposals = [
                {
                    "id": p.id,
                    "title": getattr(p, "title", None) or "Proposal",
                    "status": _status_str(getattr(p, "status", None)),
                    "amount": float(getattr(p, "amount", 0) or 0),
                    "created_at": p.created_at,
                }
                for p in props
            ]
        except Exception as e:
            logger.warning(f"Proposal fetch failed: {e}")
            proposals = []

    timeline = []

    if profile["created_at"]:
        timeline.append({
            "type": "created",
            "at": profile["created_at"],
            "title": "Lead created",
            "description": f"Source: {profile['source'] or 'manual'}",
        })

    if profile["updated_at"] and profile["created_at"]:
        if _aware_utc(profile["updated_at"]) != _aware_utc(profile["created_at"]):
            timeline.append({
                "type": "updated",
                "at": profile["updated_at"],
                "title": "Lead updated",
                "description": None,
            })

    for s in all_schedules:
        timeline.append({
            "type": "schedule",
            "subtype": s["activity_type"],
            "at": s["scheduled_at"],
            "title": s["title"],
            "description": s["notes"],
            "status": s["status"],
            "schedule_id": s["id"],
        })
        if s.get("completed_at"):
            timeline.append({
                "type": "schedule_completed",
                "at": s["completed_at"],
                "title": f"Completed: {s['title']}",
                "description": None,
            })

    for t in tasks:
        timeline.append({
            "type": "task",
            "at": t.get("created_at"),
            "title": t.get("title") or "Follow-up task",
            "description": f"Status: {t.get('status')}",
        })

    for p in proposals:
        timeline.append({
            "type": "proposal",
            "at": p.get("created_at"),
            "title": p.get("title") or "Proposal",
            "description": f"Status: {p.get('status')} · ₹{p.get('amount', 0):,.0f}",
        })

    for t in timeline:
        t["at"] = _aware_utc(t.get("at"))

    timeline = sorted(
        [t for t in timeline if t.get("at")],
        key=lambda x: x["at"],
        reverse=True,
    )[:50]

    total_schedules = len(all_schedules)
    completed = sum(1 for s in all_schedules if s["status"] == "completed")
    pending = sum(1 for s in all_schedules if s["status"] == "pending")
    overdue = sum(
        1 for s in all_schedules
        if s["status"] == "pending"
        and _aware_utc(s["scheduled_at"]) is not None
        and _aware_utc(s["scheduled_at"]) < now
    )

    next_schedule = None
    if upcoming_schedules:
        ns = upcoming_schedules[0]
        next_schedule = {
            "id": ns["id"],
            "title": ns["title"],
            "activity_type": ns["activity_type"],
            "scheduled_at": ns["scheduled_at"],
        }

    stats = {
        "total_schedules": total_schedules,
        "completed_schedules": completed,
        "pending_schedules": pending,
        "overdue_schedules": overdue,
        "total_proposals": len(proposals),
        "total_tasks": len(tasks),
        "estimated_value": profile["estimated_value"],
        "next_schedule": next_schedule,
    }

    return {
        "profile": profile,
        "company": company,
        "contact": contact,
        "schedules": {
            "upcoming": upcoming_schedules,
            "past": past_schedules,
        },
        "tasks": tasks,
        "proposals": proposals,
        "timeline": timeline,
        "stats": stats,
    }


# ════════════════════════════════════════════════════════════
# GET SINGLE (UPDATED: Assignee Name & Phone)
# ════════════════════════════════════════════════════════════
@router.get("/{lead_id}", response_model=LeadResponse)
def get_lead(
    lead_id: int,
    user: User = Depends(require_feature_permission("leads", "view")),
    db: Session = Depends(get_db),
):
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(404, "Lead not found")
    ensure_can_view_lead(user, lead, db)

    return _attach_assignee_details(lead, db)


# ════════════════════════════════════════════════════════════
# UPDATE (UPDATED: Auto-create Loan if Won)
# ════════════════════════════════════════════════════════════
@router.put("/{lead_id}", response_model=LeadResponse)
def update_lead(
    lead_id: int,
    payload: LeadUpdate,
    request: Request,
    user: User = Depends(require_feature_permission("leads", "edit")),
    db: Session = Depends(get_db),
):
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(404, "Lead not found")
    ensure_can_view_lead(user, lead, db)

    before = {c.name: getattr(lead, c.name) for c in lead.__table__.columns}
    old_assigned_to = lead.assigned_to

    update_data = payload.model_dump(exclude_unset=True)

    if user.role == EXECUTIVE_ROLE and "assigned_to" in update_data:
        if update_data["assigned_to"] not in (user.id, None):
            raise HTTPException(403, "Executives can only keep leads assigned to themselves")

    if user.role == MANAGER_ROLE and "assigned_to" in update_data:
        new_assignee = update_data["assigned_to"]
        if new_assignee is not None:
            target = db.query(User).filter(User.id == new_assignee).first()
            if not target:
                raise HTTPException(404, "Assignee not found")
            if not (
                target.invited_by == user.id
                or getattr(target, "manager_id", None) == user.id
                or target.id == user.id
            ):
                raise HTTPException(403, "You can only assign leads to your team")

    for key, value in update_data.items():
        setattr(lead, key, value)
    db.flush()

    after = {c.name: getattr(lead, c.name) for c in lead.__table__.columns}
    svc = AuditService(db)
    changes = svc.diff(before, after, ignore_fields=["updated_at"])
    if changes:
        svc.log_updated_obj(
            entity_obj=lead, tenant_id=lead.tenant_id, user=user,
            changes=changes, request=request,
        )

    new_assigned_to = lead.assigned_to
    if new_assigned_to and new_assigned_to != old_assigned_to:
        try:
            NotificationService(db).notify_lead_assigned(
                user_id=new_assigned_to,
                tenant_id=lead.tenant_id,
                lead_id=lead.id,
                lead_name=lead.name or lead.email or f"Lead #{lead.id}",
            )
        except Exception as e:
            logger.exception("Notification failed: %s", e)

    # ⭐ AUTO-CREATE LOAN IF LEAD IS WON
    _trigger_loan_from_won_lead(db, lead, user)

    db.commit()
    db.refresh(lead)
    
    return _attach_assignee_details(lead, db)


# ════════════════════════════════════════════════════════════
# PATCH STATUS — AUTO FOLLOW-UP + AUTO-CREATE LOAN
# ════════════════════════════════════════════════════════════
@router.patch("/{lead_id}/status", response_model=LeadResponse)
def update_lead_status(
    lead_id: int,
    payload: LeadStatusUpdate,
    request: Request,
    user: User = Depends(require_feature_permission("leads", "edit")),
    db: Session = Depends(get_db),
):
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(404, "Lead not found")
    ensure_can_view_lead(user, lead, db)

    old_status = lead.status
    new_status = payload.status

    if old_status == new_status:
        return _attach_assignee_details(lead, db)

    lead.status = new_status
    db.flush()

    AuditService(db).log_updated_obj(
        entity_obj=lead, tenant_id=lead.tenant_id, user=user,
        changes={"status": {"before": old_status, "after": new_status}},
        request=request,
    )

    if new_status in ("attempt_to_call", "call_again"):
        from datetime import timedelta
        from app.models.lead_schedule import LeadSchedule, ScheduleStatus

        schedule = LeadSchedule(
            tenant_id=lead.tenant_id,
            lead_id=lead.id,
            user_id=lead.assigned_to or user.id,
            activity_type="call",
            activity_label="Follow-up Call",
            title=f"Call Again: {lead.name or lead.email or f'Lead #{lead.id}'}",
            notes=(
                f"Auto-created after status changed from '{old_status}' to '{new_status}'. "
                f"Please follow up with the lead."
            ),
            scheduled_at=datetime.now(timezone.utc) + timedelta(days=1),
            duration_minutes=15,
            reminder_minutes_before=10,
            priority="high" if new_status == "call_again" else "medium",
            status=ScheduleStatus.PENDING,
        )
        db.add(schedule)

        if lead.assigned_to:
            try:
                NotificationService(db).notify_lead_assigned(
                    user_id=lead.assigned_to,
                    tenant_id=lead.tenant_id,
                    lead_id=lead.id,
                    lead_name=lead.name or lead.email or f"Lead #{lead.id}",
                )
            except Exception as e:
                logger.exception("Notification failed: %s", e)

    # ⭐ AUTO-CREATE LOAN IF LEAD IS WON
    _trigger_loan_from_won_lead(db, lead, user)

    db.commit()
    db.refresh(lead)
    
    return _attach_assignee_details(lead, db)


# ════════════════════════════════════════════════════════════
# DELETE
# ════════════════════════════════════════════════════════════
@router.delete("/{lead_id}", status_code=204)
def delete_lead(
    lead_id: int,
    request: Request,
    user: User = Depends(require_feature_permission("leads", "delete")),
    db: Session = Depends(get_db),
):
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(404, "Lead not found")
    ensure_can_view_lead(user, lead, db)

    AuditService(db).log_deleted_obj(
        entity_obj=lead, tenant_id=lead.tenant_id, user=user, request=request,
    )

    db.delete(lead)
    db.commit()
    return None


# ════════════════════════════════════════════════════════════
# BULK RE-ASSIGN
# ════════════════════════════════════════════════════════════
@router.post("/reassign-all")
def reassign_all_leads(
    user: User = Depends(require_feature_permission("leads", "edit")),
    db: Session = Depends(get_db),
):
    if user.role not in (SA_CONST, ADMIN_ROLE, MANAGER_ROLE):
        raise HTTPException(403, "Only admins/managers can reassign")

    if not user.tenant_id:
        raise HTTPException(400, "User has no tenant")

    from app.services.lead_service import get_assignable_users

    users = get_assignable_users(db, user.tenant_id)
    if not users:
        raise HTTPException(400, "No assignable users found")

    leads = (
        db.query(Lead)
        .filter(
            Lead.tenant_id == user.tenant_id,
            Lead.status.in_(["new", "contacted", "qualified"]),
        )
        .order_by(Lead.created_at)
        .all()
    )

    if not leads:
        return {"total_leads": 0, "reassigned": 0, "users": len(users)}

    for lead in leads:
        lead.assigned_to = None
    db.flush()

    reassigned = bulk_auto_assign_leads(db, leads)

    db.commit()

    return {
        "total_leads": len(leads),
        "reassigned": reassigned,
        "users": len(users),
    }