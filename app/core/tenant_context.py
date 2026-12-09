"""Request-local SuperAdmin tenant scope (no user-row or JWT mutation)."""
import re

from fastapi import HTTPException
from sqlalchemy import event, inspect, or_, select
from sqlalchemy.orm import with_loader_criteria

from app.db.database import Base, SessionLocal

SCOPE_KEY = "selected_tenant_id"
ACTOR_KEY = "selected_tenant_actor_id"
READ_ONLY_KEY = "superadmin_read_only"
READ_ONLY_MESSAGE = "SuperAdmin has view-only access to CRM data"


def is_read_only_request(method: str, path: str) -> bool:
    if method.upper() in {"GET", "HEAD", "OPTIONS"}:
        return True
    # POST endpoints that only calculate/read; never allow a generic POST bypass.
    return method.upper() == "POST" and (
        path.rstrip("/") == "/api/v1/reports-module/run"
        or bool(re.fullmatch(r"/api/v1/fintech/loan-products/[^/]+/(?:check|documents)", path.rstrip("/")))
    )

# Account operations and explicit platform tenant administration are not workspace data.
def is_platform_path(path: str) -> bool:
    path = path.rstrip("/")
    if path.startswith("/api/v1/"):
        path = path[len("/api/v1"):]
    return (
        path.startswith("/auth/")
        or path in {"/tenants/my-modules", "/onboarding/my-modules", "/onboarding/my-branding", "/onboarding/tenant-currency", "/tenant/me"}
        or path.startswith("/cms/")
        or path == "/wallet/platform-balance"
        or path == "/workspace-templates" or path.startswith("/workspace-templates/")
        or path == "/users/me" or path.startswith("/users/me/")
        or path in {"/tenant/all", "/tenant/with-admin", "/tenant/templates"}
        or bool(re.fullmatch(r"/tenant/\d+/(?:draft|step-\d+|final-launch|resend-welcome)", path))
        or path == "/superadmin/clients" or path.startswith("/superadmin/clients/")
        or path.startswith("/tenant-documents/")
    )


# Ownership for child tables without their own tenant_id. Global master tables
# (industry/module catalogues, CMS, etc.) are deliberately not included.
_CHILD_OWNERS = {
    "campaign_applications": ("campaign_id", "brand_campaigns"),
    "deal_deliverables": ("deal_id", "brand_deals"),
    "deal_comments": ("deal_id", "brand_deals"),
    "deal_invoices": ("deal_id", "brand_deals"),
    "loan_bank_login_queries": ("bank_login_id", "loan_bank_logins"),
    "bank_query_history": ("query_id", "loan_bank_login_queries"),
    "bank_query_documents": ("query_id", "loan_bank_login_queries"),
    "pack_documents": ("record_id", "pack_records"),
    "pack_payments": ("record_id", "pack_records"),
    "verifications": ("record_id", "pack_records"),
    "bank_loan_policy_revisions": ("policy_id", "bank_loan_policies"),
    "task_attachments": ("task_id", "tasks"),
    "followup_sequence_steps": ("sequence_id", "followup_sequences"),
    "blueprint_states": ("blueprint_id", "blueprints"),
    "blueprint_transitions": ("blueprint_id", "blueprints"),
    "workflow_actions": ("rule_id", "workflow_rules"),
    "ticket_messages": ("ticket_id", "tickets"),
    "ticket_attachments": ("ticket_id", "tickets"),
}


def _owned_column(table):
    if table.name == "tenants":
        return "id"
    if "tenant_id" in table.c:
        return "tenant_id"
    return None


def _criterion(entity, table, tenant_id):
    col = _owned_column(table)
    if col:
        return getattr(entity, col) == tenant_id if not hasattr(entity, "c") else entity.c[col] == tenant_id
    owner = _CHILD_OWNERS.get(table.name)
    if not owner:
        return None
    field, parent_name = owner
    parent = Base.metadata.tables.get(parent_name)
    if parent is None:
        return None
    condition = _criterion(parent, parent, tenant_id)
    if condition is None:
        return None
    fk = entity.c[field] if hasattr(entity, "c") else getattr(entity, field)
    result = fk.in_(select(parent.c.id).where(condition))
    # Documents may be attached to an inbound email before a query is created.
    if table.name == "bank_query_documents":
        inbound = Base.metadata.tables.get("banker_inbound_emails")
        if inbound is not None:
            inbound_fk = entity.c.inbound_id if hasattr(entity, "c") else entity.inbound_id
            result = or_(result, (fk.is_(None) & inbound_fk.in_(select(inbound.c.id).where(inbound.c.tenant_id == tenant_id))))
    return result


