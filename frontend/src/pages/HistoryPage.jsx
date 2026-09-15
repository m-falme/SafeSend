import { Link } from "react-router-dom";
import { Clock, ShieldCheck, ShieldAlert, AlertTriangle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Skeleton from "../components/Skeleton";
import { PageHeader, PageShell } from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import { useCachedFetch } from "../hooks/useCachedFetch";
import { API_BASE_URL } from "../lib/api";

const RISK_META = {
  "High Risk": { text: "text-danger", soft: "bg-danger-soft", ring: "ring-danger/20", icon: ShieldAlert },
  "Medium Risk": { text: "text-caution-foreground", soft: "bg-caution-soft", ring: "ring-caution/25", icon: AlertTriangle },
  "Low Risk": { text: "text-safe", soft: "bg-safe-soft", ring: "ring-safe/20", icon: ShieldCheck },
};

function HistorySkeleton() {
  return (
    <div className="mt-6 space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Skeleton className="h-6 w-28 rounded-full" />
              <Skeleton className="mt-2 h-3.5 w-36" />
            </div>
            <Skeleton className="h-7 w-10" />
          </div>
          <Skeleton className="mt-4 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-4/5" />
          <Skeleton className="mt-4 h-3.5 w-40" />
        </div>
      ))}
    </div>
  );
}

function HistoryPage() {
  const { token, user, loading: authLoading } = useAuth();

  // Key is scoped to the token so one account's history can never be served
  // from cache to the next account signed in during the same session.
  const { data, loading } = useCachedFetch(
    `my-investigations:${token}`,
    token ? `${API_BASE_URL}/my-investigations` : null,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const investigations = data || [];

  if (authLoading || loading) {
    return (
      <PageShell width="3xl">
        <PageHeader
          title="Investigation History"
          subtitle="Every investigation you've run, saved to your account."
        />
        <HistorySkeleton />
      </PageShell>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-md px-5 py-16 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Clock className="size-6" />
        </span>
        <h1 className="mt-4 text-xl font-semibold text-foreground">Save your checks</h1>
        <p className="mt-1.5 text-muted-foreground">
          You can investigate without an account. Sign in if you want this page to keep every check
          you run — still free.
        </p>
        <Link
          to="/auth"
          className="mt-5 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Sign in to save history
        </Link>
      </div>
    );
  }

  return (
    <PageShell width="3xl">
      <PageHeader
        title="Investigation History"
        subtitle="Every investigation you've run, saved to your account."
      />

      {investigations.length === 0 && (
        <EmptyState
          title="No checks saved yet"
          body="When you investigate a seller while signed in, it shows up here so you can come back to it."
          actionTo="/app"
          actionLabel="Check a seller"
        />
      )}

      <div className="mt-6 space-y-4">
        {investigations.map((inv) => {
          const meta = RISK_META[inv.risk_level] || RISK_META["Medium Risk"];
          const Icon = meta.icon;
          return (
            <div key={inv.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${meta.soft} ${meta.text} ${meta.ring}`}>
                    <Icon className="size-3.5" />
                    {inv.risk_level || "Unknown"}
                  </span>
                  <div className="mt-1.5 text-xs text-muted-foreground">
                    {inv.created_at ? new Date(inv.created_at).toLocaleString() : ""}
                  </div>
                </div>
                <div className="font-mono text-xl font-semibold text-foreground">
                  {inv.trust_score ?? "—"}
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{inv.reasoning}</p>

              {inv.submitted_evidence && (
                <div className="mt-3 font-mono text-xs text-muted-foreground">
                  {inv.submitted_evidence.till_number && `Till: ${inv.submitted_evidence.till_number}  `}
                  {inv.submitted_evidence.phone_number && `Phone: ${inv.submitted_evidence.phone_number}`}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </PageShell>
  );
}

export default HistoryPage;