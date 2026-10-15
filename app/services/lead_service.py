# # app/services/lead_service.py
# from sqlalchemy.orm import Session
# from sqlalchemy import func
# from datetime import datetime
# from typing import Optional, List
# import logging

# from app.models.user import User
# from app.models.lead import Lead
# from app.core.constants import (
#     ADMIN_ROLE,
#     MANAGER_ROLE,
#     EXECUTIVE_ROLE,
#     SUPER_ADMIN_ROLE,
# )

# logger = logging.getLogger(__name__)

# # Sirf ye roles leads receive kar sakte hain
# ASSIGNABLE_ROLES = [MANAGER_ROLE, EXECUTIVE_ROLE]


# # ════════════════════════════════════════════════════════════
# # GET ASSIGNABLE USERS
# # ════════════════════════════════════════════════════════════
# def get_assignable_users(db: Session, tenant_id: int) -> List[User]:
#     """
#     Tenant ke saare active sales members (managers + executives).
#     SuperAdmin aur Admin exclude hain.
#     """
#     if not tenant_id:
#         return []

#     query = db.query(User).filter(
#         User.tenant_id == tenant_id,
#         User.role.in_(ASSIGNABLE_ROLES),
#     )

#     # Agar is_active field hai toh filter karo
#     if hasattr(User, "is_active"):
#         query = query.filter(User.is_active == True)

#     return query.all()


# # ════════════════════════════════════════════════════════════
# # AUTO-ASSIGN (Smart Round-Robin)
# # ════════════════════════════════════════════════════════════
# def auto_assign_lead(db: Session, lead: Lead) -> Optional[int]:
#     """
#     Smart round-robin: sabse kam open leads wale user ko assign karo.
    
#     Tie-breaker: jisne pehle lead receive ki, usko skip karo (fair distribution).
    
#     Returns: assigned user_id or None
#     """
#     if not lead.tenant_id:
#         logger.warning("auto_assign_lead: lead has no tenant_id")
#         return None

#     # 1. Assignable users
#     users = get_assignable_users(db, lead.tenant_id)
#     if not users:
#         logger.warning(f"auto_assign_lead: no assignable users for tenant {lead.tenant_id}")
#         return None

#     user_ids = [u.id for u in users]

#     # 2. Har user ka CURRENT OPEN leads count
#     #    Sirf active leads count karo (won/lost exclude)
#     counts = (
#         db.query(
#             Lead.assigned_to,
#             func.count(Lead.id).label("lead_count"),
#         )
#         .filter(
#             Lead.tenant_id == lead.tenant_id,
#             Lead.assigned_to.in_(user_ids),
#             Lead.status.in_(["new", "contacted", "qualified"]),
#         )
#         .group_by(Lead.assigned_to)
#         .all()
#     )
#     count_map = {row.assigned_to: row.lead_count for row in counts}

#     # 3. Har user ka last assigned time (tie-breaker)
#     last_assigned = (
#         db.query(
#             Lead.assigned_to,
#             func.max(Lead.created_at).label("last_time"),
#         )
#         .filter(
#             Lead.tenant_id == lead.tenant_id,
#             Lead.assigned_to.in_(user_ids),
#         )
#         .group_by(Lead.assigned_to)
#         .all()
#     )
#     last_time_map = {row.assigned_to: row.last_time for row in last_assigned}

#     # 4. Sort: pehle kam leads wale, phir purane assigned time wale
#     def sort_key(u: User):
#         lead_count = count_map.get(u.id, 0)
#         last_time = last_time_map.get(u.id) or datetime.min
#         return (lead_count, last_time)

#     sorted_users = sorted(users, key=sort_key)
#     chosen = sorted_users[0]

#     # 5. Assign
#     lead.assigned_to = chosen.id
#     logger.info(
#         f"Auto-assigned lead #{lead.id} to user #{chosen.id} "
#         f"(user has {count_map.get(chosen.id, 0)} open leads)"
#     )

#     return chosen.id


