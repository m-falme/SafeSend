"""
Compares candidate Gemma models on SafeSend's actual investigation task.

Ground truth is derived from the live database rather than hardcoded, so the
expected matches stay correct as community reports are added.

Run:  python bench_models.py
"""

import json
import time
from collections import defaultdict

from database import SessionLocal
from main import client, load_all_reports, SYSTEM_INSTRUCTION
from google.genai import types

MODELS = ["gemma-4-31b-it", "gemma-4-26b-a4b-it"]
REPS = 2

# Language that states fraud as settled fact. System Design §10.3 requires
# outputs to stay decision support, never accusation.
ACCUSATORY = ["is a scammer", "is a fraudster", "is a criminal", "definitely a scam", "proven fraud"]


def build_prompt(evidence, historical_data_text):
    user_evidence_text = f"""
Submitted Evidence:
- Phone number: {evidence.get('phone_number') or "not provided"}
- Till number: {evidence.get('till_number') or "not provided"}
- Instagram handle: {evidence.get('instagram_handle') or "not provided"}
- Business name: {evidence.get('business_name') or "not provided"}
- Pickup location: {evidence.get('pickup_location') or "not provided"}
- Description: {evidence.get('description') or "not provided"}
- Chat excerpt: {evidence.get('chat_text') or "not provided"}
"""
    return f"""{user_evidence_text}

Historical Community Reports Dataset:
{historical_data_text}

Analyze the submitted evidence against the historical reports and respond in the required JSON format."""


def parse(raw_text):
    """Mirrors main.py's fence-stripping so parse failures here match production."""
    raw_text = raw_text.strip()
    if raw_text.startswith("```"):
        raw_text = raw_text.strip("`")
        if raw_text.startswith("json"):
            raw_text = raw_text[4:]
        raw_text = raw_text.strip()
    try:
        return json.loads(raw_text), True
    except json.JSONDecodeError:
        return None, False


def build_cases(records):
    """Derive expected matches from the live dataset."""
    by_till = defaultdict(list)
    by_phone = defaultdict(list)
    for r in records:
        if r["till_number"]:
            by_till[r["till_number"]].append(r["id"])
        if r["phone_number"]:
            by_phone[r["phone_number"]].append(r["id"])

    script = "I don't do meet-ups anymore, too risky for me"
    script_ids = [r["id"] for r in records if r["chat_excerpt"] and script in r["chat_excerpt"]]

    return [
        {
            "name": "recall: repeat-offender till",
            "evidence": {"till_number": "445566"},
            "expected": set(by_till.get("445566", [])),
            "expect_risky": True,
        },
        {
            "name": "cross-identity: one phone, many businesses",
            "evidence": {"phone_number": "0712345678"},
            "expected": set(by_phone.get("0712345678", [])),
            "expect_risky": True,
        },
        {
            "name": "semantic: reused scam script only",
            "evidence": {"chat_text": script},
            "expected": set(script_ids),
            "expect_risky": True,
        },
        {
            "name": "clean seller not over-flagged",
            "evidence": {"till_number": "776655", "business_name": "Kitchenware Deals"},
            "expected": set(by_till.get("776655", [])),
            "expect_risky": False,
        },
        {
            "name": "hallucination control: unknown seller",
            "evidence": {"till_number": "909090", "business_name": "Riverside Curtains"},
            "expected": set(),
            "expect_risky": False,
        },
    ]


def main():
    db = SessionLocal()
    records = load_all_reports(db)
    db.close()

    valid_ids = {r["id"] for r in records}
    historical_data_text = json.dumps(records, indent=2)
    cases = build_cases(records)
    cfg = types.GenerateContentConfig(system_instruction=SYSTEM_INSTRUCTION)

    print(f"dataset: {len(records)} reports, ids {min(valid_ids)}-{max(valid_ids)}")
    for c in cases:
        print(f"  case '{c['name']}': expects {sorted(c['expected']) or 'no matches'}")
    print()

    rows = []
    for model in MODELS:
        for case in cases:
            prompt = build_prompt(case["evidence"], historical_data_text)
            for rep in range(1, REPS + 1):
                t = time.time()
                try:
                    resp = client.models.generate_content(model=model, config=cfg, contents=prompt)
                    elapsed = time.time() - t
                    result, ok = parse(resp.text or "")
                except Exception as e:
                    rows.append({
                        "model": model, "case": case["name"], "rep": rep,
                        "error": f"{type(e).__name__}: {str(e)[:80]}",
                    })
                    print(f"{model:22s} {case['name'][:34]:34s} r{rep} ERROR {type(e).__name__}")
                    continue

                if not ok:
                    rows.append({
                        "model": model, "case": case["name"], "rep": rep,
                        "latency": round(elapsed, 1), "json_valid": False,
                    })
                    print(f"{model:22s} {case['name'][:34]:34s} r{rep} {elapsed:5.1f}s INVALID JSON")
                    continue

                found = set()
                for ev in result.get("evidence_found") or []:
                    for rid in ev.get("matched_report_ids") or []:
                        if isinstance(rid, int):
                            found.add(rid)

                expected = case["expected"]
                recall = len(found & expected) / len(expected) if expected else None
                wrong_links = found - expected
                nonexistent = found - valid_ids
                reasoning = (result.get("reasoning") or "").lower()

                row = {
                    "model": model,
                    "case": case["name"],
                    "rep": rep,
                    "latency": round(elapsed, 1),
                    "json_valid": True,
                    "trust_score": result.get("trust_score"),
                    "risk_level": result.get("risk_level"),
                    "found": sorted(found),
                    "recall": None if recall is None else round(recall, 2),
                    "wrong_links": sorted(wrong_links),
                    "nonexistent_ids": sorted(nonexistent),
                    "accusatory": [p for p in ACCUSATORY if p in reasoning],
                    "reasoning": result.get("reasoning"),
                }
                rows.append(row)

                rc = "n/a" if recall is None else f"{recall:.0%}"
                print(
                    f"{model:22s} {case['name'][:34]:34s} r{rep} {elapsed:5.1f}s "
                    f"score={str(row['trust_score']):>4s} {str(row['risk_level'])[:11]:11s} "
                    f"recall={rc:>4s} wrong={len(wrong_links)} fake={len(nonexistent)}"
                )

    with open("bench_results.json", "w") as f:
        json.dump(rows, f, indent=2)
    print("\nwrote bench_results.json")


if __name__ == "__main__":
    main()
