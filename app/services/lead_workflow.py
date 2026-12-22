"""Shared transaction helpers for the Leads and Pipeline routes."""
import base64
import binascii

from fastapi import HTTPException
from app.models.lead import LeadStageEvent, LeadWonFile

AMOUNT_STAGES = {"contacted", "qualified", "proposal_sent", "won"}


def stage_details(db, lead):
    e = LeadStageEvent
    f = LeadWonFile
    events = db.query(e.id, e.stage, e.previous_stage, e.remark, e.amount, e.previous_amount,
                      e.actor, e.recorded_at).filter(e.tenant_id == lead.tenant_id,
                      e.lead_id == lead.id).order_by(e.id.desc()).all()
    files = db.query(f.id, f.kind, f.filename, f.mime).filter(
        f.tenant_id == lead.tenant_id, f.lead_id == lead.id).order_by(f.id.desc()).all()
    return {"events": [row._asdict() for row in events], "documents": [row._asdict() for row in files]}


def record_change(db, lead, user, payload):
    before = lead.status or "new"
    target = payload.status
    if payload.expected_status and before != payload.expected_status:
        raise HTTPException(409, "Lead stage changed. Refresh and try again.")
    if target in AMOUNT_STAGES and payload.amount is None:
        raise HTTPException(422, "Amount is required")
    if payload.documents and (target != "won" or payload.save_only):
        raise HTTPException(422, "Documents require Won confirmation")
    if target == "qualified" and not payload.save_only and (before != target or payload.qualification):
        from app.routes.lead_qualification_routes import prepare_qualification
        if not payload.qualification:
            raise HTTPException(422, "Complete qualification details first")
        prepare_qualification(lead.id, payload.qualification, user, db)
    for kind, doc in payload.documents.items():
        if kind not in {"GST", "PAN", "CIO"} or len(doc.data) > 7000000:
            raise HTTPException(422, "Invalid document or file too large")
        try:
            binary = base64.b64decode(doc.data, validate=True)
        except (ValueError, binascii.Error):
            raise HTTPException(422, "Invalid file data")
        mime = next((m for sig,m in [(b"%PDF-", "application/pdf"), (b"\xff\xd8\xff", "image/jpeg"),
                     (b"\x89PNG\r\n\x1a\n", "image/png")] if binary.startswith(sig)), None)
        if not mime or len(binary) > 5*1024*1024:
            raise HTTPException(422, "Use PDF, JPEG or PNG up to 5 MB")
        db.add(LeadWonFile(tenant_id=lead.tenant_id, lead_id=lead.id, kind=kind,
                           filename=doc.name, mime=mime, content=binary, uploaded_by=user.id))
    old = lead.estimated_value
    if payload.amount is not None:
        lead.estimated_value = payload.amount
    add_event(db, lead, user, target, before, payload.remark, old)


def add_event(db, lead, user, target, before, remark, old):
    db.add(LeadStageEvent(tenant_id=lead.tenant_id, lead_id=lead.id, stage=target,
                          previous_stage=before, remark=remark.strip(), amount=lead.estimated_value,
                          previous_amount=old, actor=user.full_name))