# # ════════════════════════════════════════════════════════════
# # BULK AUTO-ASSIGN (for import/webhook batch)
# # ════════════════════════════════════════════════════════════
# def bulk_auto_assign_leads(db: Session, leads: List[Lead]) -> int:
#     """
#     Multiple leads ko efficiently assign karo.
#     Ek hi baar count nikaalo, phir fair distribute karo.
    
#     Returns: number of leads assigned
#     """
#     if not leads:
#         return 0

#     tenant_id = leads[0].tenant_id
#     if not tenant_id:
#         return 0

#     users = get_assignable_users(db, tenant_id)
#     if not users:
#         return 0

#     user_ids = [u.id for u in users]

#     # Current counts (ek hi baar)
#     counts = (
#         db.query(
#             Lead.assigned_to,
#             func.count(Lead.id).label("lead_count"),
#         )
#         .filter(
#             Lead.tenant_id == tenant_id,
#             Lead.assigned_to.in_(user_ids),
#             Lead.status.in_(["new", "contacted", "qualified"]),
#         )
#         .group_by(Lead.assigned_to)
#         .all()
#     )
#     count_map = {row.assigned_to: row.lead_count for row in counts}
#     # Initialize all users with 0 if not in map
#     for u in users:
#         count_map.setdefault(u.id, 0)

#     # Last assigned time
#     last_assigned = (
#         db.query(
#             Lead.assigned_to,
#             func.max(Lead.created_at).label("last_time"),
#         )
#         .filter(
#             Lead.tenant_id == tenant_id,
#             Lead.assigned_to.in_(user_ids),
#         )
#         .group_by(Lead.assigned_to)
#         .all()
#     )
#     last_time_map = {row.assigned_to: row.last_time for row in last_assigned}

#     assigned_count = 0
#     for lead in leads:
#         if lead.assigned_to:  # already assigned
#             continue

#         # Sort current state
#         def sort_key(u: User):
#             count = count_map.get(u.id, 0)
#             last_time = last_time_map.get(u.id) or datetime.min
#             return (count, last_time)

#         sorted_users = sorted(users, key=sort_key)
#         chosen = sorted_users[0]

#         lead.assigned_to = chosen.id
#         count_map[chosen.id] = count_map.get(chosen.id, 0) + 1
#         assigned_count += 1

#     logger.info(f"Bulk assigned {assigned_count} leads for tenant {tenant_id}")
#     return assigned_count




# app/services/lead_service.py

from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime
from typing import Optional, List
import logging

from app.models.user import User
from app.models.lead import Lead
from app.models.automation import AutomationRuleSetting   # ⭐ import
from app.core.constants import (
    ADMIN_ROLE, MANAGER_ROLE, EXECUTIVE_ROLE, SUPER_ADMIN_ROLE,
)

logger = logging.getLogger(__name__)

ASSIGNABLE_ROLES = [MANAGER_ROLE, EXECUTIVE_ROLE]


# ════════════════════════════════════════════════════════════
# CHECK: Is auto-assign rule enabled for this tenant?
# ════════════════════════════════════════════════════════════
def is_auto_assign_enabled(db: Session, tenant_id: int) -> bool:
    """Check if the auto_assign_leads rule is active."""
    if not tenant_id:
        return False

    rule = db.query(AutomationRuleSetting).filter(
        AutomationRuleSetting.tenant_id == tenant_id,
        AutomationRuleSetting.rule_key == "auto_assign_leads",
    ).first()

    return bool(rule and rule.is_active)


# ════════════════════════════════════════════════════════════
# GET ASSIGNABLE USERS
# ════════════════════════════════════════════════════════════
def get_assignable_users(db: Session, tenant_id: int) -> List[User]:
    if not tenant_id:
        return []

    query = db.query(User).filter(
        User.tenant_id == tenant_id,
        User.role.in_(ASSIGNABLE_ROLES),
    )
    if hasattr(User, "is_active"):
        query = query.filter(User.is_active == True)

    return query.all()


