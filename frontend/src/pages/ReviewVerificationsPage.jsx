import { useEffect, useState } from "react";
import axios from "axios";
import { PageHeader, PageShell } from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import { useToast } from "../context/ToastContext";
import { API_BASE_URL } from "../lib/api";

const API = API_BASE_URL;
const KEY_STORE = "safesend_approve_key";

function ReviewVerificationsPage() {
  const { error: toastError, success: toastSuccess } = useToast();
  const [key, setKey] = useState(() => sessionStorage.getItem(KEY_STORE) || "");
  const [unlocked, setUnlocked] = useState(Boolean(sessionStorage.getItem(KEY_STORE)));
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState({});

  const headers = { "X-Approve-Key": key };

  useEffect(() => {
    if (unlocked && key) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = async (approveKey = key) => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API}/verification/queue`, {
        headers: { "X-Approve-Key": approveKey },
      });
      setRows(data);
      sessionStorage.setItem(KEY_STORE, approveKey);
      setUnlocked(true);
    } catch {
      toastError("Could not open the review queue. Check the approve key.");
      setUnlocked(false);
      sessionStorage.removeItem(KEY_STORE);
    } finally {
      setLoading(false);
    }
  };

  const decide = async (id, path) => {
    try {
      await axios.post(
        `${API}/verification/${path}`,
        { verification_request_id: id, review_note: notes[id] || "" },
        { headers }
      );
      toastSuccess(path === "approve" ? "Listed as identity verified." : "Application rejected.");
      setNotes((prev) => ({ ...prev, [id]: "" }));
      load();
    } catch (err) {
      toastError(err.response?.data?.detail || "That action failed.");
    }
  };

  if (!unlocked) {
    return (
      <PageShell width="xl">
        <PageHeader title="Review applications" subtitle="Enter the approve key from the server environment." />
        <form
          className="mt-6 flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
        >
          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
            placeholder="Approve key"
          />
          <button type="submit" className="h-10 rounded-lg bg-primary text-sm font-medium text-primary-foreground">
            Open queue
          </button>
        </form>
      </PageShell>
    );
  }

  return (
    <PageShell width="4xl">
      <PageHeader
        title="Review applications"
        subtitle="Payment is in. Match the name and ID to the listing. High-risk reports are a warning, not an auto-block."
      />
      {loading && <p className="mt-6 text-sm text-muted-foreground">Loading…</p>}
      {!loading && rows.length === 0 && (
        <EmptyState title="Nothing to review" body="Confirmed payments will show up here." />
      )}
      <div className="mt-6 space-y-4">
        {rows.map((row) => (
          <article key={row.id} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-foreground">{row.full_name}</p>
                <p className="text-sm text-muted-foreground">
                  {row.business_name || "Unknown business"} · Till {row.till_number || "N/A"}
                </p>
                <p className="mt-1 font-mono text-sm text-foreground">ID {row.id_number}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {row.report_count} reports · {row.dominant_risk}
                  {row.high_risk_reports > 0 && (
                    <span className="ml-2 font-medium text-danger">
                      {row.high_risk_reports} high-risk — look carefully before you approve.
                    </span>
                  )}
                </p>
              </div>
              {row.id_document_url && (
                <img
                  src={row.id_document_url}
                  alt="ID document for this review"
                  className="max-h-40 max-w-[180px] rounded-lg border border-border"
                />
              )}
            </div>
            <textarea
              value={notes[row.id] || ""}
              onChange={(e) => setNotes((prev) => ({ ...prev, [row.id]: e.target.value }))}
              placeholder="Optional note (not shown to buyers)"
              rows={2}
              className="mt-4 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
            />
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => decide(row.id, "approve")}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() => decide(row.id, "reject")}
                className="rounded-lg border border-border px-4 py-2 text-sm"
              >
                Reject
              </button>
            </div>
          </article>
        ))}
      </div>
    </PageShell>
  );
}

export default ReviewVerificationsPage;
