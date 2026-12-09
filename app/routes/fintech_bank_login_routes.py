from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.core.deps import get_current_user
from app.db.database import get_db
from app.models.bank_login import BankLogin, BankLoginQuery
from app.models.fintech import Lender, LoanStage, LoanApplication
from app.services.fintech_workflow import submission_readiness, record_history, calc_emi
from app.models.user import User
from app.routes.fintech_common_routes import (
    check_module_access, check_feature_access, get_tenant_loan_or_404, get_tenant_lender_or_404,
)
from app.services.banker_query_service import create_query, resolve, query_json
from app.schemas.bank_login import BankLoginCreate, BankLoginFields, QueryCreate, QueryResolve

router = APIRouter(tags=["Multiple bank logins"])
BASE = "/loans/{loan_id}/bank-logins"


def access(db, user, loan_id, feature=None):
    check_module_access(db, user, "loans")
    if feature:
        check_feature_access(db, user, "loans", feature)
    loan = get_tenant_loan_or_404(db, loan_id, user)
    if feature:
        loan = db.query(LoanApplication).filter_by(id=loan.id, tenant_id=user.tenant_id).with_for_update().populate_existing().first()
    return loan


def rows(db, user, loan_id):
    return db.query(BankLogin, Lender).join(Lender, Lender.id == BankLogin.lender_id).filter(
        BankLogin.tenant_id == user.tenant_id, BankLogin.loan_id == loan_id,
        Lender.tenant_id == user.tenant_id,
    )


def get_row(db, user, loan_id, bank_id, lock=False):
    q = rows(db, user, loan_id).filter(BankLogin.id == bank_id)
    if lock:
        q = q.with_for_update(of=BankLogin)
    row = q.first()
    if not row:
        raise HTTPException(404, "Bank login not found")
    return row


def serialize(bank, lender, queries):
    return {
        **{k: getattr(bank, k) for k in BankLoginFields.model_fields},
        "id": bank.id, "lender_id": lender.id, "lender_name": lender.name,
        "lender_active": bool(lender.is_active), "updated_at": bank.updated_at,
        "queries": [query_json(q) for q in queries],
    }


def response(db, bank, lender):
    return serialize(bank, lender, db.query(BankLoginQuery).filter_by(bank_login_id=bank.id).order_by(BankLoginQuery.id.desc()).all())


def outcome_permission(db, user, status):
    feature = {"sanctioned": "sanction", "rejected": "reject"}.get(status, "update_stage")
    check_feature_access(db, user, "loans", feature)


def commit(db):
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(409, "Bank already logged for this file, or bank application reference already exists") from exc


