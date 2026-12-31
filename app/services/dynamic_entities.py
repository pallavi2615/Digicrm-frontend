"""Metadata for reusable CRM forms and personal list columns.

Every query is explicitly scoped. The only connection-level reads are needed
for the existing Super Admin ORM read-only guard (global metadata is not CRM
record data). Writes use the normal session and never bypass that guard.
"""
import json
from fastapi import HTTPException
from sqlalchemy import text
from app.models.tenant import Tenant
from app.services.industry_module_service import tenant_template, tenant_enabled_keys
from app.core.permissions import FEATURE_MATRIX


def read(db, sql, **params):
    return db.connection().execute(text(sql), params).mappings().all()


def write(db, sql, **params):
    return db.execute(text(sql), params)


def registered(db, key):
    return next(iter(read(db, 'SELECT * FROM form_master WHERE form_key=:key AND active', key=key)), None)


def industry_key(db, tenant):
    if not tenant:
        return ''
    template = tenant_template(db, tenant)
    return str(template.key if template else '')


def check_access(db, user, key, tenant=None):
    master = registered(db, key)
    if not master:
        raise HTTPException(404, 'Unregistered entity')
    module = master['module_key']
    if 'view' not in FEATURE_MATRIX.get(module, {}).get(user.role, []):
        raise HTTPException(403, 'Module access denied')
    if tenant and user.role != "super_admin" and tenant.is_onboarded and module not in tenant_enabled_keys(db, tenant):
        raise HTTPException(403, 'Module not enabled')
    return master


def registry(db, key, tenant, industry=None):
    ind = industry if industry is not None else industry_key(db, tenant)
    tid = tenant.id if tenant else None
    return read(db, '''SELECT * FROM entity_field_registry WHERE entity_key=:key AND active
        AND (industry_key='' OR industry_key=:ind)
        AND (owner_tenant_id IS NULL OR owner_tenant_id=:tid)
        ORDER BY (owner_tenant_id IS NOT NULL), (industry_key<>''), id''', key=key, ind=ind, tid=tid)


def default_version(db, key, ind):
    rows = read(db, '''SELECT v.id FROM form_template_versions v JOIN form_templates t ON t.id=v.template_id
        WHERE t.form_key=:key AND t.owner_tenant_id IS NULL AND t.industry_key IN ('',:ind)
        ORDER BY (t.industry_key=:ind) DESC, v.version DESC LIMIT 1''', key=key, ind=ind)
    if not rows:
        raise HTTPException(409, 'No published form template')
    return rows[0]['id']


def assignment(db, key, tenant, ind):
    rows = read(db, '''SELECT a.version_id FROM tenant_form_assignments a JOIN form_template_versions v ON v.id=a.version_id
        JOIN form_templates t ON t.id=v.template_id WHERE a.owner_tenant_id=:tid AND a.form_key=:key AND a.industry_key=:ind
        AND t.form_key=a.form_key AND t.industry_key IN ('',:ind) AND (t.owner_tenant_id IS NULL OR t.owner_tenant_id=:tid)''', tid=tenant.id, key=key, ind=ind)
    return rows[0]['version_id'] if rows else None


def resolved(db, tenant, key, ind=None):
    ind = industry_key(db, tenant) if ind is None else ind
    assigned = assignment(db, key, tenant, ind)
    version = assigned or default_version(db, key, ind)
    rows = read(db, '''SELECT f.source_type, ff.config FROM form_template_fields ff JOIN entity_field_registry f ON f.id=ff.field_id
        WHERE ff.version_id=:v AND f.entity_key=:key AND (f.owner_tenant_id IS NULL OR f.owner_tenant_id=:tid)
        AND f.industry_key IN ('',:ind) ORDER BY ff.position''', v=version, key=key, tid=tenant.id, ind=ind)
    standard = [dict(r['config']) for r in rows if r['source_type']=='standard']
    fields = [dict(r['config']) for r in rows if r['source_type']=='custom']
    if key == 'leads':
        # Overlay new defaults without mutating historical form versions.
        phone = next((f for f in standard if f['key']=='phone'), None)
        if phone and not any(f['key']=='alternate_phone' for f in standard):
            standard.insert(standard.index(phone)+1, {**phone, 'key':'alternate_phone',
                'label':'Alternate Number','visible':True,'required':False})
        for f in standard:
            if f['key'] in ('value','estimated_value') and f['label'] in ('Value','Estimated Value'):
                f['label']='Amount'
    # Old definitions are authoritative for pre-existing tenants. Merge any
    # new industry defaults without changing IDs or losing original answers.
    legacy = ((tenant.settings or {}).get('custom_form_definitions_v1') or {}).get(key)
    if not assigned and legacy:
        old = legacy.get('fields', [])
        labels = {f['label'].casefold() for f in old}
        keys = {f['key'] for f in old}
        fields = list(old) + [f for f in fields if f['key'] not in keys and f['label'].casefold() not in labels][:max(0,50-len(old))]
    return {'version': version, 'fields': fields, 'standard_fields': standard}


