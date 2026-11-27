"""Fail-closed adapter for Banxx optional AES-256-CBC fields.

Partner API v2.22 says mobileNumber and PAN may be AES-256-CBC encrypted,
 but does not define IV generation/placement, padding, key encoding or output encoding.
Do not guess these values: obtain the exact wire format from Banxx and implement it here.
"""
from fastapi import HTTPException
import os

def protect_sensitive_value(value: str) -> str:
    # With no encryption key the API accepts the documented plain-string format.
    if not os.getenv("BANXX_ENCRYPTION_KEY", "").strip():
        return value
    # Never silently send plaintext when an encryption key was configured.
    if os.getenv("BANXX_ENCRYPTION_FORMAT_CONFIRMED", "false").lower() != "true":
        raise HTTPException(503, "Banxx encryption key is configured, but the exact AES-256-CBC wire format has not been confirmed. Set BANXX_ENCRYPTION_FORMAT_CONFIRMED=true only after implementing Banxx's confirmed format.")
    raise HTTPException(501, "Implement protect_sensitive_value() with Banxx-confirmed IV, padding and encoding details before enabling encryption")
