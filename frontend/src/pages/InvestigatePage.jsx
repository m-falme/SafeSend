import { useState } from "react";
import axios from "axios";
import InvestigationReveal from "../components/InvestigationReveal";
import ScreenshotUpload from "../components/ScreenshotUpload";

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
  const [extractingText, setExtractingText] = useState(false);
  const [extractedText, setExtractedText] = useState("");

  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    setScreenshot(file);
    setExtractedText("");

    if (!file) return;import { useState } from "react";
import axios from "axios";
import InvestigationReveal from "../components/InvestigationReveal";
import ScreenshotUpload from "../components/ScreenshotUpload";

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

  const [extractedText, setExtractedText] = useState("");

  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoadingAnalysis(true);
    setShowResult(true);

    try {
      const payload = {
        ...formData,
        chat_text: extractedText
          ? `${formData.chat_text}\n\n[From screenshot]: ${extractedText}`
          : formData.chat_text,
      };
      const response = await axios.post("http://127.0.0.1:8000/analyze", payload);
      setResult(response.data);
    } catch (err) {
      console.error(err);
      setErrorMsg("Investigation failed. Check the backend is running.");
      setShowResult(false);
    } finally {
      setLoadingAnalysis(false);
    }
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
          <ScreenshotUpload onTextExtracted={(text) => setExtractedText(text)} />
        </Field>

        <button
          type="submit"
          disabled={loadingAnalysis}
          style={{
            marginTop: "8px",
            background: "var(--amber)",
            color: "#0B0D10",
            border: "none",
            borderRadius: "8px",
            padding: "14px",
            fontSize: "15px",
            fontWeight: 600,
            opacity: loadingAnalysis ? 0.6 : 1,
          }}
        >
          {loadingAnalysis ? "Investigating..." : "Open Investigation"}
        </button>
      </form>

      {errorMsg && (
        <p style={{ color: "var(--risk)", marginTop: "12px", fontSize: "13px" }}>{errorMsg}</p>
      )}

      {showResult && result && (
        <InvestigationReveal result={result} onClose={() => setShowResult(false)} />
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

    setExtractingText(true);
    const fileFormData = new FormData();
    fileFormData.append("file", file);

    try {
      const response = await axios.post("http://127.0.0.1:8000/extract-text", fileFormData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setExtractedText(response.data.extracted_text || "");
    } catch (err) {
      console.error(err);
    } finally {
      setExtractingText(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoadingAnalysis(true);
    setShowResult(true);

    try {
      const payload = {
        ...formData,
        chat_text: extractedText
          ? `${formData.chat_text}\n\n[From screenshot]: ${extractedText}`
          : formData.chat_text,
      };
      const response = await axios.post("http://127.0.0.1:8000/analyze", payload);
      setResult(response.data);
    } catch (err) {
      console.error(err);
      setErrorMsg("Investigation failed. Check the backend is running.");
      setShowResult(false);
    } finally {
      setLoadingAnalysis(false);
    }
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
            <ScreenshotUpload onTextExtracted={(text) => setExtractedText(text)} />
        </Field>

        <button
          type="submit"
          disabled={loadingAnalysis}
          style={{
            marginTop: "8px",
            background: "var(--amber)",
            color: "#0B0D10",
            border: "none",
            borderRadius: "8px",
            padding: "14px",
            fontSize: "15px",
            fontWeight: 600,
            opacity: loadingAnalysis ? 0.6 : 1,
          }}
        >
          {loadingAnalysis ? "Investigating..." : "Open Investigation"}
        </button>
      </form>

      {errorMsg && (
        <p style={{ color: "var(--risk)", marginTop: "12px", fontSize: "13px" }}>{errorMsg}</p>
      )}

      {showResult && result && (
        <InvestigationReveal result={result} onClose={() => setShowResult(false)} />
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