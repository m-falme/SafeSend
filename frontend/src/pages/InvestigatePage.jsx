import { useState } from "react";
import axios from "axios";
import { Search, ShieldCheck, FileSearch, MessageSquareWarning } from "lucide-react";
import ScreenshotUpload from "../components/ScreenshotUpload";
import TrendingTicker from "../components/TrendingTicker";
import SearchBar from "../components/SearchBar";
import InvestigationReveal from "../components/InvestigationReveal";

function InvestigatePage() {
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
    <div>
      <TrendingTicker />

      <div className="mx-auto w-full max-w-3xl px-5 py-10 md:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-safe" />
            Trusted checks for online buyers in Kenya
          </span>
          <h1 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-foreground md:text-4xl">
            Should you trust this transaction?
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground leading-relaxed">
            Submit what you know about the seller. Gemma investigates against community-reported
            evidence and explains exactly what it finds.
          </p>
        </div>

        <div className="mt-6">
          <SearchBar maxWidth="100%" />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-4 text-safe" /> Free to check
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FileSearch className="size-4 text-primary" /> Evidence-based
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MessageSquareWarning className="size-4 text-teal" /> Community reports
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 md:p-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Phone number">
              <Input name="phone_number" value={formData.phone_number} onChange={handleChange} placeholder="07XX XXX XXX" />
            </Field>
            <Field label="M-Pesa till number">
              <Input name="till_number" value={formData.till_number} onChange={handleChange} placeholder="e.g. 445566" />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Instagram handle">
              <Input name="instagram_handle" value={formData.instagram_handle} onChange={handleChange} placeholder="@seller_handle" />
            </Field>
            <Field label="Business name">
              <Input name="business_name" value={formData.business_name} onChange={handleChange} placeholder="How they identify themselves" />
            </Field>
          </div>

          <Field label="Pickup location">
            <Input name="pickup_location" value={formData.pickup_location} onChange={handleChange} placeholder="Where they want to meet" />
          </Field>

          <Field label="Notes">
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              placeholder="Anything else worth mentioning"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring/50"
            />
          </Field>

          <Field label="Chat excerpt">
            <textarea
              name="chat_text"
              value={formData.chat_text}
              onChange={handleChange}
              rows={3}
              placeholder="Paste what they said, word for word if possible"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring/50"
            />
          </Field>

          <Field label="Screenshot evidence">
            <ScreenshotUpload onTextExtracted={(text) => setExtractedText(text)} />
          </Field>

          <button
            type="submit"
            disabled={loadingAnalysis}
            className="mt-2 flex h-12 items-center justify-center gap-2 rounded-lg bg-primary text-base font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            <Search className="size-4" />
            {loadingAnalysis ? "Investigating..." : "Open Investigation"}
          </button>
        </form>

        {errorMsg && <p className="mt-3 text-sm text-destructive">{errorMsg}</p>}

        {showResult && result && (
          <InvestigationReveal result={result} onClose={() => setShowResult(false)} />
        )}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}

function Input(props) {
  return (
    <input
      {...props}
      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring/50"
    />
  );
}

export default InvestigatePage;