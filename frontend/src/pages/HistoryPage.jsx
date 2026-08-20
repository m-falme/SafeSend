import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const RISK_COLOR = {
  "High Risk": "var(--risk)",
  "Medium Risk": "var(--amber)",
  "Low Risk": "var(--clear)",
};

function HistoryPage() {
  const { token, user, loading: authLoading } = useAuth();
  const [investigations, setInvestigations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    axios
      .get("http://127.0.0.1:8000/my-investigations", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setInvestigations(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [token]);

  if (authLoading || loading) {
    return (
      <div style={{ padding: "32px 40px" }}>
        <p style={{ color: "var(--text-muted)" }}>Loading...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ padding: "32px 40px", maxWidth: "500px" }}>
        <h1 style={{ fontSize: "22px", marginBottom: "8px" }}>Investigation History</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "14px", marginBottom: "20px" }}>
          Log in to see your past investigations.
        </p>
        <Link
          to="/auth"
          style={{
            display: "inline-block",
            background: "var(--amber)",
            color: "#0B0D10",
            borderRadius: "8px",
            padding: "10px 20px",
            fontSize: "14px",
            fontWeight: 600,
            textDecoration: "none",
          }}
        >
          Log in
        </Link>
      </div>
    );
  }

  return (
    <div style={{ padding: "32px 40px", maxWidth: "760px" }}>
      <h1 style={{ fontSize: "26px", fontWeight: 500, marginBottom: "6px" }}>Investigation History</h1>
      <p style={{ color: "var(--text-muted)", fontSize: "14px", marginBottom: "28px" }}>
        Every investigation you've run, saved to your account.
      </p>

      {investigations.length === 0 && (
        <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>
          No investigations yet. Run one from the Investigate page.
        </p>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        {investigations.map((inv) => (
          <div
            key={inv.id}
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: "10px",
              padding: "18px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
              <div>
                <span
                  className="mono"
                  style={{
                    fontSize: "12px",
                    color: RISK_COLOR[inv.risk_level] || "var(--text-muted)",
                    fontWeight: 600,
                  }}
                >
                  {inv.risk_level || "Unknown"}
                </span>
                <div style={{ fontSize: "13px", color: "var(--text-muted)", marginTop: "2px" }}>
                  {inv.created_at ? new Date(inv.created_at).toLocaleString() : ""}
                </div>
              </div>
              <div style={{ fontSize: "20px", fontWeight: 600, fontFamily: "var(--font-display)" }}>
                {inv.trust_score !== null ? inv.trust_score : "—"}
              </div>
            </div>

            <p style={{ fontSize: "13px", color: "var(--text-muted)", lineHeight: 1.5, margin: "8px 0" }}>
              {inv.reasoning}
            </p>

            {inv.submitted_evidence && (
              <div className="mono" style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "8px" }}>
                {inv.submitted_evidence.till_number && `Till: ${inv.submitted_evidence.till_number}  `}
                {inv.submitted_evidence.phone_number && `Phone: ${inv.submitted_evidence.phone_number}`}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default HistoryPage;