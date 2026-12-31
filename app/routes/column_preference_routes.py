"""Personal layout settings. This is an account operation, never a CRM write."""
import json
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from app.core.deps import get_current_user
from app.db.database import get_db
from app.models.tenant import Tenant
from app.services.dynamic_entities import check_access, industry_key, field_catalog, read, write

router = APIRouter(prefix='/users/me/column-preferences', tags=['Personal Columns'])

class Preference(BaseModel):
    visible_columns: list[str] = Field(max_length=250)


def context(db, user, request, view_key):
    row = read(db, 'SELECT form_key FROM view_master WHERE view_key=:v', v=view_key)
    if not row:
        raise HTTPException(404, 'Unknown list view')
    key=row[0]['form_key']
    selected=request.headers.get('X-Tenant-ID')
    tid=int(selected) if user.role=='super_admin' and selected else (None if user.role=='super_admin' else user.tenant_id)
    tenant=db.query(Tenant).filter(Tenant.id==tid).first() if tid else None
    if tid and not tenant:
        raise HTTPException(404,'Tenant not found')
    if user.role!='super_admin' and not tenant:
        raise HTTPException(403,'Tenant required')
    check_access(db,user,key,tenant)
    ind=industry_key(db,tenant)
    ctx=f'tenant:{tid}:{ind}' if tenant else 'platform:all'
    catalog=field_catalog(db,key,tenant,active_only=key in ("leads","contacts","companies"))
    # Match existing UI permissions for assignees; tenant identifier is platform-only.
    if user.role not in ('admin','manager','sales_manager','super_admin'):
        catalog.pop('assigned_to',None)
    if user.role=='super_admin':
        catalog['tenant']={'key':'tenant','label':'Tenant','type':'text','source':'computed'}
    rows=read(db,'''SELECT visible_columns FROM view_templates WHERE view_key=:v AND industry_key IN ('',:i)
        ORDER BY (industry_key=:i) DESC LIMIT 1''',v=view_key,i=ind)
    defaults=[k for k in (rows[0]['visible_columns'] if rows else []) if k in catalog]
    if user.role=='super_admin' and not tenant:
        defaults.append('tenant')
    return tenant,ctx,catalog,defaults


def response(db,user,view,ctx,catalog,defaults):
    prefs=read(db,'SELECT visible_columns FROM user_view_preferences WHERE user_id=:u AND context_key=:c AND view_key=:v',u=user.id,c=ctx,v=view)
    chosen=prefs[0]['visible_columns'] if prefs else defaults
    visible=[k for k in chosen if k in catalog]
    return {'columns':list(catalog.values()),'visible_columns':visible or defaults, 'defaults':defaults}

@router.get('/{view_key}')
def get_preferences(view_key: str, request: Request, user=Depends(get_current_user), db:Session=Depends(get_db)):
    tenant,ctx,catalog,defaults=context(db,user,request,view_key)
    return response(db,user,view_key,ctx,catalog,defaults)

@router.put('/{view_key}')
def save_preferences(view_key: str, payload: Preference, request: Request,user=Depends(get_current_user),db:Session=Depends(get_db)):
    tenant,ctx,catalog,defaults=context(db,user,request,view_key)
    cols=list(dict.fromkeys(payload.visible_columns))
    if not cols:
        raise HTTPException(422,'Select at least one data column')
    if any(k not in catalog for k in cols):
        raise HTTPException(422,'Unknown or unauthorized column')
    write(db,'''INSERT INTO user_view_preferences(user_id,context_key,view_key,owner_tenant_id,visible_columns) VALUES (:u,:c,:v,:tid,CAST(:cols AS jsonb))
        ON CONFLICT(user_id,context_key,view_key) DO UPDATE SET visible_columns=excluded.visible_columns,updated_at=now()''',u=user.id,c=ctx,v=view_key,tid=tenant.id if tenant else None,cols=json.dumps(cols))
    db.commit()
    return response(db,user,view_key,ctx,catalog,defaults)

@router.delete('/{view_key}')
def reset_preferences(view_key:str,request:Request,user=Depends(get_current_user),db:Session=Depends(get_db)):
    tenant,ctx,catalog,defaults=context(db,user,request,view_key)
    write(db,'DELETE FROM user_view_preferences WHERE user_id=:u AND context_key=:c AND view_key=:v',u=user.id,c=ctx,v=view_key)
    db.commit()
    return response(db,user,view_key,ctx,catalog,defaults)