# ════════════════════════════════════════════════════════════
# AUTO-ASSIGN (only runs if rule enabled)
# ════════════════════════════════════════════════════════════
def auto_assign_lead(db: Session, lead: Lead) -> Optional[int]:
    """
    Smart round-robin — SIRF agar tenant ne 'auto_assign_leads' rule ON kiya ho.
    """
    if not lead.tenant_id:
        return None

    # ⭐ CHECK RULE
    if not is_auto_assign_enabled(db, lead.tenant_id):
        logger.debug(f"Auto-assign rule OFF for tenant {lead.tenant_id}")
        return None

    users = get_assignable_users(db, lead.tenant_id)
    if not users:
        logger.warning(f"No assignable users for tenant {lead.tenant_id}")
        return None

    user_ids = [u.id for u in users]

    # Current open leads count per user
    counts = (
        db.query(Lead.assigned_to, func.count(Lead.id).label("lead_count"))
        .filter(
            Lead.tenant_id == lead.tenant_id,
            Lead.assigned_to.in_(user_ids),
            Lead.status.in_(["new", "contacted", "qualified"]),
        )
        .group_by(Lead.assigned_to)
        .all()
    )
    count_map = {row.assigned_to: row.lead_count for row in counts}

    # Last assigned time (tie-breaker)
    last_assigned = (
        db.query(Lead.assigned_to, func.max(Lead.created_at).label("last_time"))
        .filter(
            Lead.tenant_id == lead.tenant_id,
            Lead.assigned_to.in_(user_ids),
        )
        .group_by(Lead.assigned_to)
        .all()
    )
    last_time_map = {row.assigned_to: row.last_time for row in last_assigned}

    def sort_key(u: User):
        return (
            count_map.get(u.id, 0),
            last_time_map.get(u.id) or datetime.min,
        )

    chosen = sorted(users, key=sort_key)[0]
    lead.assigned_to = chosen.id

    logger.info(f"Auto-assigned lead #{lead.id} → user #{chosen.id}")
    return chosen.id


# ════════════════════════════════════════════════════════════
# BULK AUTO-ASSIGN (for CSV import)
# ════════════════════════════════════════════════════════════
def bulk_auto_assign_leads(db: Session, leads: List[Lead]) -> int:
    if not leads:
        return 0

    tenant_id = leads[0].tenant_id
    if not tenant_id:
        return 0

    # ⭐ CHECK RULE
    if not is_auto_assign_enabled(db, tenant_id):
        logger.debug(f"Bulk auto-assign rule OFF for tenant {tenant_id}")
        return 0

    users = get_assignable_users(db, tenant_id)
    if not users:
        return 0

    user_ids = [u.id for u in users]

    counts = (
        db.query(Lead.assigned_to, func.count(Lead.id).label("lead_count"))
        .filter(
            Lead.tenant_id == tenant_id,
            Lead.assigned_to.in_(user_ids),
            Lead.status.in_(["new", "contacted", "qualified"]),
        )
        .group_by(Lead.assigned_to)
        .all()
    )
    count_map = {row.assigned_to: row.lead_count for row in counts}
    for u in users:
        count_map.setdefault(u.id, 0)

    last_assigned = (
        db.query(Lead.assigned_to, func.max(Lead.created_at).label("last_time"))
        .filter(
            Lead.tenant_id == tenant_id,
            Lead.assigned_to.in_(user_ids),
        )
        .group_by(Lead.assigned_to)
        .all()
    )
    last_time_map = {row.assigned_to: row.last_time for row in last_assigned}

    assigned = 0
    for lead in leads:
        if lead.assigned_to:
            continue

        def sort_key(u: User):
            return (
                count_map.get(u.id, 0),
                last_time_map.get(u.id) or datetime.min,
            )

        chosen = sorted(users, key=sort_key)[0]
        lead.assigned_to = chosen.id
        count_map[chosen.id] = count_map.get(chosen.id, 0) + 1
        assigned += 1

    logger.info(f"Bulk assigned {assigned} leads for tenant {tenant_id}")
    return assigned