import json
import os
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from google import genai
from google.genai import types

from sqlalchemy.orm import Session
from fastapi import Depends
from database import get_db
from models import Seller, Report

from fastapi import UploadFile, File
import pytesseract
from PIL import Image
import io
from auth import hash_password, verify_password, create_access_token, get_current_user
from models import User


load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

def load_all_reports(db: Session):
    """Fetch all sellers + their reports from Postgres, shaped like the old mock data."""
    sellers = db.query(Seller).all()
    records = []
    for seller in sellers:
        for report in seller.reports:
            records.append({
                "id": report.id,
                "till_number": seller.till_number,
                "phone_number": seller.phone_number,
                "instagram_handle": seller.instagram_handle,
                "business_name": seller.business_name,
                "pickup_location": seller.pickup_location,
                "chat_excerpt": report.chat_excerpt,
                "report_description": report.description,
            })
    return records


class EvidenceInput(BaseModel):
    phone_number: str = ""
    till_number: str = ""
    instagram_handle: str = ""
    business_name: str = ""
    pickup_location: str = ""
    description: str = ""
    chat_text: str = ""


SYSTEM_INSTRUCTION = """You are Gemma, acting as a fraud investigator for SafeSend, a Kenyan platform that helps people decide whether to trust an online seller before sending money.

You will be given:
1. Evidence submitted by a user about a seller/transaction they are considering.
2. A dataset of historical community reports.

Your job:
- Compare the submitted evidence against the historical reports.
- Identify any matching or related patterns (same till number, same phone number, same handle, same pickup location, similar wording/tactics).
- Produce a Trust Score from 0 to 100 (0 = very high risk, 100 = very trustworthy).
- Explain your reasoning clearly, citing which report IDs support your conclusion.
- Give 2-3 short practical recommendations.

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
class RegisterInput(BaseModel):
    email: str
    password: str


class LoginInput(BaseModel):
    email: str
    password: str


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

@app.get("/")
def root():
    return {"status": "SafeSend backend running"}


@app.post("/analyze")
def analyze_evidence(evidence: EvidenceInput, db: Session = Depends(get_db)):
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

    all_reports = load_all_reports(db)
    historical_data_text = json.dumps(all_reports, indent=2)

    full_prompt = f"""{user_evidence_text}

Historical Community Reports Dataset:
{historical_data_text}

Analyze the submitted evidence against the historical reports and respond in the required JSON format."""

    response = client.models.generate_content(
        model="gemma-4-31b-it",
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_INSTRUCTION,
        ),
        contents=full_prompt,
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

    return result


@app.get("/stats")
def community_stats(db: Session = Depends(get_db)):
    total_reports = db.query(Report).count()
    total_sellers = db.query(Seller).count()
    return {
        "total_reports": total_reports,
        "unique_contributors": total_sellers,
        "confidence": "High" if total_reports > 10 else "Medium",
    }

class ReportInput(BaseModel):
    till_number: str = ""
    phone_number: str = ""
    instagram_handle: str = ""
    business_name: str = ""
    pickup_location: str = ""
    what_happened: str = ""

@app.get("/cases")
def get_cases(db: Session = Depends(get_db)):
    reports = db.query(Report).all()
    result = []
    for report in reports:
        seller = report.seller
        result.append({
            "id": report.id,
            "till": seller.till_number if seller else None,
            "handle": seller.instagram_handle if seller else None,
            "business": seller.business_name if seller else None,
            "location": seller.pickup_location if seller else None,
            "summary": report.description,
            "risk": report.risk_level,
        })
    return result


@app.get("/insights")
def get_insights(db: Session = Depends(get_db)):
    reports = db.query(Report).all()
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


@app.post("/extract-text")
async def extract_text(file: UploadFile = File(...)):
    image_bytes = await file.read()

    try:
        image = Image.open(io.BytesIO(image_bytes))
        extracted = pytesseract.image_to_string(image)
    except Exception as e:
        return {"extracted_text": "", "error": str(e)}

    cleaned = extracted.strip()

    return {"extracted_text": cleaned}    