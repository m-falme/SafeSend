import { Link, useNavigate } from "react-router-dom";
import { useCachedFetch } from "../hooks/useCachedFetch";
import {
  ArrowRight,
  FileSearch,
  Flag,
  MessageSquareWarning,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import SearchBar from "../components/SearchBar";
import IdentityBadge from "../components/IdentityBadge";
import { API_BASE_URL } from "../lib/api";

const steps = [
  {
    icon: FileSearch,
    title: "Search the seller",
    body: "Enter a phone number, till number, business name, or Instagram handle. We check it against what the community has reported.",
  },
  {
    icon: ShieldCheck,
    title: "See the risk assessment",
    body: "Get a clear trust score and risk level, with a plain explanation — no jargon, no guessing.",
  },
  {
    icon: MessageSquareWarning,
    title: "Decide with evidence",
    body: "Review reports from other buyers, then decide for yourself before you send any money.",
  },
];

function LandingPage() {
  const navigate = useNavigate();
  // Same keys the app pages use, so arriving from the landing page warms
  // the cache for /app/insights and the trending ticker.
  const { data: insights } = useCachedFetch("insights", `${API_BASE_URL}/insights`);
  const { data: trendingData } = useCachedFetch("trending", `${API_BASE_URL}/trending`);
  const trending = (trendingData || []).slice(0, 4);

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {/* Hero */}
        <section className="border-b border-border">
          <div className="mx-auto w-full max-w-6xl px-4 pb-14 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8 lg:pt-20">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
                <span className="size-1.5 rounded-full bg-safe" />
                Trusted checks for online buyers in Kenya
              </span>
              <h1 className="mt-5 text-3xl font-semibold leading-[1.15] tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                Before you send money, check who you're dealing with.
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
                Investigate online sellers, review community reports, and make a safer decision before you pay.
              </p>
            </div>

            <div className="mx-auto mt-8 max-w-2xl">
              <SearchBar maxWidth="100%" placeholder="Enter a till number, phone, handle, or business name" />
            </div>

            <div className="mx-auto mt-6 flex max-w-2xl flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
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
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="border-b border-border bg-card">
          <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <div className="max-w-xl">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">How SafeSend works</h2>
              <p className="mt-2 text-muted-foreground">Three simple steps between you and a safer payment.</p>
            </div>
            <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {steps.map((s, i) => {
                const Icon = s.icon;
                return (
                  <div key={s.title}>
                    <div className="flex items-center gap-3">
                      <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="size-5" />
                      </span>
                      <span className="font-mono text-sm text-muted-foreground">Step {i + 1}</span>
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-foreground">{s.title}</h3>
                    <p className="mt-1.5 leading-relaxed text-muted-foreground">{s.body}</p>
                  </div>
                );
              })}
            </div>
            <Link
              to="/how-it-works"
              className="mt-10 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              Read how the system works
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>

        {/* Insights + Trending */}
        <section className="border-b border-border">
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:px-8">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <TrendingUp className="size-4" />
                Community insights
              </div>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                How sellers checked so far are rated
              </h2>
              <p className="mt-2 text-muted-foreground">
                A snapshot of risk levels across everything reported on SafeSend.
              </p>

              {insights && (
                <div className="mt-7 space-y-4">
                  {["high", "medium", "clean", "unverified"].map((key) => {
                    const count = insights.risk_distribution[key] || 0;
                    const pct = insights.total_reports
                      ? Math.round((count / insights.total_reports) * 100)
                      : 0;
                    const colors = {
                      high: "bg-danger",
                      medium: "bg-caution",
                      clean: "bg-safe",
                      unverified: "bg-muted-foreground",
                    };
                    const labels = {
                      high: "High risk",
                      medium: "Medium risk",
                      clean: "Clean record",
                      unverified: "Unverified",
                    };
                    return (
                      <div key={key}>
                        <div className="mb-1.5 flex items-center justify-between text-sm">
                          <span className="flex items-center gap-2 text-foreground">
                            <span className={`size-2.5 rounded-full ${colors[key]}`} />
                            {labels[key]}
                          </span>
                          <span className="font-mono text-muted-foreground">{pct}%</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                          <div className={`h-full rounded-full ${colors[key]}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground">Trending checks</h2>
                <span className="text-xs text-muted-foreground">Live</span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Sellers with the most recent reports — a signal to look closer, not a ranking of guilt.{" "}
                <Link to="/app/sellers" className="font-medium text-primary hover:underline">
                  Browse all sellers
                </Link>
              </p>
              <ul className="mt-5 divide-y divide-border">
                {trending.map((s, i) => (
                  <li key={s.id} className="flex items-center gap-4 py-3.5">
                    <span className="w-4 font-mono text-sm text-muted-foreground">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex min-w-0 items-center gap-2">
                        <Link to={`/app/sellers/${s.id}`} className="truncate font-medium text-foreground hover:text-primary">
                          {s.business_name || "Unknown"}
                        </Link>
                        <IdentityBadge verified={s.is_verified} listedName={s.listed_name} compact />
                      </div>
                      <p className="truncate text-sm text-muted-foreground">
                        Till {s.till_number} · {s.report_count} checks
                        {s.is_verified && s.listed_name ? ` · ${s.listed_name}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
                {trending.length === 0 && (
                  <li className="py-3.5 text-sm text-muted-foreground">
                    No trending sellers yet.{" "}
                    <button
                      type="button"
                      onClick={() => navigate("/app")}
                      className="font-medium text-primary hover:underline"
                    >
                      Check someone now
                    </button>
                  </li>
                )}
              </ul>
              <button
                onClick={() => navigate("/app")}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-border py-2.5 text-sm font-medium text-foreground hover:bg-accent"
              >
                Start an investigation
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Report CTA */}
        <section>
          <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-primary px-5 py-8 text-primary-foreground sm:px-7 sm:py-10 lg:flex-row lg:items-center lg:px-10">
              <div className="max-w-lg">
                <div className="flex items-center gap-2 text-sm text-primary-foreground/80">
                  <Flag className="size-4" />
                  Help protect other buyers
                </div>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                  Lost money or spotted a scam? Report the seller.
                </h2>
                <p className="mt-2 text-primary-foreground/85">
                  Your report adds to the evidence that keeps the next buyer safe. It only takes a minute.
                </p>
              </div>
              <Link
                to="/app/report"
                className="flex shrink-0 items-center gap-2 rounded-lg bg-card px-5 py-2.5 text-sm font-medium text-primary hover:opacity-90"
              >
                Report a seller
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

export default LandingPage;