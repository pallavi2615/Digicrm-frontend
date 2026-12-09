"""
Real Estate CRM — HTTP routes.

Exposes REST endpoints for all Real Estate CRM entities. Every route
requires authentication; row-level authorization is enforced by the
service layer and, where relevant, by the `require_re_*` dependencies.
"""

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps_re import require_re_admin, require_re_manager
from app.core import re_config
from app.core.deps import get_current_user
from app.db.database import get_db
from app.models.user import User
from app.schemas.realestate import (
    AssignmentRuleCreate, AssignmentRuleOut,
    ChannelPartnerCreate, ChannelPartnerOut,
    ClientCreate, ClientOut, ClientUpdate,
    CommissionAction, CommissionOut,
    DashboardOut,
    DealCreate, DealOut, DealUpdate,
    DocumentCreate, DocumentOut,
    FollowupCreate, FollowupOut,
    LoanCreate, LoanOut,
    NegotiationCreate, NegotiationOut,
    PaymentConfirm, PaymentCreate, PaymentOut,
    ProjectCreate, ProjectOut, ProjectUpdate,
    PropertyCreate, PropertyOut, PropertyUpdate,
    SiteVisitCreate, SiteVisitOut, SiteVisitUpdate,
)
from app.services import (
    re_analytics_service as analytics_service,
    re_dashboard_service as dashboard_service,
    re_deal_service as deal_service,
    re_lead_service as lead_service,
    re_partner_service as partner_service,
    re_payment_service as payment_service,
    re_property_service as property_service,
    re_visit_service as visit_service,
)

from app.services.industry_module_service import require_workspace_module

router = APIRouter(prefix="/realestate", tags=["Real Estate CRM"], dependencies=[Depends(require_workspace_module("realestate_workspace"))])


# ===========================================================================
# CONFIGURATION
# ===========================================================================
@router.get("/config", summary="Enumerations used by the client UI")
def get_config(_: User = Depends(get_current_user)) -> dict:
    return {
        "deal_stages":           re_config.DEAL_STAGES,
        "lead_sources":          re_config.LEAD_SOURCES,
        "lead_temperatures":     re_config.LEAD_TEMPERATURES,
        "lead_statuses":         re_config.LEAD_STATUSES,
        "lost_reasons":          re_config.LOST_REASONS,
        "followup_kinds":        re_config.FOLLOWUP_KINDS,
        "intents":               re_config.INTENTS,
        "segments":              re_config.SEGMENTS,
        "purposes":              re_config.PURPOSES,
        "property_types":        re_config.PROPERTY_TYPES,
        "property_statuses":     re_config.PROPERTY_STATUSES,
        "inventory_statuses":    re_config.INVENTORY_STATUSES,
        "construction_statuses": re_config.CONSTRUCTION_STATUSES,
        "furnishing":            re_config.FURNISHING,
        "facings":               re_config.FACINGS,
        "listing_types":         re_config.LISTING_TYPES,
        "visit_statuses":        re_config.VISIT_STATUSES,
        "payment_statuses":      re_config.PAYMENT_STATUSES,
        "document_statuses":     re_config.DOCUMENT_STATUSES,
        "document_types":        re_config.DOCUMENT_TYPES,
        "kyc_statuses":          re_config.KYC_STATUSES,
        "loan_statuses":         re_config.LOAN_STATUSES,
        "commission_statuses":   re_config.COMMISSION_STATUSES,
    }


# ===========================================================================
# DASHBOARD / ANALYTICS
# ===========================================================================
@router.get("/dashboard", response_model=DashboardOut, summary="Aggregated KPIs")
def get_dashboard(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> DashboardOut:
    return dashboard_service.get_dashboard(db, user)


@router.get("/analytics", summary="Funnel, source, team and forecast analytics")
def get_analytics(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> dict:
    return analytics_service.get_analytics(db, user)


# ===========================================================================
# PROJECTS
# ===========================================================================
@router.get("/projects", response_model=List[ProjectOut], summary="List projects")
def list_projects(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> List[ProjectOut]:
    return property_service.list_projects(db, user)


@router.post(
    "/projects",
    response_model=ProjectOut,
    status_code=status.HTTP_201_CREATED,
    summary="Create a project",
)
def create_project(
    payload: ProjectCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_re_manager),
) -> ProjectOut:
    return property_service.create_project(db, user, payload)


@router.patch("/projects/{project_id}", response_model=ProjectOut, summary="Update a project")
def update_project(
    project_id: int,
    payload: ProjectUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_re_manager),
) -> ProjectOut:
    project = property_service.update_project(db, user, project_id, payload)
    if not project:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Project not found.")
    return project


@router.delete(
    "/projects/{project_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a project (admin only)",
)
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_re_admin),
) -> None:
    if not property_service.delete_project(db, user, project_id):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Project not found.")


