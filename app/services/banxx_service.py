from datetime import datetime, timezone
from fastapi import HTTPException
from sqlalchemy.orm import Session
from app.models.fintech import LoanApplication
from app.models.banxx import BanxxLeadMapping, BanxxLenderOffer
from app.services.banxx_client import BanxxClient
from app.services.banxx_crypto import protect_sensitive_value


def _offer_values(item: dict, mapping: BanxxLeadMapping, unmatched: bool = False):
    return dict(
        tenant_id=mapping.tenant_id, loan_id=mapping.loan_id, mapping_id=mapping.id,
        provider_lender_id=int(item["lenderId"]), lender_name=str(item.get("lenderName") or "Unknown lender"),
        lender_logo=item.get("lenderLogo"), offer_amount_up_to=item.get("offerAmountUpTo"),
        offer_tenure=item.get("offerTenure"), offer_interest_rate=item.get("offerInterestRate"),
        offer_processing_fees=item.get("offerProcessingFees"), kfs_url=item.get("kfs"),
        disbursed_date=item.get("disbursedDate"), disbursed_amount=item.get("disbursedAmount"),
        rejection_reason=item.get("rejectionReason"), status=item.get("status"),
        updated_at_provider=item.get("updatedAt"), offer_link=item.get("offerLink"),
        is_unmatched=unmatched, raw_payload=item,
    )

async def submit_personal_loan(db: Session, loan: LoanApplication, tenant_id: int, user_id: int, consent: dict):
    existing = db.query(BanxxLeadMapping).filter_by(tenant_id=tenant_id, loan_id=loan.id).first()
    if existing:
        raise HTTPException(409, "This DigiCRM loan already has a Banxx lead. Refresh its offers instead of submitting again.")
    phone = (loan.applicant_phone or "").strip()
    digits = "".join(ch for ch in phone if ch.isdigit())
    if len(digits) != 10:
        raise HTTPException(422, "Applicant phone must contain a valid 10-digit Indian mobile number")
    pan = (loan.applicant_pan or "").strip().upper()
    if len(pan) != 10:
        raise HTTPException(422, "A valid applicant PAN is required for Banxx Personal Loan submission")
    if not loan.applicant_dob:
        raise HTTPException(422, "Applicant date of birth is required")
    name_parts = (loan.applicant_name or "").strip().split(maxsplit=1)
    if not name_parts:
        raise HTTPException(422, "Applicant name is required")
    employment = consent["employment_status"]
    payload = {
        "mobileNumber": protect_sensitive_value(digits),
        "firstName": name_parts[0], "lastName": name_parts[1] if len(name_parts) > 1 else name_parts[0],
        "pan": protect_sensitive_value(pan), "dob": loan.applicant_dob.strftime("%Y-%m-%d"),
        "email": loan.applicant_email, "pincode": consent["pincode"],
        "monthlyIncome": int(loan.monthly_income or 0),
        "consumerConsentDate": consent["consent_date"].strftime("%Y-%m-%d %H:%M:%S"),
        "consumerConsentIp": str(consent["consent_ip"]), "employmentStatus": employment,
        "waitForAllOffers": consent.get("wait_for_all_offers", 0),
    }
    if not payload["email"] or payload["monthlyIncome"] <= 0:
        raise HTTPException(422, "Applicant email and monthly income are required")
    optional_map = {
        "credit_score_class":"creditScoreClass", "gl_intent":"glIntent", "employer_name":"employerName",
        "office_pincode":"officePincode", "business_registration_type":"businessRegistrationType",
        "residence_type":"residenceType", "business_entity_type":"businessEntityType",
        "business_current_turnover":"businessCurrentTurnover", "business_years":"businessYears",
        "business_account":"businessAccount", "utm_id":"utm_id", "utm_campaign":"utm_campaign",
        "utm_source":"utm_source", "utm_medium":"utm_medium", "utm_content":"utm_content",
        "utm_term":"utm_term", "pid":"pid", "sub_id1":"sub_id1", "sub_id2":"sub_id2", "sub_id3":"sub_id3",
    }
    for source, target in optional_map.items():
        if consent.get(source) is not None:
            payload[target] = consent[source]
    # Enforce conditional required fields specified by Banxx v2.22.
    if employment == 1 and (not payload.get("employerName") or not payload.get("officePincode")):
        raise HTTPException(422, "Salaried applicants require employer_name and office_pincode")
    if employment == 2:
        if "businessRegistrationType" not in payload:
            raise HTTPException(422, "Self-employed applicants require business_registration_type")
        if payload["businessRegistrationType"] != 8:
            needed = ["residenceType", "businessEntityType", "businessCurrentTurnover", "businessYears", "businessAccount"]
            if any(payload.get(k) is None for k in needed):
                raise HTTPException(422, "Self-employed applicants with business proof require residence, entity, turnover, years and business account fields")

    client = BanxxClient()
    response = await client.create_personal_loan_lead(payload)
    provider_lead_id = response.get("leadId")
    if not provider_lead_id:
        raise HTTPException(502, "Banxx response did not include leadId")
    mapping = BanxxLeadMapping(tenant_id=tenant_id, loan_id=loan.id, provider_lead_id=provider_lead_id,
                               product_type="personal_loan", status="submitted", provider_metadata={"message": response.get("message")})
    db.add(mapping); db.commit(); db.refresh(mapping)
    # waitForAllOffers=2 means caller should explicitly refresh after the partner's preparation delay.
    if consent.get("wait_for_all_offers", 0) == 1:
        await sync_personal_loan_offers(db, mapping, client)
    return mapping

