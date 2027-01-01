import json
import os
import io
import hmac
import hashlib
from datetime import datetime, timezone

from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from google import genai
from google.genai import types
from google.genai import errors as genai_errors
from sqlalchemy.orm import Session, joinedload, selectinload
from sqlalchemy import or_
from PIL import Image
import pytesseract

from database import get_db
from models import Seller, Report, User, Investigation, VerificationRequest
from auth import hash_password, verify_password, create_access_token, get_current_user
from mpesa_sandbox import initiate_stk_push, normalize_msisdn

load_dotenv()

import cloudinary
import cloudinary.uploader

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    secure=True,
)

app = FastAPI()

# Browsers enforce CORS: a page may only read this API if the response names
# that page's origin. "*" let any website call SafeSend from a visitor's
# browser. Restrict origins to the live site, local Vite, and this project's
# Vercel previews. Override with ALLOWED_ORIGINS / ALLOWED_ORIGIN_REGEX.
_DEFAULT_ALLOWED_ORIGINS = (
    "https://safe-send-one.vercel.app,"
    "http://localhost:5173,"
    "http://127.0.0.1:5173"
)
# Preview and git URLs look like:
#   https://safe-send-<hash>-<team>.vercel.app
#   https://safe-send-git-<branch>-<team>.vercel.app
_DEFAULT_ALLOWED_ORIGIN_REGEX = (
    r"^https://safe-send(-[a-z0-9-]+)?-mburumark096-1422s-projects\.vercel\.app$"
)


def _parse_allowed_origins(raw: str | None) -> list[str]:
    source = _DEFAULT_ALLOWED_ORIGINS if raw is None else raw
    return [origin.strip() for origin in source.split(",") if origin.strip()]


def _parse_allowed_origin_regex(raw: str | None) -> str | None:
    if raw is None:
        return _DEFAULT_ALLOWED_ORIGIN_REGEX
    value = raw.strip()
    return value or None


app.add_middleware(
    CORSMiddleware,
    allow_origins=_parse_allowed_origins(os.getenv("ALLOWED_ORIGINS")),
    allow_origin_regex=_parse_allowed_origin_regex(os.getenv("ALLOWED_ORIGIN_REGEX")),
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-Approve-Key"],
)

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))


MAX_PROMPT_REPORTS = 80
RECENT_REPORTS = 40
HIGH_RISK_REPORTS = 20


def _clean(value: str) -> str:
    return (value or "").strip()


def compute_seller_trust_score(risk_counts: dict):
    """Profile score from the mix of reports. Never 100 — no reports is not a clean bill."""
    high = risk_counts.get("high", 0)
    medium = risk_counts.get("medium", 0)
    clean = risk_counts.get("clean", 0)
    unverified = risk_counts.get("unverified", 0)
    total = high + medium + clean + unverified
    if total == 0:
        return None

    # Average caution (0–100), then invert. Bands roughly:
    # high-only ~15, medium-only ~50, unverified-only ~45, clean-only ~82.
    caution = (
        high * 85
        + medium * 50
        + unverified * 55
        + clean * 18
    ) / total
    return min(88, max(8, round(100 - caution)))


def _shape_report(report, seller):
    if not seller:
        seller = report.seller
    if not seller:
        return None
    return {
        "id": report.id,
        "till_number": seller.till_number,
        "phone_number": seller.phone_number,
        "instagram_handle": seller.instagram_handle,
        "business_name": seller.business_name,
        "pickup_location": seller.pickup_location,
        "chat_excerpt": report.chat_excerpt,
        "report_description": report.description,
        "risk_level": report.risk_level,
    }


