from sqlalchemy.orm import Session
from typing import List
import logging

from app.models.tenant_feature import TenantFeature
from app.core.module_templates import MODULE_TEMPLATES

logger = logging.getLogger(__name__)


def activate_modules_for_tenant(
    db: Session,
    tenant_id: int,
    module_keys: List[str],
) -> dict:
    """Activate all features of given modules for a tenant. Idempotent."""
    total_features = 0
    activated_modules = []
    skipped_modules = []
    global_order = 0
    
    for module_key in module_keys:
        template = MODULE_TEMPLATES.get(module_key)
        if not template:
            logger.warning(f"Unknown module: {module_key}")
            skipped_modules.append(module_key)
            continue
        
        activated_modules.append(module_key)
        
        for feature in template["features"]:
            existing = (
                db.query(TenantFeature)
                .filter(
                    TenantFeature.tenant_id == tenant_id,
                    TenantFeature.feature_key == feature["key"],
                )
                .first()
            )
            
            if existing:
                # Update existing
                existing.module_key = module_key
                existing.label = feature["label"]
                existing.route = feature["route"]
                existing.icon = feature.get("icon")
                existing.is_active = True
                existing.order = global_order
            else:
                # Create new
                db.add(TenantFeature(
                    tenant_id=tenant_id,
                    feature_key=feature["key"],
                    module_key=module_key,
                    label=feature["label"],
                    route=feature["route"],
                    icon=feature.get("icon"),
                    is_active=True,
                    order=global_order,
                ))
            
            total_features += 1
            global_order += 1
    
    db.commit()
    
    return {
        "activated_modules": activated_modules,
        "skipped_modules": skipped_modules,
        "features_count": total_features,
    }


def deactivate_modules_for_tenant(
    db: Session,
    tenant_id: int,
    module_keys: List[str],
) -> dict:
    """Deactivate all features of given modules for a tenant."""
    count = (
        db.query(TenantFeature)
        .filter(
            TenantFeature.tenant_id == tenant_id,
            TenantFeature.module_key.in_(module_keys),
        )
        .update({"is_active": False})
    )
    db.commit()
    return {"deactivated_features": count}