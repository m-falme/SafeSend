import { useState, useEffect } from "react";

const STAGES = [
  "Extracting text from uploaded evidence...",
  "Comparing against previous reports...",
  "Looking for repeated identifiers...",
  "Analysing behavioural patterns...",
  "Building investigation summary...",
];

function InvestigationReveal({ result, onClose }) {
  const [stageIndex, setStageIndex] = useState(0);
  const [investigating, setInvestigating] = useState(true);
  const [showEvidence, setShowEvidence] = useState(false);
  const [showVerdict, setShowVerdict] = useState(false);

  useEffect(() => {
    if (stageIndex < STAGES.length - 1) {
      const timer = setTimeout(() => setStageIndex(stageIndex + 1), 650);
      return () => clearTimeout(timer);
    } else {
      const finish = setTimeout(() => {
        setInvestigating(false);
        setShowEvidence(true);
        setTimeout(() => setShowVerdict(true), 900);
      }, 650);
      return () => clearTimeout(finish);
    }
  }, [stageIndex]);

  const isHighRisk = result?.risk_level === "High Risk";
  const verdictColor = isHighRisk ? "var(--risk)" : "var(--clear)";

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 100,
        padding: "24px",
      }}
    >
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "10px",
          maxWidth: "560px",
          width: "100%",
          maxHeight: "85vh",
          overflowY: "auto",
          padding: "32px",
          position: "relative",
        }}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          style={{
            position: "absolute",
            top: "16px",
            right: "16px",
            background: "transparent",
            border: "none",
            color: "var(--text-muted)",
            fontSize: "20px",
            lineHeight: 1,
          }}
        >
          ×
        </button>

        {investigating && (
          <div>
            <div className="mono" style={{ fontSize: "12px", color: "var(--amber)", marginBottom: "20px" }}>
              INVESTIGATING
            </div>
            {STAGES.map((stage, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "8px 0",
                  opacity: i <= stageIndex ? 1 : 0.3,
                  transition: "opacity 0.3s ease",
                }}
              >
                <span
                  className="mono"
                  style={{
                    color: i < stageIndex ? "var(--clear)" : "var(--text-muted)",
                    fontSize: "13px",
                    width: "16px",
                  }}
                >
                  {i < stageIndex ? "✓" : i === stageIndex ? "…" : ""}
                </span>
                <span style={{ fontSize: "14px", color: "var(--text)" }}>{stage}</span>
              </div>
            ))}
          </div>
        )}

        {showEvidence && result && (
          <div style={{ animation: "fadeIn 0.4s ease" }}>
            <div className="mono" style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "12px" }}>
              EVIDENCE FOUND
            </div>
            {result.evidence_found?.map((ev, i) => (
              <div
                key={i}
                style={{
                  borderLeft: "2px solid var(--border)",
                  paddingLeft: "12px",
                  marginBottom: "12px",
                }}
              >
                <div style={{ fontSize: "14px", marginBottom: "2px" }}>{ev.finding}</div>
                {ev.matched_report_ids?.length > 0 && (
                  <div className="mono" style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                    Reports: {ev.matched_report_ids.join(", ")}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {showVerdict && result && (
          <div style={{ marginTop: "28px", textAlign: "center", animation: "stampIn 0.35s ease" }}>
            <div
              className="mono"
              style={{
                display: "inline-block",
                border: `3px solid ${verdictColor}`,
                color: verdictColor,
                padding: "10px 24px",
                fontSize: "20px",
                fontWeight: 700,
                borderRadius: "6px",
                transform: "rotate(-3deg)",
                letterSpacing: "0.05em",
              }}
            >
              {result.risk_level?.toUpperCase()}
            </div>
            <div style={{ marginTop: "14px", fontSize: "28px", fontFamily: "var(--font-display)" }}>
              Trust Score: {result.trust_score}
            </div>
            <p style={{ color: "var(--text-muted)", fontSize: "14px", marginTop: "12px", textAlign: "left" }}>
              {result.reasoning}
            </p>

            {result.recommendations?.length > 0 && (
              <div style={{ textAlign: "left", marginTop: "16px" }}>
                <div className="mono" style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "8px" }}>
                  RECOMMENDATIONS
                </div>
                <ul style={{ paddingLeft: "18px", fontSize: "14px" }}>
                  {result.recommendations.map((rec, i) => (
                    <li key={i} style={{ marginBottom: "4px" }}>{rec}</li>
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