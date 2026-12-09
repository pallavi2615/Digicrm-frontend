from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.security import decode_token
from app.models.user import User

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    """JWT token se current user nikaalo."""
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"},
        )

    payload = decode_token(credentials.credentials)
    if not payload or payload.get("type") != "access":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        )

    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token payload")

    user = db.query(User).filter(User.id == int(user_id)).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    if user.status != "active":
        raise HTTPException(status_code=403, detail="User inactive")

    from app.core.tenant_context import (
        SCOPE_KEY, ACTOR_KEY, READ_ONLY_KEY, READ_ONLY_MESSAGE,
        is_platform_path, is_read_only_request,
    )
    from app.models.tenant import Tenant

    platform_path = is_platform_path(request.url.path)
    # Metadata is unscoped, but do not permit writes to tenant/me or onboarding metadata.
    metadata_only = request.url.path.rstrip("/") in {
        "/api/v1/tenant/me", "/api/v1/tenants/my-modules", "/api/v1/onboarding/my-modules",
        "/api/v1/onboarding/my-branding", "/api/v1/onboarding/tenant-currency", "/api/v1/auth/my-permissions",
    }
    if user.role == "super_admin" and (not platform_path or metadata_only or (request.url.path.rstrip("/") == "/api/v1/wallet/platform-balance" and request.method.upper() != "GET")):
        if not is_read_only_request(request.method, request.url.path):
            raise HTTPException(403, READ_ONLY_MESSAGE)
        db.info[READ_ONLY_KEY] = True

    selected = request.headers.get("X-Tenant-ID")
    industry_category = None
    if user.role == "super_admin" and not platform_path:
        # API namespaces are explicit; dashboard/common endpoints stay unchanged.
        path = request.url.path.rstrip("/")
        for prefix, category in (("/api/v1/fintech", "fintech"), ("/api/v1/realestate", "realestate"),
                                 ("/api/v1/education", "education"), ("/api/v1/it", "it")):
            if path == prefix or path.startswith(prefix + "/"):
                industry_category = category
                break
        if industry_category and selected is None:
            raise HTTPException(403, "Select a tenant to view industry data")
    if selected is not None:
        if not selected.isascii() or not selected.isdecimal() or len(selected) > 10 or not 0 < int(selected) <= 2147483647:
            raise HTTPException(400, "Invalid X-Tenant-ID")
        tenant_id = int(selected)
        if user.role != "super_admin":
            if user.tenant_id != tenant_id:
                raise HTTPException(403, "Cannot switch to another tenant")
        elif not platform_path:
            if not db.query(Tenant.id).filter(Tenant.id == tenant_id).first():
                raise HTTPException(404, "Selected tenant not found")
            if industry_category:
                from app.services.industry_module_service import require_superadmin_industry
                require_superadmin_industry(db, tenant_id, industry_category)
            # Legacy data routes use user.tenant_id; this snapshot is for read queries only.
            # Identity, permissions, and workspace metadata always use the actual actor.
            actor = User(**{column.key: getattr(user, column.key) for column in User.__table__.columns})
            actor.tenant_id = tenant_id
            actor.selected_tenant_id = tenant_id
            db.expunge(user)
            db.info[SCOPE_KEY] = tenant_id
            db.info[ACTOR_KEY] = actor.id
            return actor

    return user


def require_roles(*allowed_roles: str):
    """Role-based access control — decorator factory."""
    def checker(user: User = Depends(get_current_user)) -> User:
        if user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Requires one of roles: {', '.join(allowed_roles)}",
            )
        return user
    return checker