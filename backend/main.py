import json
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from google import genai
from google.genai import types



load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

with open("mock_data.json", "r") as f:
    MOCK_DATA = json.load(f)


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


@app.get("/")
def root():
    return {"status": "SafeSend backend running"}


@app.post("/analyze")
def analyze_evidence(evidence: EvidenceInput):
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

    historical_data_text = json.dumps(MOCK_DATA, indent=2)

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
def community_stats():
    unique_contributors = len(set(r["phone_number"] for r in MOCK_DATA))
    return {
        "total_reports": len(MOCK_DATA),
        "unique_contributors": unique_contributors,
        "confidence": "High" if len(MOCK_DATA) > 10 else "Medium",
    }