def load_reports_for_investigation(db: Session, evidence: "EvidenceInput"):
    """Load a bounded, relevant subset of reports for Gemma.

    Exact identifier matches come first (till, phone, handle). Fuzzy name and
    location matches are included next. A slice of recent and high-risk reports
    fills the rest so Gemma still sees patterns when the buyer typed little.

    Spec update: System Design §4 previously sent the entire table. That does
    not hold as the dataset grows, so /analyze now retrieves then reasons.
    """
    seen = set()
    records = []

    def add_reports(reports):
        for report in reports:
            if report.id in seen:
                continue
            row = _shape_report(report, report.seller)
            if not row:
                continue
            seen.add(report.id)
            records.append(row)
            if len(records) >= MAX_PROMPT_REPORTS:
                return True
        return False

    till = _clean(evidence.till_number)
    phone = _clean(evidence.phone_number).replace(" ", "")
    handle = _clean(evidence.instagram_handle).lstrip("@")
    business = _clean(evidence.business_name)
    location = _clean(evidence.pickup_location)

    seller_filters = []
    if till:
        seller_filters.append(Seller.till_number == till)
    if phone:
        seller_filters.append(Seller.phone_number == phone)
        seller_filters.append(Seller.phone_number == _clean(evidence.phone_number))
    if handle:
        seller_filters.append(Seller.instagram_handle == handle)
        seller_filters.append(Seller.instagram_handle == f"@{handle}")

    if seller_filters:
        sellers = db.query(Seller).filter(or_(*seller_filters)).all()
        if sellers:
            ids = [s.id for s in sellers]
            matched = (
                db.query(Report)
                .options(joinedload(Report.seller))
                .filter(Report.seller_id.in_(ids))
                .order_by(Report.created_at.desc())
                .all()
            )
            if add_reports(matched):
                return records

    fuzzy = []
    if business:
        fuzzy.append(Seller.business_name.ilike(f"%{business}%"))
    if location:
        fuzzy.append(Seller.pickup_location.ilike(f"%{location}%"))
    if fuzzy:
        fuzzy_sellers = db.query(Seller).filter(or_(*fuzzy)).limit(25).all()
        if fuzzy_sellers:
            ids = [s.id for s in fuzzy_sellers]
            matched = (
                db.query(Report)
                .options(joinedload(Report.seller))
                .filter(Report.seller_id.in_(ids))
                .order_by(Report.created_at.desc())
                .all()
            )
            if add_reports(matched):
                return records

    high = (
        db.query(Report)
        .options(joinedload(Report.seller))
        .filter(Report.risk_level.ilike("high%"))
        .order_by(Report.created_at.desc())
        .limit(HIGH_RISK_REPORTS)
        .all()
    )
    if add_reports(high):
        return records

    recent = (
        db.query(Report)
        .options(joinedload(Report.seller))
        .order_by(Report.created_at.desc())
        .limit(RECENT_REPORTS)
        .all()
    )
    add_reports(recent)
    return records


def load_all_reports(db: Session):
    """Full dump — kept for Insights-style uses, not for /analyze."""
    sellers = db.query(Seller).all()
    records = []
    for seller in sellers:
        for report in seller.reports:
            row = _shape_report(report, seller)
            if row:
                records.append(row)
    return records


class EvidenceInput(BaseModel):
    phone_number: str = ""
    till_number: str = ""
    instagram_handle: str = ""
    business_name: str = ""
    pickup_location: str = ""
    description: str = ""
    chat_text: str = ""


class RegisterInput(BaseModel):
    email: str
    password: str


class LoginInput(BaseModel):
    email: str
    password: str


class ReportInput(BaseModel):
    till_number: str = ""
    phone_number: str = ""
    instagram_handle: str = ""
    business_name: str = ""
    pickup_location: str = ""
    what_happened: str = ""
    screenshot_url: str = ""


class VerificationRequestInput(BaseModel):
    seller_id: int
    contact_phone: str
    full_name: str
    id_number: str
    id_document_url: str = ""
    id_document_public_id: str = ""


class VerificationStkInput(BaseModel):
    verification_request_id: int


class VerificationApproveInput(BaseModel):
    verification_request_id: int
    review_note: str = ""


SANDBOX_VERIFICATION_AMOUNT = 200


