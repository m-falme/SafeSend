import { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, ShieldAlert, AlertTriangle, ShieldX, MapPin } from "lucide-react";
import SearchBar from "../components/SearchBar";
import Skeleton from "../components/Skeleton";
import { useCachedFetch } from "../hooks/useCachedFetch";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "high", label: "High risk" },
  { key: "medium", label: "Medium risk" },
  { key: "clean", label: "Clean" },
];

const RISK_META = {
  high: { label: "High Risk", text: "text-danger", soft: "bg-danger-soft", ring: "ring-danger/20", icon: ShieldAlert },
  medium: { label: "Medium Risk", text: "text-caution-foreground", soft: "bg-caution-soft", ring: "ring-caution/25", icon: AlertTriangle },
  clean: { label: "Clean", text: "text-safe", soft: "bg-safe-soft", ring: "ring-safe/20", icon: ShieldCheck },
  unverified: { label: "Unverified", text: "text-muted-foreground", soft: "bg-muted", ring: "ring-border", icon: ShieldX },
};

function CaseCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <Skeleton className="h-6 w-24 rounded-full" />
      <Skeleton className="mt-3 h-5 w-40" />
      <Skeleton className="mt-2 h-3.5 w-32" />
      <Skeleton className="mt-3 h-3.5 w-full" />
      <Skeleton className="mt-1.5 h-3.5 w-4/5" />
      <Skeleton className="mt-4 h-3.5 w-28" />
    </div>
  );
}

function CaseReportsPage() {
  const [activeFilter, setActiveFilter] = useState("all");
  const { data, loading, error } = useCachedFetch("cases", "http://127.0.0.1:8000/cases");
  const cases = data || [];

  const filteredCases =
    activeFilter === "all" ? cases : cases.filter((c) => c.risk === activeFilter);

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-8 md:px-8">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">Case Reports</h1>
      <p className="mt-1 text-muted-foreground">
        Sellers the community has reported. Search or browse to check one before you pay.
      </p>

      <div className="mt-6">
        <SearchBar maxWidth="100%" />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setActiveFilter(f.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              activeFilter === f.key
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && (
        <p className="mt-6 text-sm text-danger">
          We couldn't load the reports just now. Please refresh to try again.
        </p>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading &&
          Array.from({ length: 6 }).map((_, i) => <CaseCardSkeleton key={i} />)}

        {filteredCases.map((c) => {
          const meta = RISK_META[c.risk] || RISK_META.unverified;
          const Icon = meta.icon;
          return (
            <Link
              key={c.id}
              to={`/app/sellers/${c.seller_id}`}
              className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
            >
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${meta.soft} ${meta.text} ${meta.ring}`}>
                <Icon className="size-3.5" />
                {meta.label}
              </span>

              <p className="mt-3 font-semibold text-foreground">{c.business || "Unknown business"}</p>
              <p className="font-mono text-xs text-muted-foreground">
                {c.handle || "no handle"} · Till {c.till || "N/A"}
              </p>

              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                {c.summary}
              </p>

              <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="size-3.5" />
                {c.location || "Unknown location"}
              </p>
            </Link>
          );
        })}
      </div>

      {!loading && !error && filteredCases.length === 0 && (
        <p className="mt-8 text-center text-sm text-muted-foreground">
          {cases.length === 0
            ? "No reports yet. Be the first to report a seller."
            : "No sellers match this filter."}
        </p>
      )}
    </div>
  );
}

export default CaseReportsPage;