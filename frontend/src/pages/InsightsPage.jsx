const CASES = [
  { id: 1, till: "445566", business: "Budget Electronics Kenya", risk: "high" },
  { id: 2, till: "445566", business: "Budget Electronics Kenya", risk: "high" },
  { id: 3, till: "112233", business: "Laptop Deals Nairobi", risk: "medium" },
  { id: 4, till: "998877", business: "PhoneCase Hub", risk: "high" },
  { id: 5, till: "556644", business: "Genuine Gadgets Kenya", risk: "high" },
  { id: 6, till: "223344", business: "Sneaker Empire", risk: "clean" },
  { id: 7, till: "445566", business: "Budget Electronics Kenya", risk: "high" },
  { id: 8, till: "667788", business: "Campus Gadgets", risk: "clean" },
  { id: 9, till: "334455", business: "Nairobi Fashion Hub", risk: "medium" },
  { id: 10, till: "445566", business: "Budget Electronics Kenya", risk: "high" },
  { id: 11, till: "889900", business: "Home Decor Kenya", risk: "clean" },
  { id: 12, till: "112233", business: "Laptop Deals Nairobi", risk: "medium" },
  { id: 13, till: "776655", business: "Kitchenware Deals", risk: "clean" },
  { id: 14, till: "445566", business: "Budget Electronics Kenya", risk: "high" },
  { id: 15, till: "990011", business: "Baby Essentials Kenya", risk: "clean" },
  { id: 16, till: "223399", business: "Budget Electronics Kenya", risk: "medium" },
];

function InsightsPage() {
  const total = CASES.length;
  const high = CASES.filter((c) => c.risk === "high").length;
  const medium = CASES.filter((c) => c.risk === "medium").length;
  const clean = CASES.filter((c) => c.risk === "clean").length;

  const tillCounts = {};
  CASES.forEach((c) => {
    tillCounts[c.till] = (tillCounts[c.till] || 0) + 1;
  });
  const mostReported = Object.entries(tillCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const tillToBusiness = {};
  CASES.forEach((c) => {
    tillToBusiness[c.till] = c.business;
  });

  return (
    <div style={{ padding: "32px 40px", maxWidth: "820px" }}>
      <h1 style={{ fontSize: "26px", fontWeight: 500, marginBottom: "6px" }}>Insights</h1>
      <p style={{ color: "var(--text-muted)", fontSize: "14px", marginBottom: "28px" }}>
        Community intelligence — patterns Gemma draws on during every investigation.
      </p>

      <div style={{ display: "flex", gap: "16px", marginBottom: "32px", flexWrap: "wrap" }}>
        <StatCard label="Total Reports" value={total} />
        <StatCard label="Unique Sellers Flagged" value={Object.keys(tillCounts).length} />
        <StatCard label="Confidence" value={total > 10 ? "High" : "Medium"} accent="var(--amber)" />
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
          <RiskBar label="High Risk" count={high} total={total} color="var(--risk)" />
          <RiskBar label="Medium Risk" count={medium} total={total} color="var(--amber)" />
          <RiskBar label="Clean Record" count={clean} total={total} color="var(--clear)" />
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
          {mostReported.map(([till, count]) => (
            <div
              key={till}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "8px 0",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <div>
                <div className="mono" style={{ fontSize: "13px" }}>{till}</div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{tillToBusiness[till]}</div>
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
                {count} reports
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