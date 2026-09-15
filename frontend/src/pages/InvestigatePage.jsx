import { useState, useRef, useCallback } from "react";
import axios from "axios";
import { Search, ShieldCheck, FileSearch, MessageSquareWarning } from "lucide-react";
import ScreenshotUpload from "../components/ScreenshotUpload";
import TrendingTicker from "../components/TrendingTicker";
import SearchBar from "../components/SearchBar";
import InvestigationReveal from "../components/InvestigationReveal";
import { PageShell } from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";
import { useDataCache } from "../context/DataCacheContext";
import { useToast } from "../context/ToastContext";
import { API_BASE_URL } from "../lib/api";

function InvestigatePage() {
  const { token } = useAuth();
  const { invalidate } = useDataCache();
  const { error: toastError } = useToast();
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
  const abortRef = useRef(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const closeReveal = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setShowResult(false);
    setResult(null);
    setLoadingAnalysis(false);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResult(null);
    setLoadingAnalysis(true);
    setShowResult(true);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const payload = {
        ...formData,
        chat_text: extractedText
          ? `${formData.chat_text}\n\n[From screenshot]: ${extractedText}`
          : formData.chat_text,
      };
      // Without this header the backend treats every investigation as
      // anonymous, so it never reaches the signed-in user's History.
      const response = await axios.post(`${API_BASE_URL}/analyze`, payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        signal: controller.signal,
        timeout: 90000,
      });
      setResult(response.data);

      if (token) invalidate(`my-investigations:${token}`);
    } catch (err) {
      if (axios.isCancel(err) || err.code === "ERR_CANCELED" || err.name === "CanceledError") {
        return;
      }
      console.error(err);
      toastError(
        err.response?.data?.detail ||
          "Couldn't reach the investigation service. Check your connection and try again."
      );
      setShowResult(false);
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setLoadingAnalysis(false);
      }
    }
  };

  return (
    <div>
      <TrendingTicker />

      <PageShell width="3xl">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-safe" />
            Trusted checks for online buyers in Kenya
          </span>
          <h1 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-foreground md:text-4xl">
            Should you trust this transaction?
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground leading-relaxed">
            Submit what you know — including a chat screenshot. Checking is free. You always decide
            whether to send money.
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
          <div className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm leading-relaxed text-foreground">
            <p className="font-medium">Have a screenshot of the chat?</p>
            <p className="mt-0.5 text-muted-foreground">
              Drop it below. We read the text from the image and include it in the investigation —
              you do not have to retype the conversation.
            </p>
          </div>

          <Field label="Screenshot of the chat" as="div">
            <ScreenshotUpload onTextExtracted={(text) => setExtractedText(text)} />
          </Field>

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

          <button
            type="submit"
            disabled={loadingAnalysis}
            className="mt-2 flex h-12 items-center justify-center gap-2 rounded-lg bg-primary text-base font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            <Search className="size-4" />
            {loadingAnalysis ? "Investigating..." : "Open Investigation"}
          </button>
        </form>

        {showResult && (
          <InvestigationReveal
            result={result}
            loading={loadingAnalysis}
            onClose={closeReveal}
          />
        )}
      </PageShell>
    </div>
  );
}

// Pass as="div" when the control isn't a plain input. Wrapping the screenshot
// uploader in a <label> nests labels, which is invalid, and makes clicking the
// field title open the file picker.
function Field({ label, children, as: Wrapper = "label" }) {
  return (
    <Wrapper className="flex flex-col gap-1.5">
      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      {children}
    </Wrapper>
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