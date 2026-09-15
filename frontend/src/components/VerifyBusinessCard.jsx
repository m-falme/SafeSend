import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useCachedFetch } from "../hooks/useCachedFetch";
import IdDocumentUpload from "./IdDocumentUpload";
import { API_BASE_URL as API } from "../lib/api";

function VerifyBusinessCard({ sellerId, alreadyVerified }) {
  const { token, user } = useAuth();
  const { error: toastError, success: toastSuccess } = useToast();
  const [fullName, setFullName] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [doc, setDoc] = useState({ url: "", publicId: "" });
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [overlay, setOverlay] = useState(null);
  const confirmedToast = useRef(false);

  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const { data: existing, loading: existingLoading } = useCachedFetch(
    token ? `verify-for:${sellerId}:${token}` : null,
    token ? `${API}/verification/for-seller/${sellerId}` : null,
    { headers }
  );

  const request = overlay || (existing?.id ? existing : null);
  const status = request?.status;
  const pollId = status === "payment_initiated" ? request?.id : null;

  useEffect(() => {
    if (!pollId || !token) return;
    let cancelled = false;
    const poll = async () => {
      try {
        const { data } = await axios.get(`${API}/verification/${pollId}`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 8000,
        });
        if (cancelled) return;
        if (data.status === "payment_confirmed" && !confirmedToast.current) {
          confirmedToast.current = true;
          toastSuccess("M-Pesa confirmed. We'll review this application next.");
        }
        setOverlay(data);
      } catch {
        /* keep waiting */
      }
    };
    const id = setInterval(poll, 2500);
    poll();
    return () => {
      cancelled = true;
      clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pollId, token]);

  if (alreadyVerified || status === "approved") return null;

  if (!user) {
    return (
      <section className="mt-8 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-semibold text-foreground">Verify this business</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          List a legal name on this profile after a 200 KES M-Pesa payment and a review. Checking
          stays free for buyers.{" "}
          <Link to="/auth" className="font-medium text-primary hover:underline">
            Sign in
          </Link>{" "}
          to apply.
        </p>
      </section>
    );
  }

  if (token && existingLoading && !overlay) {
    return (
      <section className="mt-8 rounded-2xl border border-border bg-card p-5">
        <p className="text-sm text-muted-foreground">Checking this listing…</p>
      </section>
    );
  }

  if (status === "payment_initiated") {
    return (
      <section className="mt-8 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-semibold text-foreground">Confirm on M-Pesa</h2>
        <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin text-primary" />
          Waiting for the 200 KES payment on the phone you entered.
        </p>
      </section>
    );
  }

  if (status === "payment_confirmed") {
    return (
      <section className="mt-8 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-semibold text-foreground">Application in review</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Payment is in. We'll match the name and ID to this listing, then the profile can show
          Identity verified.
        </p>
      </section>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    if (!consent) {
      toastError("Confirm you have the right to list this name on the profile.");
      return;
    }
    setSubmitting(true);
    try {
      const created = await axios.post(
        `${API}/verification/request`,
        {
          seller_id: Number(sellerId),
          contact_phone: phone,
          full_name: fullName,
          id_number: idNumber,
          id_document_url: doc.url,
          id_document_public_id: doc.publicId,
        },
        { headers }
      );
      const paid = await axios.post(
        `${API}/verification/mpesa-sandbox-stk`,
        { verification_request_id: created.data.id },
        { headers, timeout: 30000 }
      );
      setOverlay(paid.data);
    } catch (err) {
      toastError(err.response?.data?.detail || "Couldn't start verification. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-8 rounded-2xl border border-border bg-card p-5">
      <h2 className="font-semibold text-foreground">Verify this business</h2>
      {status === "rejected" && (
        <p className="mt-2 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          The last application was not approved. You can apply again with a clearer ID photo.
        </p>
      )}
      <p className="mt-1.5 text-sm text-muted-foreground">
        200 KES via M-Pesa. After review, this profile can show Identity verified and your listed
        name — not that the seller is safe to pay. Reports still stand.
      </p>
      <form onSubmit={submit} className="mt-5 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Legal name (as on the ID)
          </span>
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            National ID number
          </span>
          <input
            required
            value={idNumber}
            onChange={(e) => setIdNumber(e.target.value)}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm font-mono"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            M-Pesa number for the 200 KES
          </span>
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="07XX XXX XXX"
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
          />
        </label>
        <IdDocumentUpload onUploaded={setDoc} />
        <label className="flex items-start gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-1"
          />
          I have the right to attach this name and ID to this listing. Buyers will see the listed
          name if approved, not the ID number or photo.
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="h-11 rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? "Sending M-Pesa prompt…" : "Pay 200 KES and apply"}
        </button>
      </form>
    </section>
  );
}

export default VerifyBusinessCard;
