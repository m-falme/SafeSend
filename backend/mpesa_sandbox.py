"""Daraja SANDBOX client. The base URL is hardcoded on purpose.

System Design §8.2: never read the host from an env var. That would let
someone point this at production M-Pesa by changing .env alone.
"""
import base64
import os
import time
from datetime import datetime
from zoneinfo import ZoneInfo

import requests
from dotenv import load_dotenv

load_dotenv()

SANDBOX_BASE_URL = "https://sandbox.safaricom.co.ke"
NAIROBI = ZoneInfo("Africa/Nairobi")

# Official Safaricom sandbox simulator number. It never bills a real phone.
SANDBOX_TEST_MSISDN = "254708374149"

_token = None
_token_expires_at = 0.0


def _require_env(name: str) -> str:
    value = (os.getenv(name) or "").strip()
    if not value:
        raise RuntimeError(f"{name} is missing from the environment")
    return value


def normalize_msisdn(phone: str) -> str:
    digits = "".join(ch for ch in phone if ch.isdigit())
    if digits.startswith("254") and len(digits) == 12:
        return digits
    if digits.startswith("0") and len(digits) == 10:
        return "254" + digits[1:]
    raise ValueError("Phone must look like 07XXXXXXXX or 2547XXXXXXXX")


def get_access_token() -> str:
    """OAuth token from the sandbox, cached until just before it expires."""
    global _token, _token_expires_at
    now = time.time()
    if _token and now < _token_expires_at:
        return _token

    key = _require_env("MPESA_CONSUMER_KEY")
    secret = _require_env("MPESA_CONSUMER_SECRET")
    response = requests.get(
        f"{SANDBOX_BASE_URL}/oauth/v1/generate",
        params={"grant_type": "client_credentials"},
        auth=(key, secret),
        timeout=20,
    )
    response.raise_for_status()
    payload = response.json()
    token = payload.get("access_token")
    if not token:
        raise RuntimeError("Daraja sandbox did not return an access token")

    _token = token
    _token_expires_at = now + max(int(payload.get("expires_in", 3599)) - 60, 30)
    return _token


def initiate_stk_push(phone: str, amount: int, account_reference: str = "SafeSend") -> dict:
    """Start a sandbox STK push. Returns the Daraja JSON (includes CheckoutRequestID)."""
    if amount < 1:
        raise ValueError("Amount must be at least 1")

    shortcode = _require_env("MPESA_SHORTCODE")
    passkey = _require_env("MPESA_PASSKEY")
    callback = (os.getenv("MPESA_CALLBACK_URL") or "").strip() or (
        "https://example.com/verification/mpesa-callback"
    )

    timestamp = datetime.now(NAIROBI).strftime("%Y%m%d%H%M%S")
    password = base64.b64encode(f"{shortcode}{passkey}{timestamp}".encode()).decode()
    msisdn = normalize_msisdn(phone)

    response = requests.post(
        f"{SANDBOX_BASE_URL}/mpesa/stkpush/v1/processrequest",
        headers={
            "Authorization": f"Bearer {get_access_token()}",
            "Content-Type": "application/json",
        },
        json={
            "BusinessShortCode": shortcode,
            "Password": password,
            "Timestamp": timestamp,
            "TransactionType": "CustomerPayBillOnline",
            "Amount": int(amount),
            "PartyA": msisdn,
            "PartyB": shortcode,
            "PhoneNumber": msisdn,
            "CallBackURL": callback,
            "AccountReference": account_reference[:12],
            "TransactionDesc": "Sandbox verification",
        },
        timeout=20,
    )
    response.raise_for_status()
    return response.json()


if __name__ == "__main__":
    # Manual 6.3 check. Prints ids only — never tokens or keys.
    result = initiate_stk_push(SANDBOX_TEST_MSISDN, 1)
    print("ResponseCode:", result.get("ResponseCode"))
    print("CustomerMessage:", result.get("CustomerMessage"))
    print("CheckoutRequestID:", result.get("CheckoutRequestID") or "(missing)")
    if result.get("errorMessage"):
        print("errorMessage:", result.get("errorMessage"))