async def sync_personal_loan_offers(db: Session, mapping: BanxxLeadMapping, client=None):
    client = client or BanxxClient()
    response = await client.get_personal_loan_offers(mapping.provider_lead_id)
    if str(response.get("success", "true")).lower() == "false":
        raise HTTPException(422, response.get("message", "Banxx could not return offers"))
    offers = response.get("offers") or []
    unmatched = response.get("unmatchedOffers") or []
    for item in offers:
        if "lenderId" not in item:
            continue
        values = _offer_values(item, mapping, False)
        row = db.query(BanxxLenderOffer).filter_by(mapping_id=mapping.id, provider_lender_id=values["provider_lender_id"]).first()
        if row:
            for key, value in values.items():
                if key not in {"tenant_id", "loan_id", "mapping_id", "provider_lender_id"}:
                    setattr(row, key, value)
            row.fetched_at = datetime.now(timezone.utc)
        else:
            db.add(BanxxLenderOffer(**values))
    for item in unmatched:
        if "lenderId" not in item:
            continue
        values = _offer_values(item, mapping, True)
        row = db.query(BanxxLenderOffer).filter_by(mapping_id=mapping.id, provider_lender_id=values["provider_lender_id"]).first()
        if row:
            for key, value in values.items():
                if key not in {"tenant_id", "loan_id", "mapping_id", "provider_lender_id"}:
                    setattr(row, key, value)
            row.fetched_at = datetime.now(timezone.utc)
        else:
            db.add(BanxxLenderOffer(**values))
    mapping.last_offers_sync_at = datetime.now(timezone.utc)
    mapping.last_error = None
    db.commit()
    return db.query(BanxxLenderOffer).filter_by(mapping_id=mapping.id).order_by(BanxxLenderOffer.is_unmatched, BanxxLenderOffer.lender_name).all()

async def sync_personal_loan_summary(db: Session, mapping: BanxxLeadMapping, client=None):
    client = client or BanxxClient()
    data = await client.get_personal_loan_summary(mapping.provider_lead_id)
    summary = data.get("summary") or {}
    mapping.offers_total = summary.get("offersTotal")
    mapping.min_mpr = summary.get("minMPR")
    mapping.max_mpr = summary.get("maxMPR")
    mapping.redirection_url = data.get("redirectionUrl")
    mapping.last_summary_sync_at = datetime.now(timezone.utc)
    db.commit(); db.refresh(mapping)
    return mapping
