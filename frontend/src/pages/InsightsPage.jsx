import { TrendingUp } from "lucide-react";
import Skeleton from "../components/Skeleton";
import { PageHeader, PageShell } from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import { useCachedFetch } from "../hooks/useCachedFetch";
import { API_BASE_URL } from "../lib/api";

const RISK_COLORS = {
  high: "bg-danger",
  medium: "bg-caution",
  clean: "bg-safe",
  unverified: "bg-muted-foreground",
};

const RISK_LABELS = {
  high: "High risk",
  medium: "Medium risk",
  clean: "Clean record",
  unverified: "Unverified",
};

function InsightsSkeleton() {
  return (
    <>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-border bg-card p-5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-2.5 h-7 w-16" />
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-3 h-6 w-56" />
          <div className="mt-6 space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i}>
                <div className="mb-1.5 flex items-center justify-between">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-4 w-10" />
                </div>
                <Skeleton className="h-2 w-full rounded-full" />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="mt-2 h-4 w-52" />
          <div className="mt-4 divide-y divide-border">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 py-3">
                <Skeleton className="h-4 w-4" />
                <div className="min-w-0 flex-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="mt-1.5 h-3.5 w-20" />
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function InsightsPage() {
  const { data, loading, error } = useCachedFetch("insights", `${API_BASE_URL}/insights`);

  const header = (
    <PageHeader
      title="Insights"
      subtitle="A snapshot of what SafeSend has learned from the community so far."
    />
  );

  if (loading) {
    return (
      <PageShell>
        {header}
        <InsightsSkeleton />
      </PageShell>
    );
  }

  if (error || !data) {
    return (
      <PageShell>
        {header}
        <p className="mt-6 text-sm text-danger">
          We couldn't load the insights just now. Please refresh to try again.
        </p>
      </PageShell>
    );
  }

  const { total_reports, unique_sellers, confidence, risk_distribution, most_reported } = data;

  return (
    <PageShell>
      {header}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total reports" value={total_reports} />
        <StatCard label="Sellers in the directory" value={unique_sellers} />
        <StatCard label="How sure we are" value={confidence} accent />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <TrendingUp className="size-4" />
            Risk breakdown
          </div>
          <h2 className="mt-2 text-lg font-semibold text-foreground">
            How reported sellers are rated
          </h2>

          <div className="mt-6 space-y-4">
            {["high", "medium", "clean", "unverified"].map((key) => {
              const count = risk_distribution[key] || 0;
              const pct = total_reports ? Math.round((count / total_reports) * 100) : 0;
              return (
                <div key={key}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-foreground">
                      <span className={`size-2.5 rounded-full ${RISK_COLORS[key]}`} />
                      {RISK_LABELS[key]}
                    </span>
                    <span className="font-mono text-muted-foreground">{pct}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div className={`h-full rounded-full ${RISK_COLORS[key]}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Most reported</h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Sellers with the most repeated reports.
          </p>

          {most_reported.length === 0 && (
            <EmptyState
              title="No repeats yet"
              body="This list fills in when the same till or seller is reported more than once."
              actionTo="/app/report"
              actionLabel="Report a seller"
            />
          )}

          <ul className="mt-4 divide-y divide-border">
            {most_reported.map((item, i) => (
              <li key={item.till} className="flex items-center gap-4 py-3">
                <span className="w-4 font-mono text-sm text-muted-foreground">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-foreground">{item.business || "Unknown"}</p>
                  <p className="truncate text-sm text-muted-foreground">Till {item.till}</p>
                </div>
                <span className="rounded-full bg-danger-soft px-2.5 py-1 text-xs font-medium text-danger">
                  {item.count} reports
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </PageShell>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className={`mt-1.5 text-2xl font-semibold ${accent ? "text-primary" : "text-foreground"}`}>
        {value}
      </div>
    </div>
  );
}

export default InsightsPage;