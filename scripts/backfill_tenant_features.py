"""
Standalone backfill script — no need to create app/scripts folder.
Run from backend directory: python run_backfill.py
"""
from app.db.database import SessionLocal
from app.models.tenant import Tenant
from app.models.tenant_feature import TenantFeature
from app.core.module_templates import MODULE_TEMPLATES


def backfill():
    db = SessionLocal()
    try:
        # Collect ALL feature keys from all modules
        all_feature_keys = set()
        for module in MODULE_TEMPLATES.values():
            for f in module["features"]:
                all_feature_keys.add(f["key"])
        
        print(f"Total feature keys available: {len(all_feature_keys)}")
        
        tenants = db.query(Tenant).all()
        print(f"Found {len(tenants)} tenants")
        
        for t in tenants:
            existing = db.query(TenantFeature).filter(TenantFeature.tenant_id == t.id).count()
            if existing > 0:
                print(f"⏭ Tenant {t.id} ({t.name}) already has {existing} features — skipping")
                continue
            
            count = 0
            for fk in all_feature_keys:
                db.add(TenantFeature(
                    tenant_id=t.id,
                    feature_key=fk,
                    is_active=True,
                ))
                count += 1
            
            db.commit()
            print(f"✅ Tenant {t.id} ({t.name}): {count} features added")
        
        print("\n Backfill complete!")
    finally:
        db.close()


if __name__ == "__main__":
    backfill()