"""
FastAPI dependencies for Real Estate CRM route protection.

Expose reusable dependency callables for route-level authorization.
"""

from fastapi import Depends, HTTPException, status

from app.core.deps import get_current_user
from app.core.re_roles import (
    ReRole,
    get_re_role,
    is_buyer,
    is_manager_or_above,
    is_staff,
)


def require_re_manager(user=Depends(get_current_user)):
    """Restrict access to Sales Manager and above."""
    if not is_manager_or_above(user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Sales manager access or higher is required.",
        )
    return user


def require_re_admin(user=Depends(get_current_user)):
    """Restrict access to tenant administrators and above."""
    if get_re_role(user) not in (ReRole.SUPER_ADMIN, ReRole.ADMIN):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access is required.",
        )
    return user


def require_buyer(user=Depends(get_current_user)):
    """Restrict access to the Buyer role."""
    if not is_buyer(user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Buyer access is required.",
        )
    return user


def require_staff(user=Depends(get_current_user)):
    """Restrict access to staff roles (i.e. everyone except buyers)."""
    if not is_staff(user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Staff access is required.",
        )
    return user