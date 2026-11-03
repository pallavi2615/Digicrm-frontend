from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime


# ─── Own profile ───────────────────────────────────────────
class UserResponse(BaseModel):
    id: int
    full_name: str
    email: str
    role: str
    status: str
    is_onboarded: bool = False  # ⭐ ADD
    must_change_password: bool = False
    tenant_id: Optional[int] = None
    manager_id: Optional[int] = None       # ⭐ NEW
    invited_by: Optional[int] = None
    phone: Optional[str] = None
    avatar_url: Optional[str] = None
    department: Optional[str] = None
    designation: Optional[str] = None
    email_verified: bool = False
    must_change_password: bool = False
    last_login: Optional[datetime] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class UserUpdateMe(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    avatar_url: Optional[str] = None
    department: Optional[str] = None
    designation: Optional[str] = None


class UserPasswordUpdate(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=8)


class UserRoleUpdate(BaseModel):
    role: str


# ─── Team listing ──────────────────────────────────────────
class TeamMemberResponse(BaseModel):
    id: int
    full_name: str
    email: str
    role: str
    status: str
    tenant_id: Optional[int] = None
    manager_id: Optional[int] = None       # ⭐ NEW
    invited_by: Optional[int] = None
    phone: Optional[str] = None
    department: Optional[str] = None
    designation: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class UserLiteResponse(BaseModel):
    id: int
    full_name: str
    email: str
    role: str

    class Config:
        from_attributes = True


# ─── Invite ────────────────────────────────────────────────
class UserInviteRequest(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=200)
    email: EmailStr
    role: str
    tenant_id: Optional[int] = None           # required for SuperAdmin
    manager_id: Optional[int] = None           # ⭐ NEW
    send_welcome_email: bool = True


class UserInviteResponse(BaseModel):
    user_id: int
    email: str
    full_name: str
    role: str
    tenant_id: int
    temp_password: Optional[str] = None
    email_sent: bool
    email_error: Optional[str] = None