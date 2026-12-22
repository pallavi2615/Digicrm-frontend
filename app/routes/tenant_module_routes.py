from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List

from app.db.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.models.tenant import Tenant
from app.core.module_templates import MODULE_TEMPLATES
from app.models.master import ModuleMaster, FeatureMaster
from app.services import industry_module_service as ims
from app.services.tenant_onboarding_service import (
    activate_modules_for_tenant,
    deactivate_modules_for_tenant,
)

router = APIRouter(prefix="/tenants", tags=["Tenant Modules"])


class ActivateModulesPayload(BaseModel):
    modules: List[str]


@router.post("/activate-modules")
def activate_modules(
    payload: ActivateModulesPayload,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Activate modules for current tenant (Updates Tenant.enabled_modules)."""
    if user.role not in ("admin", "super_admin"):
        raise HTTPException(403, "Only admins can activate modules")
    
    tenant = db.query(Tenant).filter(Tenant.id == user.tenant_id).first()
    if not tenant:
        raise HTTPException(404, "Tenant not found")
        
    template = ims.tenant_template(db, tenant)
    allowed = ims.allowed_modules(db, template)
    # Validate the incoming request before merging historical enabled keys.
    ims.resolve_keys(allowed, template, payload.modules)
    current = ims.resolve_keys(allowed, template, tenant.enabled_modules or [], strict=False)
    keys = ims.resolve_keys(allowed, template, [*current, *payload.modules])
    ims.save_enabled_modules(db, tenant, keys, preserve_features=True)
    if template:
        ims.sync_workspace(db, tenant, template, keys, (tenant.settings or {}).get("pipeline_stages", []))
    db.commit()
    
    return {"success": True, "modules": tenant.enabled_modules}



# app/api/v1/tenants.py

# @router.get("/my-modules")
# def get_my_modules(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
#     tenant = db.query(Tenant).filter(Tenant.id == current_user.tenant_id).first()
#     if not tenant:
#         return {"modules": []}

#     enabled_keys = set(tenant.enabled_modules or [])

#     # ⭐ 100% DYNAMIC: is_always_on = True wale saare modules force include karo
#     always_on_modules = db.query(ModuleMaster).filter(
#         ModuleMaster.is_always_on == True,
#         ModuleMaster.is_active == True
#     ).all()
#     for sm in always_on_modules:
#         enabled_keys.add(sm.key)

#     all_modules = db.query(ModuleMaster).filter(
#         ModuleMaster.key.in_(enabled_keys),
#         ModuleMaster.is_active == True
#     ).order_by(ModuleMaster.sort_order).all()

#     # Tree structure banao
#     module_map = {}
#     for m in all_modules:
#         module_map[m.key] = {
#             "key": m.key,
#             "name": m.name,
#             "icon": m.icon,
#             "category": m.category,
#             "url": m.url_path or f"/{m.key}",
#             "parent_key": m.parent_key,
#             "children": [],
#         }

#     top_level = []
#     for m in all_modules:
#         node = module_map[m.key]
#         if m.parent_key and m.parent_key in module_map:
#             module_map[m.parent_key]["children"].append(node)
#         else:
#             top_level.append(node)

#     # Category ke hisaab se group karo
#     groups = {}
#     for node in top_level:
#         cat = (node["category"] or "other").capitalize()
#         if cat not in groups:
#             groups[cat] = {"group": cat, "modules": []}
#         groups[cat]["modules"].append(node)

#     return {"modules": list(groups.values())}
@router.get("/my-modules")
def get_my_modules(request: Request, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    print(f"\n{'='*60}")
    print(f"🔍 DEBUG: /my-modules called")
    print(f"🔍 User: {current_user.email}, Role: {current_user.role}")
    print(f"🔍 Tenant ID: {current_user.tenant_id}")

    # ⭐⭐ SUPERADMIN CHECK PEHLE — kyunki superadmin ka tenant_id None hota hai
    navigation_scope = {}
    if current_user.role == "super_admin":
        all_modules, navigation_scope = ims.superadmin_navigation(db, request.headers.get("X-Tenant-ID"))
        print(f"⭐ Found {len(all_modules)} scoped Super Admin modules")
    else:
        # Baaki users ke liye tenant check karo
        tenant = db.query(Tenant).filter(Tenant.id == current_user.tenant_id).first()
        if not tenant:
            print(f"❌ No tenant for normal user, returning empty")
            return {"modules": []}
        
        enabled_keys = ims.tenant_enabled_keys(db, tenant)
        all_modules = db.query(ModuleMaster).filter(
            ModuleMaster.key.in_(enabled_keys), ModuleMaster.is_active == True
        ).order_by(ModuleMaster.sort_order).all()
        print(f"👤 Normal user ({tenant.name}): Found {len(all_modules)} modules")

    # Build tree structure
    if current_user.role != "admin":
        all_modules = [m for m in all_modules if m.key != "form_configuration"]
    else:
        from app.services.form_scope import eligible_forms
        template = ims.tenant_template(db, tenant)
        navigation_scope["configurable_forms"] = eligible_forms(all_modules, getattr(template, "module_category", None))
    if current_user.role not in ("admin", "super_admin"):
        all_modules = [m for m in all_modules if m.key != "bin"]
    module_map = {}
    for m in all_modules:
        module_map[m.key] = {
            "key": m.key,
            "title": m.name,
            "icon": m.icon or "Circle",
            "url": m.url_path or f"/{m.key}",
            "parent_key": m.parent_key,
            "category": m.category or "other",
            "sort_order": m.sort_order,
            "children": [],
        }

    top_level = []
    for m in all_modules:
        node = module_map[m.key]
        if m.parent_key and m.parent_key in module_map:
            module_map[m.parent_key]["children"].append(node)
        else:
            top_level.append(node)

    top_level.sort(key=lambda x: x.get("sort_order", 999))

    # Group by category
    CATEGORY_ICONS = {
        "core": "Layers", "sales": "KanbanSquare", "fintech": "Landmark",
        "marketing": "Megaphone", "support": "Headphones", "ops": "Zap",
        "analytics": "BarChart3", "system": "Settings", "admin": "Crown",
    }
    # Match the shared/industry distinction used by the module resolver.
    # Only reorder groups already permitted for this user and tenant.
    CATEGORY_ORDER = ["core", "sales", "marketing", "support", "ops", "analytics", "system", "admin"]

    def sidebar_position(group):
        key = group["key"]
        if key not in ims.SUPERADMIN_COMMON and key != "other":
            return 2
        if key not in CATEGORY_ORDER:
            return 999
        index = CATEGORY_ORDER.index(key)
        return index if index < 2 else index + 1

    groups = {}
    for node in top_level:
        cat = (node["category"] or "other").lower()
        if cat not in groups:
            groups[cat] = {
                "key": cat,
                "label": cat.upper(),
                "icon": CATEGORY_ICONS.get(cat, "Layers"),
                "items": [],
            }
        groups[cat]["items"].append(node)

    sorted_groups = sorted(
        groups.values(),
        key=sidebar_position
    )

    print(f"✅ Returning {len(sorted_groups)} groups with {sum(len(g['items']) for g in sorted_groups)} modules")
    print(f"{'='*60}\n")

    return {"modules": sorted_groups, **navigation_scope}