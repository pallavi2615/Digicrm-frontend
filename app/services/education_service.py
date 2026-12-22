"""
Education AI Setup service — rule-based plan generator.
"""

from sqlalchemy.orm import Session
from sqlalchemy import desc
from decimal import Decimal
from typing import Optional, List
import re
import logging

from app.models.education import (
    EducationSetup, EduBranch, EduCourse, EduBatch,
)

logger = logging.getLogger(__name__)


TEMPLATE_MAP = {
    "coaching":       {"group": "coaching",  "name": "Coaching Institute CRM", "subtype": "coaching_neet"},
    "education":      {"group": "education", "name": "College / University CRM", "subtype": "college_ug"},
    "study_abroad":   {"group": "education", "name": "Study Abroad Consultant CRM", "subtype": "study_abroad"},
    "school":         {"group": "education", "name": "School Admissions CRM", "subtype": "school_k12"},
    "edtech":         {"group": "education", "name": "EdTech CRM", "subtype": "edtech_online"},
    "skill_training": {"group": "education", "name": "Skill Training CRM", "subtype": "skill_vocational"},
}


# ============================================================
# HELPERS
# ============================================================
def _split_programs(programs: str) -> List[str]:
    if not programs:
        return []
    parts = re.split(r"[,\n;]+", programs)
    return [p.strip() for p in parts if p.strip()]


def _guess_duration(name: str) -> int:
    n = name.lower()
    if "2-year" in n or "2 year" in n or "two year" in n:
        return 24
    if "1-year" in n or "1 year" in n:
        return 12
    if "dropper" in n:
        return 12
    if "foundation" in n or "class 11" in n:
        return 12
    if "bba" in n or "bca" in n or "b.com" in n:
        return 36
    if "mba" in n or "mca" in n or "m.com" in n:
        return 24
    if "b.tech" in n or "btech" in n or "b.e" in n:
        return 48
    if "diploma" in n:
        return 12
    return 6


def _guess_fee(name: str, fee_range: str) -> Decimal:
    base = Decimal("60000")
    nums = re.findall(r"\d[\d,]*", fee_range or "")
    if nums:
        try:
            clean = [Decimal(n.replace(",", "")) for n in nums]
            base = sum(clean) / len(clean)
        except Exception:
            pass
    n = name.lower()
    if "mba" in n or "m.tech" in n:
        return base * Decimal("1.5")
    if "foundation" in n or "class" in n:
        return base * Decimal("0.7")
    return base


# ============================================================
# GENERATE PLAN
# ============================================================
def generate_plan(payload) -> dict:
    tpl = TEMPLATE_MAP.get(payload.businessType, TEMPLATE_MAP["coaching"])
    programs = _split_programs(payload.programs)

    # Branches
    branches = []
    if payload.branches <= 1:
        branches.append({"name": f"{payload.name or 'Main'} Branch", "city": payload.city or None})
    else:
        for i in range(payload.branches):
            branches.append({
                "name": f"{payload.name or 'Branch'} #{i+1}",
                "city": payload.city or None,
            })

    # Courses
    courses = []
    for p in programs:
        courses.append({
            "name": p,
            "mode": payload.mode,
            "duration_months": _guess_duration(p),
            "fee": _guess_fee(p, payload.feeRange),
        })

    # Batches
    batches = []
    for c in courses[:5]:
        batches.append({
            "name": f"{c['name']} - Morning",
            "timing": "7:00 AM - 10:00 AM",
            "course": c["name"],
        })
        if payload.mode in ("Offline", "Hybrid"):
            batches.append({
                "name": f"{c['name']} - Evening",
                "timing": "5:00 PM - 8:00 PM",
                "course": c["name"],
            })

    # Extra fields
    if payload.businessType == "coaching":
        extra_fields = [
            {"key": "target_exam", "label": "Target exam", "type": "text"},
            {"key": "current_class", "label": "Current class", "type": "text"},
            {"key": "parent_phone", "label": "Parent phone", "type": "text"},
        ]
    elif payload.businessType == "study_abroad":
        extra_fields = [
            {"key": "target_country", "label": "Target country", "type": "text"},
            {"key": "ielts_score", "label": "IELTS / TOEFL score", "type": "text"},
            {"key": "intake", "label": "Preferred intake", "type": "text"},
        ]
    elif payload.businessType == "education":
        extra_fields = [
            {"key": "stream", "label": "Stream", "type": "text"},
            {"key": "entrance_score", "label": "Entrance score", "type": "text"},
        ]
    else:
        extra_fields = [{"key": "interested_in", "label": "Interested in", "type": "text"}]

    summary = (
        f"{tpl['name']} · {tpl['subtype']} · "
        f"{len(branches)} branch(es) · {len(courses)} program(s) · "
        f"{len(batches)} batch(es) · {payload.mode}"
    )

    return {
        "businessType": payload.businessType,
        "templateGroup": tpl["group"],
        "subtype": tpl["subtype"],
        "summary": summary,
        "branches": branches,
        "courses": courses,
        "batches": batches,
        "extraFields": extra_fields,
    }