def _require_approve_key(x_approve_key: str | None = Header(default=None)):
    """Manual approval is not a public action. The key lives only in .env."""
    expected = (os.getenv("VERIFICATION_APPROVE_KEY") or "").strip()
    if not expected:
        raise HTTPException(
            status_code=503,
            detail="VERIFICATION_APPROVE_KEY is not set. Approval is disabled until it is.",
        )
    if not x_approve_key or not hmac.compare_digest(x_approve_key, expected):
        raise HTTPException(status_code=403, detail="Not allowed to approve verification")
    return True


def _require_login(current_user: User | None) -> User:
    if current_user is None:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return current_user


def _digits_only(value: str) -> str:
    return "".join(ch for ch in (value or "") if ch.isdigit())


def _id_hash(id_number: str) -> str:
    return hashlib.sha256(_digits_only(id_number).encode()).hexdigest()


def _seller_public_identity(seller: Seller) -> dict:
    return {
        "is_verified": bool(seller.is_verified),
        "verified_at": seller.verified_at.isoformat() if seller.verified_at else None,
        "listed_name": seller.listed_name if seller.is_verified else None,
    }


def _dominant_from_reports(reports) -> tuple[dict, str]:
    risk_counts = {"high": 0, "medium": 0, "clean": 0, "unverified": 0}
    for r in reports:
        level = (r.risk_level or "unverified").lower()
        if level in risk_counts:
            risk_counts[level] += 1
    dominant = "unverified" if not reports else max(risk_counts, key=risk_counts.get)
    if not any(risk_counts.values()):
        dominant = "unverified"
    return risk_counts, dominant


def _drop_id_document(row: VerificationRequest):
    public_id = row.id_document_public_id
    if public_id:
        try:
            cloudinary.uploader.destroy(public_id)
        except Exception as e:
            print(f"Cloudinary destroy failed: {e}")
    row.id_document_url = None
    row.id_document_public_id = None
    row.id_number = None


def _verification_payload(row: VerificationRequest) -> dict:
    return {
        "id": row.id,
        "seller_id": row.seller_id,
        "contact_phone": row.contact_phone,
        "full_name": row.full_name,
        "id_last4": row.id_last4,
        "status": row.status,
        "amount": row.amount,
        "mpesa_checkout_request_id": row.mpesa_checkout_request_id,
        "mpesa_receipt": row.mpesa_receipt,
        "created_at": row.created_at.isoformat() if row.created_at else None,
        "resolved_at": row.resolved_at.isoformat() if row.resolved_at else None,
    }


def _callback_item(items: list, name: str):
    for item in items:
        if item.get("Name") == name:
            return item.get("Value")
    return None


SYSTEM_INSTRUCTION = """You are Gemma, acting as a fraud investigator for SafeSend, a Kenyan platform that helps people decide whether to trust an online seller before sending money.

You will be given:
1. Evidence submitted by a user about a seller/transaction they are considering.
2. A relevant subset of historical community reports (identifier matches first, plus recent and high-risk reports). This is not always every report in the database.

Your job:
- Compare the submitted evidence against the historical reports provided.
- Identify any matching or related patterns (same till number, same phone number, same handle, same pickup location, similar wording/tactics).
- Do not treat a missing identifier in this subset as proof the seller is clean if the user provided little evidence — say what you found, and what you could not check.
- Produce a Trust Score from 0 to 88 that matches risk_level. Never use 89–100 — we do not have enough certainty to call anyone fully trustworthy.
  High Risk: 0–35. Medium Risk: 36–64. Low Risk: 65–88.
  Thin or only-unverified evidence: stay in 40–55 and prefer Medium Risk.
- Explain your reasoning clearly, citing which report IDs support your conclusion.
- Give 2-3 short practical recommendations.
- Frame findings as decision support. Never state as fact that someone is a criminal.

Respond ONLY in valid JSON, with no markdown formatting, no code fences, and no extra text. Use exactly this structure:

{
  "trust_score": <integer 0-100>,
  "risk_level": "<Low Risk | Medium Risk | High Risk>",
  "evidence_found": [
    {"finding": "<short finding>", "matched_report_ids": [<int>, ...]}
  ],
  "reasoning": "<2-4 sentence explanation in plain language>",
  "recommendations": ["<short actionable tip>", "..."]
}
"""


