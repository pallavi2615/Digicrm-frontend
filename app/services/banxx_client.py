"""HTTP client for Banxx Partner API v2.22 (Personal Loans)."""
import os
from typing import Any, Dict
import httpx
from fastapi import HTTPException

UAT_BASE = "https://loannet.in:8000"
PROD_BASE = "https://l.creditlinks.in:8000"

class BanxxClient:
    def __init__(self):
        env = os.getenv("BANXX_ENV", "uat").lower()
        self.base_url = PROD_BASE if env == "prod" else UAT_BASE
        self.api_key = os.getenv("BANXX_PARTNER_API_KEY", "").strip()
        self.timeout = float(os.getenv("BANXX_TIMEOUT_SECONDS", "30"))
        if not self.api_key:
            raise HTTPException(503, "Banxx is not configured: BANXX_PARTNER_API_KEY is missing")

    async def _request(self, method: str, path: str, payload: Dict[str, Any] | None = None):
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.request(
                    method, f"{self.base_url}{path}",
                    headers={"apikey": self.api_key, "Content-Type": "application/json"},
                    json=payload,
                )
        except httpx.TimeoutException:
            raise HTTPException(504, "Banxx request timed out")
        except httpx.HTTPError:
            raise HTTPException(502, "Unable to connect to Banxx")
        try:
            data = response.json()
        except ValueError:
            raise HTTPException(502, f"Banxx returned a non-JSON response (HTTP {response.status_code})")
        if response.status_code == 429:
            raise HTTPException(429, data.get("message", "Banxx rate limit reached"), headers={"Retry-After": str(data.get("retry_after", 60))})
        if response.status_code >= 500:
            raise HTTPException(502, "Banxx service is temporarily unavailable")
        if response.status_code >= 400 or str(data.get("success", "true")).lower() == "false":
            raise HTTPException(422, data.get("message", "Banxx rejected the request"))
        return data

    async def dedupe_personal_loan(self, mobile_number: str):
        return await self._request("POST", "/api/partner/dedupe", {"mobileNumber": mobile_number})

    async def create_personal_loan_lead(self, payload: Dict[str, Any]):
        return await self._request("POST", "/api/v2/partner/create-lead", payload)

    async def get_personal_loan_offers(self, lead_id: str):
        return await self._request("GET", f"/api/partner/get-offers/{lead_id}")

    async def get_personal_loan_summary(self, lead_id: str):
        return await self._request("GET", f"/api/partner/get-summary/{lead_id}")

    async def update_personal_loan_lead(self, lead_id: str, payload: Dict[str, Any]):
        return await self._request("POST", f"/api/v2/partner/update-lead/{lead_id}", payload)
