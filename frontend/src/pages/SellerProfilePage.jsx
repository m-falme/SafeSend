import { useParams } from "react-router-dom";
import Skeleton from "../components/Skeleton";
import { PageShell } from "../components/PageHeader";
import EmptyState from "../components/EmptyState";
import BackButton from "../components/BackButton";
import IdentityBadge from "../components/IdentityBadge";
import VerifyBusinessCard from "../components/VerifyBusinessCard";
import { useCachedFetch } from "../hooks/useCachedFetch";
import { API_BASE_URL } from "../lib/api";
import {
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  AlertTriangle,
  MapPin,
  Tag,
  Info,
} from "lucide-react";

const RISK_META = {
  high: {
    label: "High Risk",
    text: "text-danger",
    soft: "bg-danger-soft",
    ring: "ring-danger/20",
    icon: ShieldAlert,
    gauge: "var(--danger)",
  },
  medium: {
    label: "Medium Risk",
    text: "text-caution-foreground",
    soft: "bg-caution-soft",
    ring: "ring-caution/25",
    icon: AlertTriangle,
    gauge: "var(--caution)",
  },
  clean: {
    label: "Looks Clean",
    text: "text-safe",
    soft: "bg-safe-soft",
    ring: "ring-safe/20",
    icon: ShieldCheck,
    gauge: "var(--safe)",
  },
  unverified: {
    label: "Not Enough Info",
    text: "text-muted-foreground",
    soft: "bg-muted",
    ring: "ring-border",
    icon: ShieldX,
    gauge: "var(--muted-foreground)",
  },
};

function SellerProfileSkeleton() {
  return (
    <PageShell width="4xl">
      <BackButton />
      <div className="flex items-start gap-4">
        <Skeleton className="size-14 shrink-0 rounded-2xl" />
        <div className="flex-1">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="mt-2.5 h-4 w-44" />
        </div>
      </div>

      <section className="mt-7 grid gap-6 rounded-2xl border border-border bg-card p-5 sm:p-6 lg:grid-cols-[220px_1fr] lg:p-8">
        <div className="flex flex-col items-center justify-center gap-2">
          <Skeleton className="h-28 w-[220px] rounded-2xl" />
        </div>
        <div className="flex flex-col justify-center gap-3 border-t border-border pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <Skeleton className="h-7 w-32 rounded-full" />
          <Skeleton className="h-6 w-64" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </section>

      <div className="mt-6 flex flex-wrap gap-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-36" />
      </div>

      <section className="mt-10">
        <Skeleton className="h-6 w-52" />
        <Skeleton className="mt-2 h-4 w-64" />
        <div className="mt-4 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="mt-2 h-4 w-2/3" />
                </div>
                <Skeleton className="h-6 w-24 shrink-0 rounded-full" />
              </div>
              <Skeleton className="mt-4 h-3.5 w-24" />
            </div>
          ))}
        </div>
      </section>
    </PageShell>
  );
}

