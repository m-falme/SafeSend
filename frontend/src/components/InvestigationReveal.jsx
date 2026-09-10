import { useState, useEffect } from "react";
import { Check, Loader2, ShieldAlert, ShieldCheck, AlertTriangle, X } from "lucide-react";

const STAGES = [
  "Checking reports",
  "Reviewing evidence",
  "Comparing identifiers",
  "Preparing your result",
];

const RISK_META = {
  "High Risk": { text: "text-danger", soft: "bg-danger-soft", ring: "ring-danger/20", icon: ShieldAlert },
  "Medium Risk": { text: "text-caution-foreground", soft: "bg-caution-soft", ring: "ring-caution/25", icon: AlertTriangle },
  "Low Risk": { text: "text-safe", soft: "bg-safe-soft", ring: "ring-safe/20", icon: ShieldCheck },
};

function InvestigationReveal({ result, onClose }) {
  const [stageIndex, setStageIndex] = useState(0);
  const [investigating, setInvestigating] = useState(true);
  const [showEvidence, setShowEvidence] = useState(false);
  const [showVerdict, setShowVerdict] = useState(false);

  useEffect(() => {
    if (stageIndex < STAGES.length - 1) {
      const t = setTimeout(() => setStageIndex(stageIndex + 1), 550);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      setInvestigating(false);
      setShowEvidence(true);
      setTimeout(() => setShowVerdict(true), 700);
    }, 550);
    return () => clearTimeout(t);
  }, [stageIndex]);

  const meta = RISK_META[result?.risk_level] || RISK_META["Medium Risk"];
  const Icon = meta.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
      <div className="relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-card p-7 shadow-xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-muted-foreground hover:text-foreground"
        >
          <X className="size-5" />
        </button>

        {investigating && (
          <div>
            <h3 className="font-semibold text-foreground">Checking this seller...</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              This usually takes a few seconds.
            </p>
            <ol className="mt-5 space-y-3">
              {STAGES.map((stage, i) => {
                const isDone = i < stageIndex;
                const isActive = i === stageIndex;
                return (
                  <li key={stage} className="flex items-center gap-3">
                    <span
                      className={`flex size-5 shrink-0 items-center justify-center rounded-full ring-1 ring-inset ${
                        isDone
                          ? "bg-safe text-safe-foreground ring-safe"
                          : isActive
                          ? "bg-primary/10 text-primary ring-primary/40"
                          : "bg-muted text-muted-foreground ring-border"
                      }`}
                    >
                      {isDone ? (
                        <Check className="size-3" />
                      ) : isActive ? (
                        <Loader2 className="size-3 animate-spin" />
                      ) : (
                        <span className="size-1.5 rounded-full bg-current" />
                      )}
                    </span>
                    <span className={`text-sm ${isDone || isActive ? "text-foreground" : "text-muted-foreground"}`}>
                      {stage}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {showEvidence && result && (
          <div className="animate-in fade-in">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              What we found
            </h3>
            <div className="mt-3 space-y-2.5">
              {result.evidence_found?.map((ev, i) => (
                <div key={i} className="rounded-lg border border-border bg-muted/40 p-3 text-sm text-foreground">
                  {ev.finding}
                  {ev.matched_report_ids?.length > 0 && (
                    <div className="mt-1 font-mono text-xs text-muted-foreground">
                      Reports: {ev.matched_report_ids.join(", ")}
                    </div>
                  )}
                </div>
              ))}
              {(!result.evidence_found || result.evidence_found.length === 0) && (
                <p className="text-sm text-muted-foreground">No matching reports found.</p>
              )}
            </div>
          </div>
        )}

        {showVerdict && result && (
          <div className="mt-6 border-t border-border pt-6">
            <div className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ring-1 ring-inset ${meta.soft} ${meta.text} ${meta.ring}`}>
              <Icon className="size-4" />
              {result.risk_level || "Unknown"}
            </div>

            <div className="mt-3 font-mono text-3xl font-semibold text-foreground">
              {result.trust_score ?? "—"}
              <span className="ml-1 text-sm font-normal text-muted-foreground">/ 100</span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{result.reasoning}</p>

            {result.recommendations?.length > 0 && (
              <div className="mt-4">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  What to do
                </h4>
                <ul className="mt-2 space-y-1.5">
                  {result.recommendations.map((rec, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                      <span className="mt-1.5 size-1 shrink-0 rounded-full bg-primary" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default InvestigationReveal;