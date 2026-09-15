import { useState } from "react";
import axios from "axios";
import { Flag, CheckCircle2 } from "lucide-react";
import ScreenshotUpload from "../components/ScreenshotUpload";
import { useDataCache } from "../context/DataCacheContext";
import { useToast } from "../context/ToastContext";
import { PageHeader, PageShell } from "../components/PageHeader";
import { API_BASE_URL } from "../lib/api";

function ReportPage() {
  const { invalidate } = useDataCache();
  const { success: toastSuccess, error: toastError } = useToast();
  const [formData, setFormData] = useState({
    till_number: "",
    phone_number: "",
    instagram_handle: "",
    business_name: "",
    pickup_location: "",
    what_happened: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [extractedText, setExtractedText] = useState("");
  const [screenshotUrl, setScreenshotUrl] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const payload = {
        ...formData,
        what_happened: extractedText
          ? `${formData.what_happened}\n\n[From screenshot]: ${extractedText}`
          : formData.what_happened,
        screenshot_url: screenshotUrl || "",
      };
      const { data } = await axios.post(`${API_BASE_URL}/report`, payload);

      // A new report changes the case list, the aggregate stats, and possibly
      // the trending ranking. Drop all three so they refetch instead of
      // serving a cached copy that predates this submission.
      invalidate("cases");
      invalidate("insights");
      invalidate("trending");
      invalidate("sellers");
      if (data?.seller_id) invalidate(`seller:${data.seller_id}`);

      setSubmitted(true);
      toastSuccess("Report submitted. Thank you — this helps the next buyer.");
    } catch (err) {
      console.error(err);
      toastError(
        err.response?.data?.detail ||
          "Couldn't submit your report. Check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="mx-auto w-full max-w-lg px-5 py-16 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-safe-soft text-safe">
          <CheckCircle2 className="size-7" />
        </span>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Report submitted</h2>
        <p className="mt-1.5 text-muted-foreground">
          Thank you — this helps protect the next person from the same seller.
        </p>
        <button
          onClick={() => {
            setSubmitted(false);
            setFormData({
              till_number: "",
              phone_number: "",
              instagram_handle: "",
              business_name: "",
              pickup_location: "",
              what_happened: "",
            });
            setExtractedText("");
            setScreenshotUrl(null);
          }}
          className="mt-6 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Submit another report
        </button>
      </div>
    );
  }

  return (
    <PageShell width="xl">
      <PageHeader
        kicker={
          <span className="inline-flex items-center gap-2">
            <Flag className="size-4" />
            Help protect other buyers
          </span>
        }
        title="Report a Seller"
        subtitle="Had a bad experience? Your report helps the next buyer avoid the same seller."
      />

      <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
        <Field label="M-Pesa till number">
          <Input name="till_number" value={formData.till_number} onChange={handleChange} placeholder="e.g. 445566" />
        </Field>
        <Field label="Phone number">
          <Input name="phone_number" value={formData.phone_number} onChange={handleChange} placeholder="07XX XXX XXX" />
        </Field>
        <Field label="Instagram handle">
          <Input name="instagram_handle" value={formData.instagram_handle} onChange={handleChange} placeholder="@seller_handle" />
        </Field>
        <Field label="Business name">
          <Input name="business_name" value={formData.business_name} onChange={handleChange} placeholder="How they identified themselves" />
        </Field>
        <Field label="Pickup location">
          <Input name="pickup_location" value={formData.pickup_location} onChange={handleChange} placeholder="Where you were meant to meet" />
        </Field>
        <Field label="What happened">
          <textarea
            name="what_happened"
            value={formData.what_happened}
            onChange={handleChange}
            rows={4}
            placeholder="Describe what happened, as clearly as you can"
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring/50"
          />
        </Field>
        <Field label="Chat screenshot (optional)" as="div">
          <p className="mb-2 text-sm font-normal normal-case tracking-normal text-muted-foreground">
            We read the text from the image so it becomes part of the report. You do not have to retype the chat.
          </p>
          <ScreenshotUpload
            onTextExtracted={(text) => setExtractedText(text)}
            onImageUploaded={(url) => setScreenshotUrl(url)}
          />
        </Field>

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 flex h-12 items-center justify-center rounded-lg bg-primary text-base font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Submit Report"}
        </button>
      </form>
    </PageShell>
  );
}

// Pass as="div" when the control isn't a plain input. Wrapping the screenshot
// uploader in a <label> nests labels, which is invalid, and makes clicking the
// field title open the file picker.
function Field({ label, children, as: Wrapper = "label" }) {
  return (
    <Wrapper className="flex flex-col gap-1.5">
      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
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

export default ReportPage;