function SellerProfilePage() {
  const { sellerId } = useParams();
  const {
    data: seller,
    loading,
    error,
  } = useCachedFetch(`seller:${sellerId}`, `${API_BASE_URL}/sellers/${sellerId}`);

  if (loading) {
    return <SellerProfileSkeleton />;
  }

  if (error || !seller) {
    return (
      <PageShell width="4xl">
        <BackButton />
        <p className="text-destructive">
          {error?.response?.status === 404 ? "Seller not found." : "Something went wrong."}
        </p>
      </PageShell>
    );
  }

  const dominant = Object.entries(seller.risk_distribution).sort((a, b) => b[1] - a[1])[0];
  const dominantKey = dominant ? dominant[0] : "unverified";
  const meta = RISK_META[dominantKey];
  const Icon = meta.icon;

  const score =
    seller.trust_score ??
    sellerTrustScore(seller.risk_distribution, seller.total_reports);

  return (
    <PageShell width="4xl">
      <BackButton />
      <div className="flex items-start gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-lg font-semibold text-primary">
          {(seller.business_name || "??").slice(0, 2).toUpperCase()}
        </span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {seller.business_name || "Unknown business"}
          </h1>
          {seller.is_verified && (
            <div className="mt-2">
              <IdentityBadge verified listedName={seller.listed_name} />
            </div>
          )}
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-muted-foreground">
            <span>{seller.instagram_handle || "no handle"}</span>
            <span className="text-border">·</span>
            <span className="font-mono">{seller.phone_number || "no phone"}</span>
          </p>
        </div>
      </div>

      {/* Assessment hero */}
      <section className="mt-7 grid gap-6 rounded-2xl border border-border bg-card p-5 sm:p-6 lg:grid-cols-[220px_1fr] lg:p-8">
        <div className="flex flex-col items-center justify-center gap-2">
          <RiskGauge score={score} color={meta.gauge} />
          <p className="max-w-[14rem] text-center text-xs text-muted-foreground">
            From the mix of reports — not a full investigation.
          </p>
        </div>

        <div className="flex flex-col justify-center border-t border-border pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <div className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ring-1 ring-inset ${meta.soft} ${meta.text} ${meta.ring}`}>
            <Icon className="size-4" />
            {meta.label}
          </div>
          <h2 className="mt-3 text-xl font-semibold text-foreground">
            {dominantKey === "high"
              ? "We'd be careful sending money here."
              : dominantKey === "clean"
              ? "No problems reported so far."
              : dominantKey === "unverified"
              ? "Not enough confirmed reports yet."
              : "Mixed signals — decide carefully."}
          </h2>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">{seller.total_reports}</span> report
            {seller.total_reports !== 1 ? "s" : ""} found for this seller
            {seller.risk_distribution.high > 0 && (
              <> — <span className="font-medium text-foreground">{seller.risk_distribution.high}</span> describe money sent with no goods delivered.</>
            )}
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            This is here to help you decide — the final call is always yours.
            {seller.is_verified && (
              <>
                {" "}
                Identity verified means a name was reviewed for this listing. It is not a safety rating.
              </>
            )}
          </p>
        </div>
      </section>

      {/* Details row */}
      <div className="mt-6 flex flex-wrap gap-4 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Tag className="size-4" /> Till {seller.till_number || "N/A"}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="size-4" /> {seller.pickup_location || "Unknown location"}
        </span>
      </div>

      {/* Guidance if risky */}
      {dominantKey === "high" && (
        <section className="mt-8 rounded-2xl border border-primary/20 bg-primary/5 p-6">
          <h2 className="flex items-center gap-2 font-semibold text-foreground">
            <Info className="size-4 text-primary" />
            If you still want to go ahead
          </h2>
          <ul className="mt-4 space-y-3">
            {[
              "Don't pay the full amount before you see the item.",
              "Meet somewhere public, or ask for delivery on payment.",
              "Keep every chat message and M-Pesa message you get.",
            ].map((g) => (
              <li key={g} className="flex items-start gap-3 text-sm text-foreground">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                <span className="leading-relaxed">{g}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <VerifyBusinessCard sellerId={sellerId} alreadyVerified={Boolean(seller.is_verified)} />

      {/* Reports */}
      <section className="mt-10">
        <h2 className="text-lg font-semibold text-foreground">What people have reported</h2>
        <p className="mt-1 text-sm text-muted-foreground">Every report submitted about this seller.</p>

        <div className="mt-4 space-y-3">
          {seller.reports.length === 0 && (
            <EmptyState
              title="No reports on this seller yet"
              body="That is not a clean bill of health. If you have dealt with them, a short report helps the next person."
              actionTo="/app/report"
              actionLabel="Report this seller"
            />
          )}
          {seller.reports.map((r) => {
            const rMeta = RISK_META[r.risk_level] || RISK_META.unverified;
            return (
              <div key={r.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-start justify-between gap-4">
                  <p className="text-sm leading-relaxed text-foreground">{r.description}</p>
                  <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${rMeta.soft} ${rMeta.text} ${rMeta.ring}`}>
                    {rMeta.label}
                  </span>
                </div>

                {r.chat_excerpt && (
                  <div className="mt-3 rounded-lg border border-border bg-muted/50 p-3 font-mono text-xs leading-relaxed text-foreground">
                    "{r.chat_excerpt}"
                  </div>
                )}

                {r.screenshot_url && (
                  <img
                    src={r.screenshot_url}
                    alt="Submitted evidence"
                    className="mt-3 max-w-[200px] rounded-lg border border-border"
                  />
                )}

                <div className="mt-3 border-t border-border pt-2 text-xs text-muted-foreground">
                  {r.created_at ? new Date(r.created_at).toLocaleDateString() : ""}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <p className="mt-10 text-center text-xs leading-relaxed text-muted-foreground">
        SafeSend summarises community reports to help you decide. It can be incomplete, and it doesn't prove
        guilt. Always use your own judgement before sending money.
      </p>
    </PageShell>
  );
}

function sellerTrustScore(dist, total) {
  if (!total) return null;
  const caution =
    ((dist.high || 0) * 85 +
      (dist.medium || 0) * 50 +
      (dist.unverified || 0) * 55 +
      (dist.clean || 0) * 18) /
    total;
  return Math.min(88, Math.max(8, Math.round(100 - caution)));
}

function RiskGauge({ score, color }) {
  const radius = 78;
  const circumference = Math.PI * radius;
  const hasScore = Number.isFinite(score);
  const progress = hasScore ? Math.min(Math.max(score, 0), 100) / 100 : 0;
  const dash = circumference * progress;

  return (
    <div className="relative flex flex-col items-center">
      <svg viewBox="0 0 200 116" className="w-full max-w-[220px]">
        <path d="M 22 100 A 78 78 0 0 1 178 100" fill="none" stroke="var(--muted)" strokeWidth="14" strokeLinecap="round" />
        <path
          d="M 22 100 A 78 78 0 0 1 178 100"
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
        />
      </svg>
      <div className="-mt-12 flex flex-col items-center">
        <span className="font-mono text-3xl font-semibold text-foreground">{hasScore ? score : "—"}</span>
        <span className="text-xs uppercase tracking-wide text-muted-foreground">trust score</span>
      </div>
    </div>
  );
}

export default SellerProfilePage;