def publish(db, tenant, key, config, actor_id=None, ind=None):
    """Caller holds tenant row lock; each publish creates an immutable version."""
    ind = industry_key(db, tenant) if ind is None else ind
    tid = tenant.id
    current = resolved(db, tenant, key, ind)
    if config['version'] != current['version']:
        raise HTTPException(409, 'Form changed; reopen before saving')
    available = registry(db, key, tenant, ind)
    by_key = {r['field_key']: r for r in available}
    standard = config.get('standard_fields')
    if standard is None:
        standard = current['standard_fields']
    std_by_key = {f['key']:f for f in standard}
    existing_std = {f['key']: f for f in current['standard_fields']}
    if set(std_by_key) != set(existing_std) or len(std_by_key)!=len(standard):
        raise HTTPException(422, 'Invalid standard field configuration')
    for f in standard:
        r=by_key[f['key']]
        if not f['label'].strip() or (f['key'] in ('assigned_to','status','state') and f['required']) or f['type'] != r['data_type'] or (r['system_required'] and (not f['visible'] or not f['required'])) or (f['required'] and not f['visible']):
            raise HTTPException(422, f"Invalid configuration for {f['label']}")
    # Preserve old custom definitions even when a field is removed, so 360
    # and column catalogs can label historical saved values.
    for f in current['fields'] + config['fields']:
        r=by_key.get(f['key'])
        if r and (r['source_type']!='custom' or r['data_type']!=f['type']):
            raise HTTPException(422, 'Field identity/type cannot change')
        if not r:
            write(db, '''INSERT INTO entity_field_registry(entity_key,field_key,industry_key,owner_tenant_id,label,data_type,source_type,options)
                VALUES (:key,:field,:ind,:tid,:label,:typ,'custom',CAST(:opts AS jsonb)) ON CONFLICT DO NOTHING''', key=key, field=f['key'], ind=ind, tid=tid, label=f['label'], typ=f['type'], opts=json.dumps(f['options']))
    write(db, '''INSERT INTO form_templates(form_key,industry_key,owner_tenant_id) VALUES (:key,:ind,:tid) ON CONFLICT DO NOTHING''',key=key,ind=ind,tid=tid)
    template=read(db,'SELECT id FROM form_templates WHERE form_key=:key AND industry_key=:ind AND owner_tenant_id=:tid',key=key,ind=ind,tid=tid)[0]['id']
    version=write(db, '''INSERT INTO form_template_versions(template_id,version,created_by)
        SELECT :t,coalesce(max(version),0)+1,:actor FROM form_template_versions WHERE template_id=:t RETURNING id''',t=template,actor=actor_id).scalar_one()
    by_key={r['field_key']:r for r in registry(db,key,tenant,ind)}
    for i,f in enumerate(standard+config['fields']):
        write(db, 'INSERT INTO form_template_fields(version_id,field_id,position,config) VALUES (:v,:f,:p,CAST(:cfg AS jsonb))', v=version,f=by_key[f['key']]['id'],p=i,cfg=json.dumps(f))
    write(db, '''INSERT INTO tenant_form_assignments VALUES (:tid,:ind,:key,:v)
        ON CONFLICT(owner_tenant_id,industry_key,form_key) DO UPDATE SET version_id=excluded.version_id''',tid=tid,ind=ind,key=key,v=version)
    return {'version':version,'fields':config['fields'],'standard_fields':standard}


def provision(db, tenant, template, enabled_modules):
    for row in read(db,'SELECT form_key,module_key FROM form_master WHERE active'):
        key=row['form_key']
        if row['module_key'] not in enabled_modules or assignment(db,key,tenant,template.key):
            continue
        cfg=resolved(db,tenant,key,template.key)
        legacy=((tenant.settings or {}).get('custom_form_definitions_v1') or {}).get(key)
        if legacy:
            publish(db,tenant,key,cfg,ind=template.key)
        else:
            write(db, 'INSERT INTO tenant_form_assignments VALUES (:tid,:ind,:key,:v) ON CONFLICT DO NOTHING',tid=tenant.id,ind=template.key,key=key,v=cfg['version'])