@event.listens_for(SessionLocal, "do_orm_execute")
def _apply_tenant_scope(state):
    if state.session.info.get(READ_ONLY_KEY) and (not state.is_select or not state.is_orm_statement):
        raise HTTPException(403, READ_ONLY_MESSAGE)
    tenant_id = state.session.info.get(SCOPE_KEY)
    if not tenant_id:
        return
    if not state.is_orm_statement:
        # Do not silently run unscoped Core/text queries in selected workspace.
        raise HTTPException(403, "Unscoped database statement in selected tenant")
    if state.is_update:
        # Bulk updates do not invoke before_flush. Allow existing status updates,
        # but reject ownership/reference changes and parameter-list bulk writes.
        mapper = state.bind_mapper
        table = mapper.local_table if mapper is not None else None
        if table is not None and (_owned_column(table) or table.name in _CHILD_OWNERS):
            protected = {fk.parent.key for fk in table.foreign_keys}
            protected.update({"tenant_id", "id"})
            values = getattr(state.statement, "_values", None) or {}
            keys = {getattr(key, "key", key) for key in values}
            if state.parameters or keys.intersection(protected):
                raise HTTPException(403, "Use scoped record updates for tenant ownership or references")
    if state.is_select or state.is_update or state.is_delete:
        opts = []
        for mapper in Base.registry.mappers:
            model = mapper.class_
            criterion = _criterion(model, mapper.local_table, tenant_id)
            if criterion is not None:
                opts.append(with_loader_criteria(model, criterion, include_aliases=True, propagate_to_loaders=False))
        state.statement = state.statement.options(*opts)
    elif state.is_insert:
        # Existing workspace writes use ORM objects; bulk insert bypasses flush checks.
        raise HTTPException(403, "Bulk insert is not supported in selected tenant")


def _assert_reference(session, target, value, tenant_id):
    if value is None:
        return
    condition = _criterion(target, target, tenant_id)
    if condition is None:
        return
    # Use the current transaction's connection, not an unscoped ORM query.
    found = session.connection().execute(select(target.c.id).where(target.c.id == value, condition)).first()
    if found is None:
        raise HTTPException(404, "Referenced record not found in selected tenant")


@event.listens_for(SessionLocal, "before_flush")
def _validate_tenant_writes(session, flush_context, instances):
    if session.info.get(READ_ONLY_KEY) and (
        session.new or session.deleted or any(session.is_modified(obj, include_collections=True) for obj in session.dirty)
    ):
        raise HTTPException(403, READ_ONLY_MESSAGE)
    tenant_id = session.info.get(SCOPE_KEY)
    if not tenant_id:
        return
    actor_id = session.info.get(ACTOR_KEY)
    for obj in set(session.new).union(session.dirty, session.deleted):
        state = inspect(obj)
        table = state.mapper.local_table
        col = _owned_column(table)
        if col:
            value = getattr(obj, col)
            if obj in session.new and col == "tenant_id" and value is None:
                obj.tenant_id = tenant_id
                value = tenant_id
            if value != tenant_id:
                raise HTTPException(403, "Record belongs to another tenant")
            if any(old != tenant_id for old in state.attrs[col].history.deleted):
                raise HTTPException(403, "Cannot move records between tenants")
        elif table.name in _CHILD_OWNERS:
            field, parent_name = _CHILD_OWNERS[table.name]
            parent = Base.metadata.tables[parent_name]
            value = getattr(obj, field)
            if value is not None:
                _assert_reference(session, parent, value, tenant_id)
            for old in state.attrs[field].history.deleted:
                _assert_reference(session, parent, old, tenant_id)
        else:
            continue
        if obj in session.deleted:
            continue
        # Guard changed foreign keys, including direct ID assignments in legacy routes.
        for fk in table.foreign_keys:
            field = fk.parent.key
            target = fk.column.table
            if fk.column.key != "id" or field == col or not hasattr(obj, field):
                continue
            if obj not in session.new and not state.attrs[field].history.has_changes():
                continue
            value = getattr(obj, field)
            # The actual platform actor remains valid for audit/creator references.
            if target.name == "users" and value == actor_id and field in {
                "created_by", "updated_by", "uploaded_by", "changed_by", "resolved_by", "sender_id", "invited_by", "user_id", "submitted_by", "actor_id", "performed_by", "verified_by", "approved_by", "reviewed_by", "logged_by", "owner_id", "agent_id"
            }:
                continue
            _assert_reference(session, target, value, tenant_id)
