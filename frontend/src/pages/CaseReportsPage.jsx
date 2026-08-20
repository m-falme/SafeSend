import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import SearchBar from "../components/SearchBar";

const FILTERS = [
  { key: "all", label: "All cases" },
  { key: "high", label: "High risk" },
  { key: "medium", label: "Medium risk" },
  { key: "clean", label: "Clean record" },
];

const RISK_COLOR = {
  high: "var(--risk)",
  medium: "var(--amber)",
  clean: "var(--clear)",
  unverified: "var(--text-muted)",
};

const RISK_LABEL = {
  high: "High Risk",
  medium: "Medium Risk",
  clean: "Clean Record",
  unverified: "Unverified",
};

function CaseReportsPage() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/cases")
      .then((res) => setCases(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const filteredCases =
    activeFilter === "all" ? cases : cases.filter((c) => c.risk === activeFilter);

  return (
    <div style={{ padding: "32px 40px" }}>
      <h1 style={{ fontSize: "26px", fontWeight: 500, marginBottom: "6px" }}>Case Reports</h1>
      <p style={{ color: "var(--text-muted)", fontSize: "14px", marginBottom: "24px" }}>
        Community-submitted evidence Gemma reasons over during every investigation.
      </p>

      <div style={{ marginBottom: "20px" }}>
        <SearchBar />
      </div>

      <div style={{ display: "flex", gap: "8px", marginBottom: "28px", flexWrap: "wrap" }}>
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setActiveFilter(f.key)}
            style={{
              background: activeFilter === f.key ? "var(--amber)" : "var(--surface)",
              color: activeFilter === f.key ? "#0B0D10" : "var(--text)",
              border: "1px solid var(--border)",
              borderRadius: "999px",
              padding: "8px 16px",
              fontSize: "13px",
              fontWeight: 500,
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading && <p style={{ color: "var(--text-muted)" }}>Loading cases...</p>}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: "16px",
        }}
      >
        {filteredCases.map((c) => (
          <Link
            key={c.id}
            to={`/sellers/${c.seller_id}`}
            style={{
              textDecoration: "none",
              color: "inherit",
              display: "block",
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: "10px",
              padding: "18px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
              <span
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background: RISK_COLOR[c.risk] || "var(--text-muted)",
                  display: "inline-block",
                }}
              />
              <span className="mono" style={{ fontSize: "11px", color: RISK_COLOR[c.risk] || "var(--text-muted)" }}>
                {RISK_LABEL[c.risk] || "Unverified"}
              </span>
            </div>

            <div style={{ fontWeight: 600, fontSize: "15px", marginBottom: "2px" }}>
              {c.business || "Unknown business"}
            </div>
            <div className="mono" style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "10px" }}>
              {c.handle || "no handle"} · Till {c.till || "N/A"}
            </div>

            <p style={{ fontSize: "13px", color: "var(--text-muted)", lineHeight: 1.5, marginBottom: "10px" }}>
              {c.summary}
            </p>

            <div className="mono" style={{ fontSize: "11px", color: "var(--text-muted)" }}>
              📍 {c.location || "Unknown location"}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default CaseReportsPage;