# ===========================================================================
# PROPERTIES
# ===========================================================================
@router.get("/properties", response_model=List[PropertyOut], summary="List properties")
def list_properties(
    status_filter: Optional[str] = Query(None, alias="status"),
    city: Optional[str] = Query(None),
    project_id: Optional[int] = Query(None),
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(500, ge=1, le=1000),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> List[PropertyOut]:
    return property_service.list_properties(
        db, user,
        status_filter=status_filter,
        city=city,
        project_id=project_id,
        search=search,
        skip=skip,
        limit=limit,
    )


@router.post(
    "/properties",
    response_model=PropertyOut,
    status_code=status.HTTP_201_CREATED,
    summary="Create a property",
)
def create_property(
    payload: PropertyCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_re_manager),
) -> PropertyOut:
    return property_service.create_property(db, user, payload)


@router.get("/properties/{property_id}", response_model=PropertyOut, summary="Fetch a property")
def get_property(
    property_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> PropertyOut:
    prop = property_service.get_property(db, user, property_id)
    if not prop:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Property not found.")
    return prop


@router.patch("/properties/{property_id}", response_model=PropertyOut, summary="Update a property")
def update_property(
    property_id: int,
    payload: PropertyUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_re_manager),
) -> PropertyOut:
    prop = property_service.update_property(db, user, property_id, payload)
    if not prop:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Property not found.")
    return prop


@router.patch(
    "/properties/{property_id}/inventory-status",
    response_model=PropertyOut,
    summary="Change inventory status",
)
def update_inventory_status(
    property_id: int,
    inventory_status: str = Query(..., alias="status"),
    db: Session = Depends(get_db),
    user: User = Depends(require_re_manager),
) -> PropertyOut:
    prop = property_service.update_inventory_status(db, user, property_id, inventory_status)
    if not prop:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Property not found.")
    return prop


@router.delete(
    "/properties/{property_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a property (admin only)",
)
def delete_property(
    property_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_re_admin),
) -> None:
    if not property_service.delete_property(db, user, property_id):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Property not found.")


