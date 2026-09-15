import { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, ShieldAlert, AlertTriangle, ShieldX, MapPin } from "lucide-react";
import SearchBar from "../components/SearchBar";
import Skeleton from "../components/Skeleton";
import { PageHeader, PageShell } from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import IdentityBadge from "../components/IdentityBadge";
import { useCachedFetch } from "../hooks/useCachedFetch";
import { API_BASE_URL } from "../lib/api";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "high", label: "High risk" },
  { key: "medium", label: "Medium risk" },
  { key: "clean", label: "Clean" },
];

const RISK_META = {
  high: { label: "High Risk", text: "text-danger", soft: "bg-danger-soft", ring: "ring-danger/20", icon: ShieldAlert },
  medium: { label: "Medium Risk", text: "text-caution-foreground", soft: "bg-caution-soft", ring: "ring-caution/25", icon: AlertTriangle },
  clean: { label: "Looks clean", text: "text-safe", soft: "bg-safe-soft", ring: "ring-safe/20", icon: ShieldCheck },
  unverified: { label: "Unverified", text: "text-muted-foreground", soft: "bg-muted", ring: "ring-border", icon: ShieldX },
};

function SellerCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <Skeleton className="h-6 w-24 rounded-full" />
      <Skeleton className="mt-3 h-5 w-40" />
      <Skeleton className="mt-2 h-3.5 w-32" />
      <Skeleton className="mt-4 h-3.5 w-28" />
    </div>
  );
}

function SellersPage() {
  const [activeFilter, setActiveFilter] = useState("all");
  const { data, loading, error } = useCachedFetch("sellers", `${API_BASE_URL}/sellers`);
  const sellers = data || [];

  const filtered =
    activeFilter === "all" ? sellers : sellers.filter((s) => s.dominant_risk === activeFilter);

  return (
    <PageShell>
      <PageHeader
        title="Sellers"
        subtitle="One card per seller — every report about them lives on their profile. Checking is free."
      />

      <div className="mt-6">
        <SearchBar maxWidth="100%" placeholder="Search by name, till, phone, or handle" />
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
          We couldn't load sellers just now. Please refresh to try again.
        </p>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {loading && Array.from({ length: 6 }).map((_, i) => <SellerCardSkeleton key={i} />)}

        {filtered.map((s) => {
          const meta = RISK_META[s.dominant_risk] || RISK_META.unverified;
          const Icon = meta.icon;
          return (
            <Link
              key={s.id}
              to={`/app/sellers/${s.id}`}
              className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${meta.soft} ${meta.text} ${meta.ring}`}>
                  <Icon className="size-3.5" />
                  {meta.label}
                </span>
                <IdentityBadge verified={s.is_verified} listedName={s.listed_name} compact />
              </div>
              <p className="mt-3 font-semibold text-foreground">{s.business_name || "Unknown business"}</p>
              {s.is_verified && s.listed_name && (
                <p className="text-xs text-muted-foreground">Listed as {s.listed_name}</p>
              )}
              <p className="font-mono text-xs text-muted-foreground">
                {s.instagram_handle || "no handle"} · Till {s.till_number || "N/A"}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {s.report_count} {s.report_count === 1 ? "report" : "reports"}
                {s.trust_score != null && (
                  <span className="text-foreground"> · score {s.trust_score}</span>
                )}
              </p>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="size-3.5" />
                {s.pickup_location || "Unknown location"}
              </p>
            </Link>
          );
        })}
      </div>

      {!loading && !error && filtered.length === 0 && (
        sellers.length === 0 ? (
          <EmptyState
            title="The directory is empty"
            body="Sellers appear here after someone reports them or they show up in a check."
            actionTo="/app/report"
            actionLabel="Report a seller"
          />
        ) : (
          <EmptyState
            title="Nothing in this filter"
            body="Other risk levels still have sellers. Clear the filter to see everyone."
            onAction={() => setActiveFilter("all")}
            actionLabel="Show all sellers"
          />
        )
      )}
    </PageShell>
  );
}

export default SellersPage;
