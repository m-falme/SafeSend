import { useState } from "react";
import InvestigationReveal from "../components/InvestigationReveal";

function InvestigatePage() {
  const [caseNumber] = useState(() =>
    "SS-" + Math.floor(100000 + Math.random() * 900000)
  );

  const [formData, setFormData] = useState({
    phone_number: "",
    till_number: "",
    instagram_handle: "",
    business_name: "",
    pickup_location: "",
    description: "",
    chat_text: "",
  });

  const [screenshot, setScreenshot] = useState(null);
  const [showResult, setShowResult] = useState(false);

  const mockResult = {
    trust_score: 12,
    risk_level: "High Risk",
    evidence_found: [
      { finding: "Till number matched 4 prior fraud reports", matched_report_ids: [1, 2, 7, 10] },
      { finding: "Chat wording matches known scam script", matched_report_ids: [1, 5, 14] },
    ],
    reasoning: "This seller's till number and phone number are directly linked to multiple community reports describing deposit fraud with near-identical wording.",
    recommendations: ["Do not send any deposit", "Insist on in-person inspection", "Report this account"],
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setScreenshot(e.target.files[0]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowResult(true);
  };

  return (
    <div style={{ padding: "32px 40px", maxWidth: "820px" }}>
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "14px",
          padding: "32px",
          marginBottom: "32px",
        }}
      >
        <div
          className="mono"
          style={{
            display: "inline-block",
            border: "1px solid var(--amber)",
            color: "var(--amber)",
            padding: "4px 10px",
            fontSize: "12px",
            borderRadius: "4px",
            marginBottom: "16px",
          }}
        >
          CASE #{caseNumber}
        </div>

        <h1 style={{ fontSize: "30px", fontWeight: 500, lineHeight: 1.3, marginBottom: "8px" }}>
          Should you trust this transaction?
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: "15px" }}>
          Submit what you know about the seller. Gemma investigates against community-reported evidence
          and explains what it finds.
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <Row>
          <Field label="Phone number">
            <input name="phone_number" value={formData.phone_number} onChange={handleChange} placeholder="07XX XXX XXX" />
          </Field>
          <Field label="M-Pesa till number">
            <input name="till_number" value={formData.till_number} onChange={handleChange} placeholder="e.g. 445566" />
          </Field>
        </Row>

        <Row>
          <Field label="Instagram handle">
            <input name="instagram_handle" value={formData.instagram_handle} onChange={handleChange} placeholder="@seller_handle" />
          </Field>
          <Field label="Business name">
            <input name="business_name" value={formData.business_name} onChange={handleChange} placeholder="How they identify themselves" />
          </Field>
        </Row>

        <Field label="Pickup location">
          <input name="pickup_location" value={formData.pickup_location} onChange={handleChange} placeholder="Where they want to meet" />
        </Field>

        <Field label="Notes">
          <textarea name="description" value={formData.description} onChange={handleChange} rows={3} placeholder="Anything else worth mentioning" />
        </Field>

        <Field label="Chat excerpt">
          <textarea name="chat_text" value={formData.chat_text} onChange={handleChange} rows={3} placeholder="Paste what they said, word for word if possible" />
        </Field>

        <Field label="Screenshot evidence">
          <input type="file" accept="image/*" onChange={handleFileChange} />
        </Field>

        <button
          type="submit"
          style={{
            marginTop: "8px",
            background: "var(--amber)",
            color: "#0B0D10",
            border: "none",
            borderRadius: "8px",
            padding: "14px",
            fontSize: "15px",
            fontWeight: 600,
          }}
        >
          Open Investigation
        </button>
      </form>

      {showResult && (
        <InvestigationReveal result={mockResult} onClose={() => setShowResult(false)} />
      )}
    </div>
  );
}

function Row({ children }) {
  return <div style={{ display: "flex", gap: "16px" }}>{children}</div>;
}

function Field({ label, children }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: "6px", flex: 1 }}>
      <span className="mono" style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
        {label}
      </span>
      {children}
    </label>
  );
}

export default InvestigatePage;