# ============================================================
# CREATE SETUP (save plan to DB)
# ============================================================
def create_setup(db: Session, user, payload) -> dict:
    plan = generate_plan(payload)

    setup = EducationSetup(
        tenant_id=user.tenant_id,
        user_id=user.id,
        business_type=payload.businessType,
        institute_name=payload.name,
        city=payload.city,
        branches_count=payload.branches,
        programs=payload.programs,
        mode=payload.mode,
        fee_range=payload.feeRange,
        notes=payload.notes,
        template_group=plan["templateGroup"],
        plan=plan,
        summary=plan["summary"],
        subtype=plan["subtype"],
        status="draft",
    )
    db.add(setup)
    db.commit()
    db.refresh(setup)

    plan["setupId"] = setup.id
    logger.info("Education setup %s created for user %s", setup.id, user.id)
    return plan


# ============================================================
# APPLY PLAN
# ============================================================
def apply_plan(db: Session, user, payload) -> dict:
    setup = (
        db.query(EducationSetup)
        .filter(
            EducationSetup.id == payload.setupId,
            EducationSetup.tenant_id == user.tenant_id,
        )
        .first()
    )
    if not setup:
        raise ValueError("Setup not found")

    plan = setup.plan or {}
    tenant_id = user.tenant_id

    # Branches
    branches_out = []
    for b in plan.get("branches", []):
        branch = EduBranch(
            tenant_id=tenant_id,
            setup_id=setup.id,
            name=b["name"],
            city=b.get("city"),
        )
        db.add(branch)
        branches_out.append(branch)
    db.flush()

    # Courses
    courses_out = []
    for c in plan.get("courses", []):
        course = EduCourse(
            tenant_id=tenant_id,
            setup_id=setup.id,
            name=c["name"],
            mode=c.get("mode", "Offline"),
            duration_months=c.get("duration_months", 6),
            fee=Decimal(str(c.get("fee", 0))),
        )
        db.add(course)
        courses_out.append(course)
    db.flush()

    # Batches
    batches_out = []
    for i, b in enumerate(plan.get("batches", [])):
        course_match = next((c for c in courses_out if c.name == b.get("course")), None)
        branch_match = branches_out[i % len(branches_out)] if branches_out else None

        batch = EduBatch(
            tenant_id=tenant_id,
            setup_id=setup.id,
            course_id=course_match.id if course_match else None,
            branch_id=branch_match.id if branch_match else None,
            name=b["name"],
            timing=b.get("timing"),
        )
        db.add(batch)
        batches_out.append(batch)

    setup.status = "applied"
    db.commit()

    logger.info(
        "Applied education setup %s → %d branches, %d courses, %d batches",
        setup.id, len(branches_out), len(courses_out), len(batches_out),
    )

    return {
        "tenantId": tenant_id,
        "tenantName": setup.institute_name or "New Institute",
        "subtype": setup.subtype,
        "branches": len(branches_out),
        "courses": len(courses_out),
        "batches": len(batches_out),
        "success": True,
    }


# ============================================================
# LIST / GET / DELETE
# ============================================================
def list_setups(db: Session, user, limit: int = 50):
    return (
        db.query(EducationSetup)
        .filter(
            EducationSetup.tenant_id == user.tenant_id,
            EducationSetup.user_id == user.id,
        )
        .order_by(desc(EducationSetup.created_at))
        .limit(limit)
        .all()
    )


def get_setup(db: Session, user, setup_id: int) -> Optional[EducationSetup]:
    return (
        db.query(EducationSetup)
        .filter(
            EducationSetup.id == setup_id,
            EducationSetup.tenant_id == user.tenant_id,
        )
        .first()
    )


def delete_setup(db: Session, user, setup_id: int) -> bool:
    setup = get_setup(db, user, setup_id)
    if not setup:
        return False
    from app.services.recycle_bin import archive
    archive(db, user, setup)
    db.delete(setup)
    db.commit()
    return True