def field_catalog(db,key,tenant, *, active_only=False):
    rows=registry(db,key,tenant)
    fields={r['field_key']:{'key':r['field_key'],'label':r['label'],'type':r['data_type'],'source':r['source_type'],'options':r['options']} for r in rows if r['table_available']}
    if tenant:
        cfg=resolved(db,tenant,key)
        for f in cfg['standard_fields']+cfg['fields']:
            if f['key'] in fields or (f['key'].startswith('cf_') and f['key'] not in {r['field_key'] for r in rows}):
                fields[f['key']]={**fields.get(f['key'], {'source':'custom'}), **{k:f[k] for k in ('key','label','type','options')}}
        if active_only:
            current = {f['key'] for f in cfg['fields']}
            return {k: f for k, f in fields.items() if f['source'] != 'custom' or k in current}
        # Most recently published labels for retired fields.
        history=read(db, '''SELECT DISTINCT ON (f.field_key) f.field_key, ff.config FROM form_templates t
            JOIN form_template_versions v ON v.template_id=t.id JOIN form_template_fields ff ON ff.version_id=v.id
            JOIN entity_field_registry f ON f.id=ff.field_id WHERE t.form_key=:key AND t.owner_tenant_id=:tid AND t.industry_key=:ind
            ORDER BY f.field_key,v.version DESC''',key=key,tid=tenant.id,ind=industry_key(db,tenant))
        active={f['key'] for f in cfg['standard_fields']+cfg['fields']}
        for h in history:
            if h['field_key'] in fields and h['field_key'] not in active:
                fields[h['field_key']]['label']=h['config']['label']
    return fields


def detail_fields(db, key, tenant, stored):
    if not tenant:
        return []
    catalog=field_catalog(db,key,tenant)
    values=((stored or {}).get('configured_forms') or {}).get(key) or {}
    cfg=resolved(db,tenant,key)
    active=[f['key'] for f in cfg['fields']]
    result = [{**catalog[k], 'value':values.get(k)} for k in dict.fromkeys(active+list(values)) if k in catalog and catalog[k]['source']=='custom']
    # A legacy field deleted before this migration may no longer have a definition.
    # Its value remains on the authorized record; do not guess its former label.
    import re
    known = {r['field_key'] for r in read(db, 'SELECT field_key FROM entity_field_registry WHERE entity_key=:key AND (owner_tenant_id IS NULL OR owner_tenant_id=:tid)', key=key, tid=tenant.id)}
    for k, value in values.items():
        if k not in catalog and k not in known and re.fullmatch(r'cf_[a-f0-9]{32}', k):
            result.append({'key':k,'label':f'Archived field ({k[3:11]})','type':'text','source':'custom','value':value})
    return result


def validate_standard(db, tenant_id, key, values, version):
    if not registered(db,key):
        return
    tenant=db.query(Tenant).filter(Tenant.id==tenant_id).with_for_update().populate_existing().first()
    if tenant is None:
        raise HTTPException(404, 'Tenant not found')
    cfg=resolved(db,tenant,key)
    if version is not None and version != cfg['version']:
        raise HTTPException(409,'Form changed; reopen it before submitting')
    # Map the existing UI aliases to the actual API payload. Location is one
    # DB field on companies, and lead location metadata is stored in JSON.
    for f in cfg['standard_fields']:
        if not f['visible'] or not f['required']:
            continue
        k=f['key']; value=values.get(k)
        if key=='leads':
            if k=='company': value=values.get('company_name') or values.get('company')
            elif k=='value': value=values.get('estimated_value')
            elif k in ('designation','industry','city','country','state'): value=value or (values.get('custom_fields') or {}).get(k)
        elif key=='companies':
            if k=='employee_count': value=values.get('employees')
            elif k=='annual_revenue': value=values.get('revenue')
            elif k in ('city','country','state'):
                # Company storage has one combined location. Validate the available parts.
                parts=[p.strip() for p in (values.get('location') or '').split(',') if p.strip()]
                value=(parts[0] if parts else None) if k=='city' else (parts[-1] if len(parts)>=2 else None) if k=='country' else (', '.join(parts[1:-1]) if len(parts)>=3 else None)
        if value is None or (isinstance(value,str) and not value.strip()):
            raise HTTPException(422,f"{f['label']} is required")

    return cfg['version']