@router.get(BASE)
def list_logins(loan_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    loan = access(db, user, loan_id)
    records = rows(db, user, loan_id).order_by(BankLogin.id).all()
    grouped = {}
    if records:
        ids = [b.id for b, _ in records]
        for q in db.query(BankLoginQuery).filter(BankLoginQuery.bank_login_id.in_(ids)).order_by(BankLoginQuery.id.desc()).all():
            grouped.setdefault(q.bank_login_id, []).append(q)
    permissions = {}
    for feature in ("submit", "edit", "update_stage", "sanction", "reject"):
        try:
            check_feature_access(db, user, "loans", feature)
            permissions[feature] = True
        except HTTPException as exc:
            if exc.status_code != 403:
                raise
            permissions[feature] = False
    return {"records": [serialize(b, l, grouped.get(b.id, [])) for b, l in records], "permissions": permissions, "selected_lender_id": loan.lender_id, "preparation": submission_readiness(db, loan, require_submission=False)}


@router.get(BASE + "/lenders")
def available_lenders(loan_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    access(db, user, loan_id, "submit")
    return [{"id": l.id, "name": l.name, "rm_name": l.rm_name, "rm_email": l.rm_email, "rm_phone": l.rm_phone}
            for l in db.query(Lender).filter(Lender.tenant_id == user.tenant_id, Lender.is_active.is_(True)).order_by(Lender.name).all()]


@router.post(BASE, status_code=201)
def create_login(loan_id: int, payload: BankLoginCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    loan = access(db, user, loan_id, "submit")
    if loan.stage not in (LoanStage.DOCS_PENDING, LoanStage.SUBMITTED_TO_BANK):
        raise HTTPException(409, "New submissions are allowed before final lender review")
    ready = submission_readiness(db, loan, require_submission=False)
    if not ready["ready"]:
        raise HTTPException(409, {"message": "Complete the loan preparation first", "blockers": ready["blockers"]})
    lender = get_tenant_lender_or_404(db, payload.lender_id, user.tenant_id)
    if not lender.is_active:
        raise HTTPException(400, "Selected lender is inactive")
    if payload.status not in ("draft", "logged_in"):
        outcome_permission(db, user, payload.status)
    bank = BankLogin(tenant_id=user.tenant_id, loan_id=loan_id, created_by=user.id, **payload.model_dump())
    db.add(bank)
    record_history(db, loan, loan.stage.value, loan.stage.value, user.id, f"{lender.name}: bank application {payload.status}")
    commit(db)
    db.refresh(bank)
    return response(db, bank, lender)


@router.put(BASE + "/{bank_id}")
def update_login(loan_id: int, bank_id: int, payload: BankLoginFields, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    loan = access(db, user, loan_id, "edit")
    if loan.stage in (LoanStage.DISBURSED, LoanStage.SANCTIONED, LoanStage.REJECTED):
        raise HTTPException(409, "Bank application is locked at this master stage")
    bank, lender = get_row(db, user, loan_id, bank_id, lock=True)
    data = payload.model_dump()
    if bank.status == "draft" and payload.status != "draft":
        check_feature_access(db, user, "loans", "submit")
        if loan.stage not in (LoanStage.DOCS_PENDING, LoanStage.SUBMITTED_TO_BANK):
            raise HTTPException(409, "Initial submissions are closed after final lender review")
        ready = submission_readiness(db, loan, require_submission=False)
        if not ready["ready"]:
            raise HTTPException(409, {"message": "Complete loan preparation first", "blockers": ready["blockers"]})
    if bank.status != "draft" and payload.status == "draft":
        raise HTTPException(409, "An actual submission cannot return to draft")
    if loan.lender_id == bank.lender_id and loan.stage in (LoanStage.SUBMITTED_TO_BANK, LoanStage.UNDER_REVIEW):
        if payload.status != "sanctioned":
            raise HTTPException(409, "Choose another offer or reopen the master loan before changing the selected outcome")
    # Changing or clearing an outcome requires its corresponding permission.
    if bank.status != payload.status:
        if bank.status in ("sanctioned", "rejected"):
            outcome_permission(db, user, bank.status)
        outcome_permission(db, user, payload.status)
    elif bank.status in ("sanctioned", "rejected") and any(getattr(bank, k) != data[k] for k in (
        "sanction_date", "sanctioned_amount", "interest_rate", "tenure_months", "processing_fee", "rejection_date", "rejection_reason")):
        outcome_permission(db, user, bank.status)
    for k, v in data.items():
        setattr(bank, k, v)
    if loan.stage in (LoanStage.SUBMITTED_TO_BANK, LoanStage.UNDER_REVIEW) and loan.lender_id == bank.lender_id and bank.status == "sanctioned":
        loan.interest_rate = bank.interest_rate
        loan.processing_fee = bank.processing_fee
        loan.bank_reference_number = bank.bank_application_number
        loan.bank_contact_person = bank.banker_name
        loan.emi_amount = calc_emi(bank.sanctioned_amount, bank.interest_rate, bank.tenure_months)
    record_history(db, loan, loan.stage.value, loan.stage.value, user.id, f"{lender.name}: updated bank application ({bank.status})")
    commit(db)
    db.refresh(bank)
    return response(db, bank, lender)


@router.post(BASE + "/{bank_id}/select")
def select_lender(loan_id: int, bank_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    loan = access(db, user, loan_id, "edit")
    check_feature_access(db, user, "loans", "update_stage")
    if loan.stage != LoanStage.SUBMITTED_TO_BANK:
        raise HTTPException(409, "Move the master application to Submitted before selecting an offer")
    bank, lender = get_row(db, user, loan_id, bank_id, lock=True)
    if bank.status != "sanctioned" or not lender.is_active:
        raise HTTPException(409, "Only an active lender with a sanctioned offer can be selected")
    if any(v is None for v in (bank.sanctioned_amount, bank.interest_rate, bank.tenure_months)):
        raise HTTPException(409, "Complete the bank sanction details first")
    loan.lender_id = lender.id
    loan.interest_rate = bank.interest_rate
    loan.processing_fee = bank.processing_fee
    loan.bank_reference_number = bank.bank_application_number
    loan.bank_contact_person = bank.banker_name
    loan.emi_amount = calc_emi(bank.sanctioned_amount, bank.interest_rate, bank.tenure_months)
    record_history(db, loan, loan.stage.value, loan.stage.value, user.id, f"Final lender selected: {lender.name} (customer offer confirmed)")
    commit(db)
    return {"selected_lender_id": lender.id}


@router.post(BASE + "/{bank_id}/queries", status_code=201)
def add_query(loan_id: int, bank_id: int, payload: QueryCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    loan = access(db, user, loan_id, "edit")
    bank, _ = get_row(db, user, loan_id, bank_id, lock=True)
    if payload.assigned_to and not db.query(User.id).filter_by(id=payload.assigned_to, tenant_id=user.tenant_id, status="active").first():
        raise HTTPException(400, "Invalid assignee")
    if payload.assigned_to and payload.assigned_to != loan.agent_id:
        from app.routes.fintech_common_routes import is_privileged
        if not is_privileged(user) or not db.query(User.id).filter(User.id == payload.assigned_to, User.role.in_(["admin", "owner", "manager", "tenant_admin", "super_admin", "superadmin"])).first():
            raise HTTPException(400, "Assignee must have access to this loan")
    q = create_query(db, bank, loan, payload.question, user.id, payload.due_at, payload.priority, payload.assigned_to)
    commit(db)
    db.refresh(q)
    return query_json(q)


@router.patch(BASE + "/{bank_id}/queries/{query_id}/resolve")
def resolve_query(loan_id: int, bank_id: int, query_id: int, payload: QueryResolve, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    access(db, user, loan_id, "edit")
    bank, _ = get_row(db, user, loan_id, bank_id, lock=True)
    q = db.query(BankLoginQuery).filter_by(id=query_id, bank_login_id=bank.id).with_for_update().first()
    if not q:
        raise HTTPException(404, "Bank query not found")
    resolve(db, q, payload.resolution, user.id)
    commit(db)
    db.refresh(q)
    return query_json(q)