@app.get("/")
def root():
    return {"status": "SafeSend backend running"}


@app.post("/register")
def register(data: RegisterInput, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = User(
        email=data.email,
        hashed_password=hash_password(data.password),
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token({"sub": str(new_user.id)})

    return {"access_token": token, "token_type": "bearer", "email": new_user.email}


@app.post("/login")
def login(data: LoginInput, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()

    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect email or password")

    token = create_access_token({"sub": str(user.id)})

    return {"access_token": token, "token_type": "bearer", "email": user.email}


@app.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    if current_user is None:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return {"id": current_user.id, "email": current_user.email}


@app.post("/analyze")
def analyze_evidence(
    evidence: EvidenceInput,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    user_evidence_text = f"""
Submitted Evidence:
- Phone number: {evidence.phone_number or "not provided"}
- Till number: {evidence.till_number or "not provided"}
- Instagram handle: {evidence.instagram_handle or "not provided"}
- Business name: {evidence.business_name or "not provided"}
- Pickup location: {evidence.pickup_location or "not provided"}
- Description: {evidence.description or "not provided"}
- Chat excerpt: {evidence.chat_text or "not provided"}
"""

    reports_for_prompt = load_reports_for_investigation(db, evidence)
    historical_data_text = json.dumps(reports_for_prompt, indent=2)

    full_prompt = f"""{user_evidence_text}

Relevant community reports ({len(reports_for_prompt)} records — identifier matches first, then recent and high-risk):
{historical_data_text}

Analyze the submitted evidence against these reports and respond in the required JSON format."""

    try:
        response = client.models.generate_content(
            model="gemma-4-31b-it",
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
            ),
            contents=full_prompt,
        )
    except genai_errors.APIError as e:
        # Upstream failure at Google, not a bug in this request. Surface it as
        # a 503 so the client can tell "try again" apart from "you sent
        # something invalid", instead of an unhandled 500.
        print(f"Gemini API error ({getattr(e, 'code', 'unknown')}): {e}")
        raise HTTPException(
            status_code=503,
            detail="The investigation service is busy right now. Please try again in a moment.",
        )

    if not response.text:
        raise HTTPException(
            status_code=503,
            detail="The investigation service returned an empty response. Please try again.",
        )

    raw_text = response.text.strip()

    if raw_text.startswith("```"):
        raw_text = raw_text.strip("`")
        if raw_text.startswith("json"):
            raw_text = raw_text[4:]
        raw_text = raw_text.strip()

    try:
        result = json.loads(raw_text)
    except json.JSONDecodeError:
        result = {
            "trust_score": None,
            "risk_level": "Unknown",
            "evidence_found": [],
            "reasoning": "Gemma returned an unparseable response. Raw output included for debugging.",
            "recommendations": [],
            "raw_output": raw_text,
        }

    new_investigation = Investigation(
        user_id=current_user.id if current_user else None,
        submitted_evidence=evidence.dict(),
        trust_score=result.get("trust_score"),
        risk_level=result.get("risk_level"),
        reasoning=result.get("reasoning"),
        recommendations=result.get("recommendations"),
        matched_report_ids=[
            rid
            for ev in result.get("evidence_found", [])
            for rid in ev.get("matched_report_ids", [])
        ],
    )
    db.add(new_investigation)
    db.commit()

    return result

@app.get("/trending")
def get_trending(db: Session = Depends(get_db)):
    reports = (
        db.query(Report)
        .options(joinedload(Report.seller))
        .order_by(Report.created_at.desc())
        .limit(50)
        .all()
    )

    seller_counts = {}
    seller_info = {}

    for r in reports:
        if not r.seller:
            continue
        sid = r.seller.id
        seller_counts[sid] = seller_counts.get(sid, 0) + 1
        seller_info[sid] = r.seller

    ranked = sorted(seller_counts.items(), key=lambda x: x[1], reverse=True)[:10]

    return [
        {
            "id": sid,
            "business_name": seller_info[sid].business_name,
            "till_number": seller_info[sid].till_number,
            "report_count": count,
            "is_verified": bool(seller_info[sid].is_verified),
            "listed_name": seller_info[sid].listed_name if seller_info[sid].is_verified else None,
        }
        for sid, count in ranked
    ]    


@app.get("/my-investigations")
def get_my_investigations(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    if current_user is None:
        raise HTTPException(status_code=401, detail="Not authenticated")

    investigations = (
        db.query(Investigation)
        .filter(Investigation.user_id == current_user.id)
        .order_by(Investigation.created_at.desc())
        .all()
    )

    return [
        {
            "id": inv.id,
            "trust_score": inv.trust_score,
            "risk_level": inv.risk_level,
            "reasoning": inv.reasoning,
            "recommendations": inv.recommendations,
            "submitted_evidence": inv.submitted_evidence,
            "created_at": inv.created_at.isoformat() if inv.created_at else None,
        }
        for inv in investigations
    ]


@app.get("/stats")
def community_stats(db: Session = Depends(get_db)):
    total_reports = db.query(Report).count()
    total_sellers = db.query(Seller).count()
    return {
        "total_reports": total_reports,
        "unique_contributors": total_sellers,
        "confidence": "High" if total_reports > 10 else "Medium",
    }


@app.get("/cases")
def get_cases(db: Session = Depends(get_db)):
    reports = db.query(Report).options(joinedload(Report.seller)).all()
    result = []
    for report in reports:
        seller = report.seller
        result.append({
            "id": report.id,
            "seller_id": seller.id if seller else None,
            "till": seller.till_number if seller else None,
            "handle": seller.instagram_handle if seller else None,
            "business": seller.business_name if seller else None,
            "location": seller.pickup_location if seller else None,
            "summary": report.description,
            "risk": report.risk_level,
            "is_verified": bool(seller.is_verified) if seller else False,
            "listed_name": seller.listed_name if seller and seller.is_verified else None,
        })
    return result


@app.get("/insights")
def get_insights(db: Session = Depends(get_db)):
    reports = db.query(Report).options(joinedload(Report.seller)).all()
    total = len(reports)

    risk_counts = {"high": 0, "medium": 0, "clean": 0, "unverified": 0}
    till_counts = {}
    till_to_business = {}

    for r in reports:
        level = (r.risk_level or "unverified").lower()
        if level in risk_counts:
            risk_counts[level] += 1
        if r.seller and r.seller.till_number:
            till = r.seller.till_number
            till_counts[till] = till_counts.get(till, 0) + 1
            till_to_business[till] = r.seller.business_name

    most_reported = sorted(till_counts.items(), key=lambda x: x[1], reverse=True)[:5]
    most_reported_list = [
        {"till": till, "business": till_to_business.get(till), "count": count}
        for till, count in most_reported
    ]

    unique_sellers = db.query(Seller).count()

    return {
        "total_reports": total,
        "unique_sellers": unique_sellers,
        "confidence": "High" if total > 10 else "Medium",
        "risk_distribution": risk_counts,
        "most_reported": most_reported_list,
    }


@app.post("/report")
def submit_report(report_data: ReportInput, db: Session = Depends(get_db)):
    seller = None

    if report_data.till_number:
        seller = db.query(Seller).filter(Seller.till_number == report_data.till_number).first()

    if not seller and report_data.phone_number:
        seller = db.query(Seller).filter(Seller.phone_number == report_data.phone_number).first()

    if not seller:
        seller = Seller(
            till_number=report_data.till_number or None,
            phone_number=report_data.phone_number or None,
            instagram_handle=report_data.instagram_handle or None,
            business_name=report_data.business_name or None,
            pickup_location=report_data.pickup_location or None,
        )
        db.add(seller)
        db.flush()

    new_report = Report(
        seller_id=seller.id,
        description=report_data.what_happened,
        chat_excerpt=None,
        risk_level="unverified",
        screenshot_url=report_data.screenshot_url or None,

    )
    db.add(new_report)
    db.commit()
    db.refresh(new_report)

    return {
        "status": "success",
        "report_id": new_report.id,
        "seller_id": seller.id,
        "message": "Report submitted successfully.",
    }


@app.get("/sellers")
def list_sellers(db: Session = Depends(get_db)):
    """One row per seller — the directory counterpart to GET /cases (one row per report)."""
    sellers = (
        db.query(Seller)
        .options(selectinload(Seller.reports))
        .order_by(Seller.created_at.desc())
        .all()
    )
    directory = []
    for seller in sellers:
        reports = seller.reports or []
        risk_counts = {"high": 0, "medium": 0, "clean": 0, "unverified": 0}
        for r in reports:
            level = (r.risk_level or "unverified").lower()
            if level in risk_counts:
                risk_counts[level] += 1
        dominant = "unverified" if not reports else max(risk_counts, key=risk_counts.get)
        directory.append({
            "id": seller.id,
            "business_name": seller.business_name,
            "till_number": seller.till_number,
            "phone_number": seller.phone_number,
            "instagram_handle": seller.instagram_handle,
            "pickup_location": seller.pickup_location,
            "report_count": len(reports),
            "dominant_risk": dominant if any(risk_counts.values()) else "unverified",
            "trust_score": compute_seller_trust_score(risk_counts),
            **_seller_public_identity(seller),
        })

    directory.sort(key=lambda s: s["report_count"], reverse=True)
    return directory


@app.get("/sellers/{seller_id}")
def get_seller_profile(seller_id: int, db: Session = Depends(get_db)):
    seller = db.query(Seller).filter(Seller.id == seller_id).first()
    if not seller:
        raise HTTPException(status_code=404, detail="Seller not found")

    reports = (
        db.query(Report)
        .filter(Report.seller_id == seller_id)
        .order_by(Report.created_at.desc())
        .all()
    )

    risk_counts = {"high": 0, "medium": 0, "clean": 0, "unverified": 0}
    for r in reports:
        level = (r.risk_level or "unverified").lower()
        if level in risk_counts:
            risk_counts[level] += 1

    return {
        "id": seller.id,
        "till_number": seller.till_number,
        "phone_number": seller.phone_number,
        "instagram_handle": seller.instagram_handle,
        "business_name": seller.business_name,
        "pickup_location": seller.pickup_location,
        "total_reports": len(reports),
        "risk_distribution": risk_counts,
        "trust_score": compute_seller_trust_score(risk_counts),
        **_seller_public_identity(seller),
        "reports": [
            {
                "id": r.id,
                "description": r.description,
                "chat_excerpt": r.chat_excerpt,
                "risk_level": r.risk_level,
                "screenshot_url": r.screenshot_url,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in reports
        ],
    }

@app.post("/extract-text")
async def extract_text(file: UploadFile = File(...)):
    image_bytes = await file.read()

    try:
        image = Image.open(io.BytesIO(image_bytes))
        extracted = pytesseract.image_to_string(image)
        cleaned_text = extracted.strip()
    except Exception as e:
        cleaned_text = ""
        print(f"OCR failed: {e}")

    image_url = None
    try:
        upload_result = cloudinary.uploader.upload(
            io.BytesIO(image_bytes),
            folder="safesend_evidence",
        )
        image_url = upload_result.get("secure_url")
    except Exception as e:
        print(f"Cloudinary upload failed: {e}")

    return {"extracted_text": cleaned_text, "image_url": image_url}

@app.get("/search")
def search_sellers(q: str, db: Session = Depends(get_db)):
    if not q or len(q.strip()) < 2:
        return []

    query = f"%{q.strip()}%"
    sellers = (
        db.query(Seller)
        .options(selectinload(Seller.reports))
        .filter(
            (Seller.till_number.ilike(query))
            | (Seller.phone_number.ilike(query))
            | (Seller.instagram_handle.ilike(query))
            | (Seller.business_name.ilike(query))
        )
        .limit(10)
        .all()
    )

    return [
        {
            "id": s.id,
            "business_name": s.business_name,
            "till_number": s.till_number,
            "instagram_handle": s.instagram_handle,
            "report_count": len(s.reports),
            **_seller_public_identity(s),
        }
        for s in sellers
    ]


@app.post("/verification/request")
def create_verification_request(
    data: VerificationRequestInput,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    user = _require_login(current_user)
    seller = db.query(Seller).filter(Seller.id == data.seller_id).first()
    if not seller:
        raise HTTPException(status_code=404, detail="Seller not found")
    if seller.is_verified:
        raise HTTPException(status_code=400, detail="This seller is already verified")

    name = _clean(data.full_name)
    if len(name) < 3:
        raise HTTPException(status_code=400, detail="Enter the legal name as it appears on the ID")

    id_digits = _digits_only(data.id_number)
    if len(id_digits) < 6:
        raise HTTPException(status_code=400, detail="Enter a valid national ID number")

    if not _clean(data.id_document_url):
        raise HTTPException(status_code=400, detail="Upload a photo of the ID")

    try:
        phone = normalize_msisdn(data.contact_phone)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    row = VerificationRequest(
        seller_id=seller.id,
        requested_by_user_id=user.id,
        contact_phone=phone,
        status="pending",
        amount=SANDBOX_VERIFICATION_AMOUNT,
        full_name=name,
        id_number=id_digits,
        id_last4=id_digits[-4:],
        id_hash=_id_hash(id_digits),
        id_document_url=_clean(data.id_document_url),
        id_document_public_id=_clean(data.id_document_public_id) or None,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return _verification_payload(row)


@app.post("/verification/mpesa-sandbox-stk")
def start_sandbox_stk(
    data: VerificationStkInput,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    user = _require_login(current_user)
    row = (
        db.query(VerificationRequest)
        .filter(VerificationRequest.id == data.verification_request_id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Verification request not found")
    if row.requested_by_user_id != user.id:
        raise HTTPException(status_code=403, detail="This request belongs to another account")
    if row.status not in ("pending", "payment_initiated"):
        raise HTTPException(
            status_code=400,
            detail=f"Cannot start payment from status '{row.status}'",
        )

    try:
        result = initiate_stk_push(row.contact_phone, row.amount or SANDBOX_VERIFICATION_AMOUNT)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Could not reach the Daraja sandbox. Try again in a moment.",
        )

    checkout_id = result.get("CheckoutRequestID")
    if result.get("ResponseCode") not in ("0", 0) or not checkout_id:
        raise HTTPException(
            status_code=502,
            detail=result.get("CustomerMessage")
            or result.get("errorMessage")
            or "Sandbox STK push was not accepted",
        )

    row.mpesa_checkout_request_id = checkout_id
    row.status = "payment_initiated"
    db.commit()
    db.refresh(row)
    return _verification_payload(row)


@app.post("/verification/mpesa-callback")
def mpesa_sandbox_callback(payload: dict, db: Session = Depends(get_db)):
    """Daraja sandbox calls this. No JWT — Safaricom cannot send our token."""
    callback = (payload.get("Body") or {}).get("stkCallback") or {}
    checkout_id = callback.get("CheckoutRequestID")
    if not checkout_id:
        return {"ResultCode": 0, "ResultDesc": "Accepted"}

    row = (
        db.query(VerificationRequest)
        .filter(VerificationRequest.mpesa_checkout_request_id == checkout_id)
        .first()
    )
    if not row:
        return {"ResultCode": 0, "ResultDesc": "Accepted"}

    result_code = callback.get("ResultCode")
    items = ((callback.get("CallbackMetadata") or {}).get("Item")) or []

    if result_code in (0, "0"):
        row.status = "payment_confirmed"
        row.mpesa_receipt = _callback_item(items, "MpesaReceiptNumber")
    else:
        row.status = "rejected"
        row.resolved_at = datetime.now(timezone.utc)
        _drop_id_document(row)

    db.commit()
    return {"ResultCode": 0, "ResultDesc": "Accepted"}


@app.post("/verification/id-document")
async def upload_id_document(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    _require_login(current_user)
    image_bytes = await file.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Choose a photo of the ID")
    try:
        upload_result = cloudinary.uploader.upload(
            io.BytesIO(image_bytes),
            folder="safesend_id_docs",
        )
    except Exception:
        raise HTTPException(status_code=503, detail="Could not store the ID photo. Try again.")
    return {
        "image_url": upload_result.get("secure_url"),
        "public_id": upload_result.get("public_id"),
    }


@app.get("/verification/queue")
def verification_review_queue(
    db: Session = Depends(get_db),
    _: bool = Depends(_require_approve_key),
):
    rows = (
        db.query(VerificationRequest)
        .options(joinedload(VerificationRequest.seller).selectinload(Seller.reports))
        .filter(VerificationRequest.status == "payment_confirmed")
        .order_by(VerificationRequest.created_at.desc())
        .all()
    )
    queue = []
    for row in rows:
        seller = row.seller
        reports = seller.reports if seller else []
        risk_counts, dominant = _dominant_from_reports(reports)
        queue.append({
            **_verification_payload(row),
            "id_number": row.id_number,
            "id_document_url": row.id_document_url,
            "business_name": seller.business_name if seller else None,
            "till_number": seller.till_number if seller else None,
            "phone_number": seller.phone_number if seller else None,
            "report_count": len(reports),
            "dominant_risk": dominant,
            "high_risk_reports": risk_counts.get("high", 0),
        })
    return queue


@app.post("/verification/approve")
def approve_verification(
    data: VerificationApproveInput,
    db: Session = Depends(get_db),
    _: bool = Depends(_require_approve_key),
):
    """Payment confirmed does not grant the badge by itself."""
    row = (
        db.query(VerificationRequest)
        .filter(VerificationRequest.id == data.verification_request_id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Verification request not found")
    if row.status != "payment_confirmed":
        raise HTTPException(
            status_code=400,
            detail=f"Only payment_confirmed requests can be approved (currently '{row.status}')",
        )

    seller = db.query(Seller).filter(Seller.id == row.seller_id).first()
    if not seller:
        raise HTTPException(status_code=404, detail="Seller not found")

    now = datetime.now(timezone.utc)
    row.status = "approved"
    row.resolved_at = now
    row.review_note = _clean(data.review_note) or None
    seller.is_verified = True
    seller.verified_at = now
    seller.listed_name = row.full_name
    _drop_id_document(row)
    db.commit()
    db.refresh(row)
    db.refresh(seller)

    payload = _verification_payload(row)
    payload["is_verified"] = True
    payload["listed_name"] = seller.listed_name
    return payload


@app.post("/verification/reject")
def reject_verification(
    data: VerificationApproveInput,
    db: Session = Depends(get_db),
    _: bool = Depends(_require_approve_key),
):
    row = (
        db.query(VerificationRequest)
        .filter(VerificationRequest.id == data.verification_request_id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Verification request not found")
    if row.status not in ("payment_confirmed", "payment_initiated", "pending"):
        raise HTTPException(
            status_code=400,
            detail=f"Cannot reject from status '{row.status}'",
        )

    row.status = "rejected"
    row.resolved_at = datetime.now(timezone.utc)
    row.review_note = _clean(data.review_note) or None
    _drop_id_document(row)
    db.commit()
    db.refresh(row)
    return _verification_payload(row)


@app.get("/verification/for-seller/{seller_id}")
def verification_for_seller(
    seller_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    user = _require_login(current_user)
    row = (
        db.query(VerificationRequest)
        .filter(
            VerificationRequest.seller_id == seller_id,
            VerificationRequest.requested_by_user_id == user.id,
        )
        .order_by(VerificationRequest.created_at.desc())
        .first()
    )
    if not row:
        return None
    return _verification_payload(row)


@app.get("/verification/{request_id}")
def get_verification_request(
    request_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    user = _require_login(current_user)
    row = db.query(VerificationRequest).filter(VerificationRequest.id == request_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Verification request not found")
    if row.requested_by_user_id != user.id:
        raise HTTPException(status_code=403, detail="This request belongs to another account")
    return _verification_payload(row)