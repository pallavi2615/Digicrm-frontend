"""Provider sign-in and link creation. Only opt-in refresh tokens persist."""
import json
from datetime import timedelta
from typing import Literal
from urllib.parse import urlencode

import httpx
from cryptography.fernet import Fernet, InvalidToken
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field, AwareDatetime
from sqlalchemy import text, func, and_
from sqlalchemy.orm import Session

from app.core.permissions import require_feature_permission, require_super_admin
from app.models.user import User
from app.models.tenant import Tenant
from app.services.meeting_usage import MeetingUsage as Usage, provider_post
from app.db.database import get_db
from app.services.meeting_schedule import env, utc

router = APIRouter(prefix="/meetings/oauth", tags=["Meetings"])
Provider = Literal["google", "zoom", "teams"]
ms = "https://login.microsoftonline.com/organizations/oauth2/v2.0/"
providers = {
    "google": ("https://accounts.google.com/o/oauth2/v2/auth", "https://oauth2.googleapis.com/token",
               "https://www.googleapis.com/auth/meetings.space.created",
               "https://meet.googleapis.com/v2/spaces", "meetingUri"),
    "teams": (ms + "authorize", ms + "token", "OnlineMeetings.ReadWrite",
              "https://graph.microsoft.com/v1.0/me/onlineMeetings", "joinWebUrl"),
    "zoom": ("https://zoom.us/oauth/authorize", "https://zoom.us/oauth/token", "meeting:write:meeting",
             "https://api.zoom.us/v2/users/me/meetings", "join_url"),
}


