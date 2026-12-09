from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.db.database import get_db
from app.models.bank_loan_policy import BankLoanPolicy, BankLoanPolicyRevision
from app.models.fintech import Lender
from app.models.user import User
from app.models.tenant import Tenant
from app.routes.fintech_common_routes import check_module_access, get_tenant_lender_or_404, is_privileged
from app.schemas.bank_loan_policy import PolicyCreate, PolicyList, PolicyResponse, PolicyTerms, PolicyUpdate, Product, RevisionResponse

router = APIRouter(prefix="/bank-policies", tags=["Bank loan policies"])


def _access(db, user, write=False):
    check_module_access(db, user, "lenders")
    if write and not is_privileged(user):
        raise HTTPException(403, "Only authorized lender policy administrators can make changes")


def _currency(db, user):
    code = db.query(Tenant.base_currency).filter(Tenant.id == user.tenant_id).scalar()
    code = (code or "").strip().upper()
    if len(code) != 3 or not code.isascii() or not code.isalpha():
        raise HTTPException(409, "Configure a valid tenant base currency first")
    return code


def _response(policy, lender):
    return PolicyResponse(**PolicyTerms.model_validate(policy, from_attributes=True).model_dump(),
                          id=policy.id, lender_id=lender.id, lender_name=lender.name,
                          lender_active=bool(lender.is_active), product=policy.product, currency=policy.currency,
                          version=policy.version, updated_by=policy.updated_by,
                          created_at=policy.created_at, updated_at=policy.updated_at)


def _query(db, user):
    return db.query(BankLoanPolicy, Lender).join(Lender, BankLoanPolicy.lender_id == Lender.id).filter(
        BankLoanPolicy.tenant_id == user.tenant_id, Lender.tenant_id == user.tenant_id)


def _get(db, user, policy_id, lock=False):
    q = _query(db, user).filter(BankLoanPolicy.id == policy_id)
    if lock:
        q = q.with_for_update(of=BankLoanPolicy)
    row = q.first()
    if row is None:
        raise HTTPException(404, "Bank policy not found")
    return row


def _record(db, policy, lender, user, reason):
    if not reason.strip():
        raise HTTPException(422, "Change reason is required")
    db.flush()
    db.refresh(policy)
    db.add(BankLoanPolicyRevision(policy_id=policy.id, version=policy.version,
                                  snapshot=_response(policy, lender).model_dump(mode="json"),
                                  changed_by=user.id, changed_by_name=user.full_name,
                                  change_reason=reason.strip()))


def _commit(db):
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(409, "Policy conflicts with an existing record; reload and try again") from exc


@router.get("", response_model=PolicyList)
def list_policies(product: Product | None = None, lender_id: int | None = Query(None, gt=0),
                  db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _access(db, user)
    q = _query(db, user)
    if product is not None:
        q = q.filter(BankLoanPolicy.product == product)
    if lender_id is not None:
        get_tenant_lender_or_404(db, lender_id, user.tenant_id)
        q = q.filter(BankLoanPolicy.lender_id == lender_id)
    return PolicyList(can_manage=is_privileged(user), default_currency=_currency(db, user), policies=[_response(p, l) for p, l in q.order_by(Lender.name, BankLoanPolicy.product).all()])


@router.get("/compare", response_model=PolicyList)
def compare_policies(product: Product, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _access(db, user)
    rows = _query(db, user).filter(BankLoanPolicy.product == product, BankLoanPolicy.is_active.is_(True),
                                   Lender.is_active.is_(True)).order_by(BankLoanPolicy.interest_rate_min, Lender.name).all()
    return PolicyList(can_manage=is_privileged(user), default_currency=_currency(db, user), policies=[_response(p, l) for p, l in rows])


@router.post("", response_model=PolicyResponse, status_code=201)
def create_policy(payload: PolicyCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _access(db, user, write=True)
    lender = get_tenant_lender_or_404(db, payload.lender_id, user.tenant_id)
    if not lender.is_active:
        raise HTTPException(400, "Enable the lender before adding a policy")
    if _query(db, user).filter(BankLoanPolicy.lender_id == lender.id, BankLoanPolicy.product == payload.product).first():
        raise HTTPException(409, "Policy already exists for this lender and product; edit it instead")
    policy = BankLoanPolicy(tenant_id=user.tenant_id, lender_id=lender.id, product=payload.product, currency=_currency(db, user),
                            updated_by=user.id, version=1,
                            **payload.model_dump(exclude={"lender_id", "product", "change_reason"}))
    db.add(policy)
    try:
        _record(db, policy, lender, user, payload.change_reason)
        result = _response(policy, lender)
        _commit(db)
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(409, "Policy already exists for this lender and product") from exc
    return result


@router.get("/{policy_id}", response_model=PolicyResponse)
def get_policy(policy_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _access(db, user)
    return _response(*_get(db, user, policy_id))


@router.put("/{policy_id}", response_model=PolicyResponse)
def update_policy(policy_id: int, payload: PolicyUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _access(db, user, write=True)
    policy, lender = _get(db, user, policy_id, lock=True)
    if policy.version != payload.expected_version:
        raise HTTPException(409, "Policy changed since you opened it; reload before editing")
    if not lender.is_active and payload.is_active:
        raise HTTPException(400, "Enable the lender before saving an active policy")
    for key, value in payload.model_dump(exclude={"expected_version", "change_reason"}).items():
        setattr(policy, key, value)
    policy.version += 1
    policy.updated_by = user.id
    _record(db, policy, lender, user, payload.change_reason)
    result = _response(policy, lender)
    _commit(db)
    return result


@router.get("/{policy_id}/history", response_model=list[RevisionResponse])
def policy_history(policy_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _access(db, user)
    policy, _ = _get(db, user, policy_id)
    return db.query(BankLoanPolicyRevision).filter(BankLoanPolicyRevision.policy_id == policy.id).order_by(BankLoanPolicyRevision.version.desc()).all()