# ===========================================================================
# LEADS
# ===========================================================================
@router.get("/leads", response_model=List[ClientOut], summary="List leads")
def list_leads(
    status_filter: Optional[str] = Query(None, alias="status"),
    source: Optional[str] = Query(None),
    temperature: Optional[str] = Query(None),
    assigned_to: Optional[int] = Query(None),
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(500, ge=1, le=1000),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> List[ClientOut]:
    return lead_service.list_leads(
        db, user,
        status=status_filter,
        source=source,
        temperature=temperature,
        assigned_to=assigned_to,
        search=search,
        skip=skip,
        limit=limit,
    )


@router.post(
    "/leads",
    response_model=ClientOut,
    status_code=status.HTTP_201_CREATED,
    summary="Create a lead",
)
def create_lead(
    payload: ClientCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> ClientOut:
    return lead_service.create_lead(db, user, payload)


@router.get("/leads/{lead_id}", response_model=ClientOut, summary="Fetch a lead")
def get_lead(
    lead_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> ClientOut:
    lead = lead_service.get_lead(db, user, lead_id)
    if not lead:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Lead not found.")
    return lead


@router.patch("/leads/{lead_id}", response_model=ClientOut, summary="Update a lead")
def update_lead(
    lead_id: int,
    payload: ClientUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> ClientOut:
    lead = lead_service.update_lead(db, user, lead_id, payload)
    if not lead:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Lead not found.")
    return lead


@router.delete(
    "/leads/{lead_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a lead (admin only)",
)
def delete_lead(
    lead_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_re_admin),
) -> None:
    if not lead_service.delete_lead(db, user, lead_id):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Lead not found.")


@router.post(
    "/leads/{lead_id}/assign",
    response_model=ClientOut,
    summary="Reassign a lead (manager and above)",
)
def assign_lead(
    lead_id: int,
    agent_id: int = Query(...),
    db: Session = Depends(get_db),
    user: User = Depends(require_re_manager),
) -> ClientOut:
    lead = lead_service.assign_lead(db, user, lead_id, agent_id)
    if not lead:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Lead not found.")
    return lead


# ===========================================================================
# FOLLOW-UPS
# ===========================================================================
@router.get("/followups", response_model=List[FollowupOut], summary="List follow-ups")
def list_followups(
    client_id: Optional[int] = Query(None),
    done: Optional[bool] = Query(None),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> List[FollowupOut]:
    return lead_service.list_followups(db, user, client_id=client_id, done=done)


@router.post(
    "/followups",
    response_model=FollowupOut,
    status_code=status.HTTP_201_CREATED,
    summary="Schedule a follow-up",
)
def create_followup(
    payload: FollowupCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> FollowupOut:
    return lead_service.create_followup(db, user, payload)


@router.post(
    "/followups/{followup_id}/complete",
    response_model=FollowupOut,
    summary="Mark a follow-up complete",
)
def complete_followup(
    followup_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> FollowupOut:
    followup = lead_service.complete_followup(db, user, followup_id)
    if not followup:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Follow-up not found.")
    return followup


# ===========================================================================
# DEALS
# ===========================================================================
@router.get("/deals", response_model=List[DealOut], summary="List deals")
def list_deals(
    stage: Optional[str] = Query(None),
    assigned_to: Optional[int] = Query(None),
    property_id: Optional[int] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(500, ge=1, le=1000),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> List[DealOut]:
    return deal_service.list_deals(
        db, user,
        stage=stage,
        assigned_to=assigned_to,
        property_id=property_id,
        skip=skip,
        limit=limit,
    )


@router.post(
    "/deals",
    response_model=DealOut,
    status_code=status.HTTP_201_CREATED,
    summary="Create a deal",
)
def create_deal(
    payload: DealCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> DealOut:
    return deal_service.create_deal(db, user, payload)


@router.get("/deals/{deal_id}", response_model=DealOut, summary="Fetch a deal")
def get_deal(
    deal_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> DealOut:
    deal = deal_service.get_deal(db, user, deal_id)
    if not deal:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Deal not found.")
    return deal


@router.patch("/deals/{deal_id}", response_model=DealOut, summary="Update a deal")
def update_deal(
    deal_id: int,
    payload: DealUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> DealOut:
    deal = deal_service.update_deal(db, user, deal_id, payload)
    if not deal:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Deal not found.")
    return deal


@router.post(
    "/deals/{deal_id}/stage",
    response_model=DealOut,
    summary="Transition a deal's pipeline stage",
)
def move_deal_stage(
    deal_id: int,
    stage: str = Query(...),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> DealOut:
    deal = deal_service.move_deal_stage(db, user, deal_id, stage)
    if not deal:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Deal not found.")
    return deal


@router.delete(
    "/deals/{deal_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a deal (admin only)",
)
def delete_deal(
    deal_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_re_admin),
) -> None:
    if not deal_service.delete_deal(db, user, deal_id):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Deal not found.")


@router.post(
    "/deals/{deal_id}/negotiate",
    response_model=NegotiationOut,
    status_code=status.HTTP_201_CREATED,
    summary="Record a negotiation",
)
def record_negotiation(
    deal_id: int,
    payload: NegotiationCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> NegotiationOut:
    return deal_service.record_negotiation(db, user, deal_id, payload)


@router.post(
    "/negotiations/{negotiation_id}/{action}",
    response_model=NegotiationOut,
    summary="Approve or reject a negotiation",
)
def approve_negotiation(
    negotiation_id: int,
    action: str,
    db: Session = Depends(get_db),
    user: User = Depends(require_re_manager),
) -> NegotiationOut:
    if action not in ("approve", "reject"):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Action must be 'approve' or 'reject'.")
    negotiation = deal_service.approve_negotiation(db, user, negotiation_id, action)
    if not negotiation:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Negotiation not found.")
    return negotiation


@router.post("/deals/{deal_id}/book", response_model=DealOut, summary="Confirm a booking")
def book_deal(
    deal_id: int,
    channel_partner_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    user: User = Depends(require_re_manager),
) -> DealOut:
    return deal_service.book_deal(db, user, deal_id, channel_partner_id)


# ===========================================================================
# SITE VISITS
# ===========================================================================
@router.get("/site-visits", response_model=List[SiteVisitOut], summary="List site visits")
def list_site_visits(
    status_filter: Optional[str] = Query(None, alias="status"),
    deal_id: Optional[int] = Query(None),
    property_id: Optional[int] = Query(None),
    client_id: Optional[int] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(500, ge=1, le=1000),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> List[SiteVisitOut]:
    return visit_service.list_visits(
        db, user,
        status_filter=status_filter,
        deal_id=deal_id,
        property_id=property_id,
        client_id=client_id,
        skip=skip,
        limit=limit,
    )


@router.post(
    "/site-visits",
    response_model=SiteVisitOut,
    status_code=status.HTTP_201_CREATED,
    summary="Schedule a site visit",
)
def create_site_visit(
    payload: SiteVisitCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> SiteVisitOut:
    return visit_service.create_visit(db, user, payload)


@router.patch("/site-visits/{visit_id}", response_model=SiteVisitOut, summary="Update a site visit")
def update_site_visit(
    visit_id: int,
    payload: SiteVisitUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> SiteVisitOut:
    visit = visit_service.update_visit(db, user, visit_id, payload)
    if not visit:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Site visit not found.")
    return visit


@router.post(
    "/site-visits/{visit_id}/check-in",
    response_model=SiteVisitOut,
    summary="Check in to a site visit",
)
def check_in(
    visit_id: int,
    lat: Optional[float] = Query(None),
    lng: Optional[float] = Query(None),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> SiteVisitOut:
    visit = visit_service.check_in(db, user, visit_id, lat, lng)
    if not visit:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Site visit not found.")
    return visit


@router.post(
    "/site-visits/{visit_id}/check-out",
    response_model=SiteVisitOut,
    summary="Check out of a site visit",
)
def check_out(
    visit_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> SiteVisitOut:
    visit = visit_service.check_out(db, user, visit_id)
    if not visit:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Site visit not found.")
    return visit


@router.post(
    "/site-visits/{visit_id}/feedback",
    response_model=SiteVisitOut,
    summary="Submit post-visit feedback",
)
def submit_feedback(
    visit_id: int,
    payload: SiteVisitUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> SiteVisitOut:
    visit = visit_service.submit_feedback(db, user, visit_id, payload)
    if not visit:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Site visit not found.")
    return visit


# ===========================================================================
# PAYMENTS
# ===========================================================================
@router.get("/payments", response_model=List[PaymentOut], summary="List payments")
def list_payments(
    deal_id: Optional[int] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    overdue_only: bool = Query(False),
    skip: int = Query(0, ge=0),
    limit: int = Query(500, ge=1, le=1000),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> List[PaymentOut]:
    return payment_service.list_payments(
        db, user,
        deal_id=deal_id,
        status_filter=status_filter,
        overdue_only=overdue_only,
        skip=skip,
        limit=limit,
    )


@router.post(
    "/payments",
    response_model=PaymentOut,
    status_code=status.HTTP_201_CREATED,
    summary="Add a payment milestone",
)
def create_payment(
    payload: PaymentCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_re_manager),
) -> PaymentOut:
    return payment_service.create_payment(db, user, payload)


@router.post(
    "/payments/confirm",
    response_model=PaymentOut,
    summary="Confirm or reject a reported payment",
)
def confirm_payment(
    payload: PaymentConfirm,
    db: Session = Depends(get_db),
    user: User = Depends(require_re_manager),
) -> PaymentOut:
    return payment_service.confirm_payment(
        db, user, payload.payment_id, payload.action, payload.notes
    )


@router.post(
    "/payments/{payment_id}/mark-paid",
    response_model=PaymentOut,
    summary="Manually mark a payment as paid",
)
def mark_paid(
    payment_id: int,
    reference: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    user: User = Depends(require_re_manager),
) -> PaymentOut:
    return payment_service.mark_paid(db, user, payment_id, reference)


# ===========================================================================
# DOCUMENTS
# ===========================================================================
@router.get(
    "/deals/{deal_id}/documents",
    response_model=List[DocumentOut],
    summary="List documents for a deal",
)
def list_documents(
    deal_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> List[DocumentOut]:
    return payment_service.list_documents(db, user, deal_id)


@router.post(
    "/documents",
    response_model=DocumentOut,
    status_code=status.HTTP_201_CREATED,
    summary="Upload a document",
)
def create_document(
    payload: DocumentCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> DocumentOut:
    return payment_service.create_document(db, user, payload)


@router.post(
    "/documents/{document_id}/{action}",
    response_model=DocumentOut,
    summary="Verify or reject a document",
)
def verify_document(
    document_id: int,
    action: str,
    reason: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    user: User = Depends(require_re_manager),
) -> DocumentOut:
    if action not in ("verify", "reject"):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Action must be 'verify' or 'reject'.")
    return payment_service.verify_document(db, user, document_id, action, reason)


# ===========================================================================
# LOANS
# ===========================================================================
@router.post(
    "/loans",
    response_model=LoanOut,
    status_code=status.HTTP_201_CREATED,
    summary="Add a home loan",
)
def create_loan(
    payload: LoanCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> LoanOut:
    from app.models.realestate import ReLoan
    loan = ReLoan(
        tenant_id=user.tenant_id,
        owner_id=user.id,
        **payload.model_dump(),
    )
    db.add(loan)
    db.commit()
    db.refresh(loan)
    return loan


# ===========================================================================
# CHANNEL PARTNERS
# ===========================================================================
@router.get("/partners", response_model=List[ChannelPartnerOut], summary="List channel partners")
def list_partners(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> List[ChannelPartnerOut]:
    return partner_service.list_partners(db, user)


@router.post(
    "/partners",
    response_model=ChannelPartnerOut,
    status_code=status.HTTP_201_CREATED,
    summary="Register a channel partner",
)
def create_partner(
    payload: ChannelPartnerCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_re_manager),
) -> ChannelPartnerOut:
    return partner_service.create_partner(db, user, payload)


@router.patch("/partners/{partner_id}", response_model=ChannelPartnerOut, summary="Update a channel partner")
def update_partner(
    partner_id: int,
    payload: ChannelPartnerCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_re_manager),
) -> ChannelPartnerOut:
    partner = partner_service.update_partner(db, user, partner_id, payload)
    if not partner:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Partner not found.")
    return partner


# ===========================================================================
# COMMISSIONS
# ===========================================================================
@router.get("/commissions", response_model=List[CommissionOut], summary="List commissions")
def list_commissions(
    status_filter: Optional[str] = Query(None, alias="status"),
    partner_id: Optional[int] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(500, ge=1, le=1000),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> List[CommissionOut]:
    return partner_service.list_commissions(
        db, user,
        status_filter=status_filter,
        partner_id=partner_id,
        skip=skip,
        limit=limit,
    )


@router.post(
    "/commissions/action",
    response_model=CommissionOut,
    summary="Approve, pay or reject a commission",
)
def act_on_commission(
    payload: CommissionAction,
    db: Session = Depends(get_db),
    user: User = Depends(require_re_manager),
) -> CommissionOut:
    commission = partner_service.act_on_commission(db, user, payload)
    if not commission:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Commission not found.")
    return commission


# ===========================================================================
# ASSIGNMENT RULES
# ===========================================================================
@router.get(
    "/assignment-rules",
    response_model=List[AssignmentRuleOut],
    summary="List assignment rules",
)
def list_assignment_rules(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> List[AssignmentRuleOut]:
    return partner_service.list_assignment_rules(db, user)


@router.post(
    "/assignment-rules",
    response_model=AssignmentRuleOut,
    status_code=status.HTTP_201_CREATED,
    summary="Create an assignment rule",
)
def create_assignment_rule(
    payload: AssignmentRuleCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_re_manager),
) -> AssignmentRuleOut:
    return partner_service.create_assignment_rule(db, user, payload)


@router.delete(
    "/assignment-rules/{rule_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete an assignment rule",
)
def delete_assignment_rule(
    rule_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_re_manager),
) -> None:
    if not partner_service.delete_assignment_rule(db, user, rule_id):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Rule not found.")