class LinkRequest(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    scheduled_at: AwareDatetime
    duration_minutes: int = Field(ge=5, le=1440)
    remember: bool = False
    code: str = ""
    state: str = ""


@router.get("/{provider}/callback", response_class=HTMLResponse)
def callback(provider: Provider):
    # No untrusted query values are interpolated into HTML.
    origin = json.dumps(env["MEETING_WEB_ORIGIN"].rstrip("/")).replace("<", "\\u003c")
    return HTMLResponse(f"""<!doctype html><title>Meeting sign-in</title>
    Return to DigiCRM to finish scheduling.
    <script>
    const params = new URLSearchParams(location.search);
    history.replaceState(null, '', location.pathname);
    if (window.opener) {{
      window.opener.postMessage({{state:params.get('state'),code:params.get('code')}}, {origin});
      window.close();
    }}
    </script>""", headers={"Cache-Control": "no-store", "Referrer-Policy": "no-referrer"})


def provider_body(provider, req):
    start = utc(req.scheduled_at)
    stamp = start.isoformat() + "Z"
    if provider == "google":
        return {}
    if provider == "zoom":
        return dict(topic=req.title, type=2, start_time=stamp, duration=req.duration_minutes)
    end = start + timedelta(minutes=req.duration_minutes)
    return dict(subject=req.title, startDateTime=stamp, endDateTime=end.isoformat() + "Z")


@router.post("/{provider}/link")
def generate(provider: Provider, req: LinkRequest,
             user=Depends(require_feature_permission("meetings", "create")),
             db: Session = Depends(get_db)):
    if not user.tenant_id:
        raise HTTPException(403, "Tenant required")
    auth, token_url, scope, endpoint, field = providers[provider]
    prefix = "MEETING_" + provider.upper()
    try:
        client = env[prefix + "_CLIENT_ID"]
        secret = env[prefix + "_CLIENT_SECRET"]
        base = env["MEETING_API_BASE"].rstrip("/")
        if not env.get("MEETING_WEB_ORIGIN") or not client or not secret or not base:
            raise ValueError
        cipher = Fernet(env["MEETING_TOKEN_KEY"].encode())
    except (KeyError, ValueError, AttributeError):
        raise HTTPException(503, "Provider not configured. Paste a meeting link instead.")
    redirect = f"{base}/meetings/oauth/{provider}/callback"
    key = dict(tenant=user.tenant_id, uid=user.id, provider=provider)
    where = " WHERE tenant_id=:tenant AND user_id=:uid AND provider=:provider"
    identity = json.dumps([key, req.remember], sort_keys=True).encode()

    def authorize():
        state = cipher.encrypt(identity).decode()
        params = dict(response_type="code", client_id=client, redirect_uri=redirect, state=state)
        if provider == "google":
            params.update(scope=scope, prompt="consent", access_type="offline" if req.remember else "online")
        if provider == "teams":
            params.update(scope=scope + (" offline_access" if req.remember else ""))
        return {"url": auth + "?" + urlencode(params), "state": state}

    refresh = None
    if req.code:
        try:
            if cipher.decrypt(req.state.encode(), ttl=600) != identity:
                raise InvalidToken
        except InvalidToken:
            raise HTTPException(400, "Invalid or expired sign-in")
        data = dict(grant_type="authorization_code", code=req.code, redirect_uri=redirect)
    else:
        if not req.remember:
            return authorize()
        stored = db.execute(text("SELECT token FROM meeting_connections" + where + " FOR UPDATE"), key).scalar()
        if not stored:
            return authorize()
        try:
            refresh = cipher.decrypt(stored.encode()).decode()
        except InvalidToken:
            return authorize()
        data = dict(grant_type="refresh_token", refresh_token=refresh)
    basic = None
    if provider == "zoom":
        basic = (client, secret)
    else:
        data.update(client_id=client, client_secret=secret)
    try:
        result = provider_post(db, key, "refresh" if refresh else "exchange",
                               token_url, "access_token", data=data, auth=basic, timeout=15)
        if refresh and result.status_code in (400, 401):
            db.execute(text("DELETE FROM meeting_connections" + where), key)
            db.commit()
            return authorize()
        result.raise_for_status()
        tokens = result.json()
        access = tokens["access_token"]
        refresh = tokens.get("refresh_token") or refresh
        if req.remember and refresh:
            db.execute(text("""
                INSERT INTO meeting_connections (tenant_id,user_id,provider,token)
                VALUES (:tenant,:uid,:provider,:token)
                ON CONFLICT (tenant_id,user_id,provider) DO UPDATE SET token=excluded.token
            """), {**key, "token": cipher.encrypt(refresh.encode()).decode()})
            db.commit()
        result = provider_post(db, key, "create", endpoint, field, headers={"Authorization": "Bearer " + access},
                            json=provider_body(provider, req), timeout=20)
        result.raise_for_status()
        link = result.json()[field]
        if not link or not link.startswith("https://"):
            raise ValueError
        return {"link": link, "saved": bool(req.remember and refresh)}
    except (httpx.HTTPError, KeyError, ValueError, TypeError):
        raise HTTPException(502, "Provider failed. Check account permissions or paste a link.")


@router.get("/usage/logs")
def usage_logs(
    provider: Provider | None = None,
    operation: Literal["create", "exchange", "refresh"] | None = None,
    outcome: Literal["success", "failed", "rate_limited", "timeout", "network_error"] | None = None,
    search: str = Query("", max_length=120),
    start: AwareDatetime | None = None,
    end: AwareDatetime | None = None,
    page: int = Query(1, ge=1, le=1000000),
    user=Depends(require_super_admin),
    db: Session = Depends(get_db),
):
    if start and end and start >= end:
        raise HTTPException(422, "Check the date range")
    q = (db.query(Usage, Tenant.name.label("tenant"), User.full_name.label("actor"))
         .outerjoin(Tenant, Tenant.id == Usage.tenant_id)
         .outerjoin(User, and_(User.id == Usage.user_id, User.tenant_id == Usage.tenant_id)))
    selected = getattr(user, "selected_tenant_id", None)
    if selected:
        q = q.filter(Usage.tenant_id == selected)
    for column, value in ((Usage.provider, provider), (Usage.operation, operation),
                          (Usage.outcome, outcome)):
        if value:
            q = q.filter(column == value)
    if start:
        q = q.filter(Usage.created_at >= start)
    if end:
        q = q.filter(Usage.created_at < end)
    if search.strip():
        term = search.strip().lower()
        q = q.filter(func.lower(Tenant.name).contains(term, autoescape=True) |
                     func.lower(User.full_name).contains(term, autoescape=True))
    counts = q.with_entities(
        Usage.provider, func.count(Usage.id),
        func.count(Usage.id).filter(Usage.operation == "create", Usage.outcome == "success"),
        func.count(Usage.id).filter(Usage.outcome != "success"),
        func.count(Usage.id).filter(Usage.outcome == "rate_limited"),
    ).group_by(Usage.provider).all()
    summary = {name: dict(calls=total, links=links, errors=errors, limited=limited)
               for name, total, links, errors, limited in counts}
    rows = q.order_by(Usage.created_at.desc(), Usage.id.desc()).offset((page-1)*50).limit(50)
    return {"summary": summary, "items": [
        dict(id=str(r.id), tenant_id=r.tenant_id, user_id=r.user_id, tenant=tenant, actor=actor,
             provider=r.provider, operation=r.operation, outcome=r.outcome,
             status=r.http_status, ms=r.latency_ms, time=r.created_at)
        for r, tenant, actor in rows
    ]}
