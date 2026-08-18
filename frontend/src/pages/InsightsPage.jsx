import { useState, useEffect } from "react";
import axios from "axios";

function InsightsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/insights")
      .then((res) => setData(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ padding: "32px 40px" }}>
        <p style={{ color: "var(--text-muted)" }}>Loading insights...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div style={{ padding: "32px 40px" }}>
        <p style={{ color: "var(--risk)" }}>Could not load insights. Check the backend is running.</p>
      </div>
    );
  }

  const { total_reports, unique_sellers, confidence, risk_distribution, most_reported } = data;

  return (
    <div style={{ padding: "32px 40px", maxWidth: "820px" }}>
      <h1 style={{ fontSize: "26px", fontWeight: 500, marginBottom: "6px" }}>Insights</h1>
      <p style={{ color: "var(--text-muted)", fontSize: "14px", marginBottom: "28px" }}>
        Community intelligence — patterns Gemma draws on during every investigation.
      </p>

      <div style={{ display: "flex", gap: "16px", marginBottom: "32px", flexWrap: "wrap" }}>
        <StatCard label="Total Reports" value={total_reports} />
        <StatCard label="Unique Sellers Flagged" value={unique_sellers} />
        <StatCard label="Confidence" value={confidence} accent="var(--amber)" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
        <div
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: "10px",
            padding: "20px",
          }}
        >
          <h3 style={{ fontSize: "14px", marginBottom: "16px", color: "var(--text-muted)" }}>
            RISK DISTRIBUTION
          </h3>
          <RiskBar label="High Risk" count={risk_distribution.high} total={total_reports} color="var(--risk)" />
          <RiskBar label="Medium Risk" count={risk_distribution.medium} total={total_reports} color="var(--amber)" />
          <RiskBar label="Clean Record" count={risk_distribution.clean} total={total_reports} color="var(--clear)" />
          <RiskBar label="Unverified" count={risk_distribution.unverified} total={total_reports} color="var(--text-muted)" />
        </div>

        <div
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: "10px",
            padding: "20px",
          }}
        >
          <h3 style={{ fontSize: "14px", marginBottom: "16px", color: "var(--text-muted)" }}>
            MOST REPORTED TILLS
          </h3>
          {most_reported.length === 0 && (
            <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>No data yet.</p>
          )}
          {most_reported.map((item) => (
            <div
              key={item.till}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "8px 0",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <div>
                <div className="mono" style={{ fontSize: "13px" }}>{item.till}</div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{item.business}</div>
              </div>
              <div
                className="mono"
                style={{
                  fontSize: "12px",
                  color: "var(--risk)",
                  background: "rgba(229,72,77,0.1)",
                  padding: "2px 8px",
                  borderRadius: "999px",
                }}
              >
                {item.count} reports
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: "10px",
        padding: "18px 24px",
        flex: 1,
        minWidth: "160px",
      }}
    >
      <div className="mono" style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "6px" }}>
        {label.toUpperCase()}
      </div>
      <div style={{ fontSize: "26px", fontWeight: 600, color: accent || "var(--text)" }}>{value}</div>
    </div>
  );
}

function RiskBar({ label, count, total, color }) {
  const pct = total ? Math.round((count / total) * 100) : 0;
  return (
    <div style={{ marginBottom: "14px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" }}>
        <span>{label}</span>
        <span className="mono" style={{ color: "var(--text-muted)" }}>{count} ({pct}%)</span>
      </div>
      <div style={{ background: "var(--bg)", borderRadius: "999px", height: "6px", overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, background: color, height: "100%" }} />
      </div>
    </div>
  );
}

export default InsightsPage;