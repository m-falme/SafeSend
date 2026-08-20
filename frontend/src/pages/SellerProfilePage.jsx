import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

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

function SellerProfilePage() {
  const { sellerId } = useParams();
  const [seller, setSeller] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios
      .get(`http://127.0.0.1:8000/sellers/${sellerId}`)
      .then((res) => setSeller(res.data))
      .catch(() => setError("Seller not found"))
      .finally(() => setLoading(false));
  }, [sellerId]);

  if (loading) {
    return (
      <div style={{ padding: "32px 40px" }}>
        <p style={{ color: "var(--text-muted)" }}>Loading seller profile...</p>
      </div>
    );
  }

  if (error || !seller) {
    return (
      <div style={{ padding: "32px 40px" }}>
        <p style={{ color: "var(--risk)" }}>{error || "Something went wrong."}</p>
        <Link to="/cases" style={{ color: "var(--amber)", fontSize: "13px" }}>← Back to Case Reports</Link>
      </div>
    );
  }

  const dominant = Object.entries(seller.risk_distribution).sort((a, b) => b[1] - a[1])[0];
  const dominantRisk = dominant ? dominant[0] : "unverified";

  return (
    <div style={{ padding: "32px 40px", maxWidth: "820px" }}>
      <Link to="/cases" style={{ color: "var(--text-muted)", fontSize: "13px", textDecoration: "none" }}>
        ← Back to Case Reports
      </Link>

      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "14px",
          padding: "28px",
          marginTop: "16px",
          marginBottom: "28px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
          <span
            style={{
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              background: RISK_COLOR[dominantRisk],
              display: "inline-block",
            }}
          />
          <span className="mono" style={{ fontSize: "12px", color: RISK_COLOR[dominantRisk], fontWeight: 600 }}>
            {RISK_LABEL[dominantRisk]}
          </span>
        </div>

        <h1 style={{ fontSize: "26px", fontWeight: 500, marginBottom: "4px" }}>
          {seller.business_name || "Unknown business"}
        </h1>
        <p className="mono" style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "20px" }}>
          {seller.instagram_handle || "no handle"} · Till {seller.till_number || "N/A"} · {seller.phone_number || "no phone"}
        </p>

        <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
          <Stat label="Total Reports" value={seller.total_reports} />
          <Stat label="High Risk" value={seller.risk_distribution.high} color="var(--risk)" />
          <Stat label="Location" value={seller.pickup_location || "Unknown"} />
        </div>
      </div>

      <h2 style={{ fontSize: "18px", fontWeight: 600, marginBottom: "16px" }}>
        All Reports ({seller.reports.length})
      </h2>

      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {seller.reports.map((r) => (
          <div
            key={r.id}
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: "10px",
              padding: "18px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
              <span className="mono" style={{ fontSize: "11px", color: RISK_COLOR[r.risk_level] || "var(--text-muted)" }}>
                {RISK_LABEL[r.risk_level] || "Unverified"}
              </span>
              <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                {r.created_at ? new Date(r.created_at).toLocaleDateString() : ""}
              </span>
            </div>

            <p style={{ fontSize: "14px", marginBottom: "8px" }}>{r.description}</p>

            {r.chat_excerpt && (
              <div
                className="mono"
                style={{
                  fontSize: "12px",
                  color: "var(--text-muted)",
                  background: "var(--bg)",
                  border: "1px solid var(--border)",
                  borderRadius: "6px",
                  padding: "10px",
                  marginBottom: "8px",
                }}
              >
                "{r.chat_excerpt}"
              </div>
            )}

            {r.screenshot_url && (
              <img
                src={r.screenshot_url}
                alt="Submitted evidence"
                style={{
                  maxWidth: "220px",
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                  marginTop: "8px",
                }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value, color }) {
  return (
    <div>
      <div className="mono" style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "4px" }}>
        {label.toUpperCase()}
      </div>
      <div style={{ fontSize: "18px", fontWeight: 600, color: color || "var(--text)" }}>{value}</div>
    </div>
  );
}

export default SellerProfilePage;