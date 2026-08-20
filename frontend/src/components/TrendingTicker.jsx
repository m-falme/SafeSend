import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

function TrendingTicker() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/trending")
      .then((res) => setItems(res.data))
      .catch((err) => console.error(err));
  }, []);

  if (items.length === 0) return null;

  const loopItems = [...items, ...items];

  return (
    <div
      style={{
        overflow: "hidden",
        borderBottom: "1px solid var(--border)",
        background: "var(--surface)",
        padding: "10px 0",
      }}
    >
      <div
        style={{
          display: "flex",
          gap: "12px",
          width: "max-content",
          animation: "ticker-scroll 40s linear infinite",
        }}
      >
        {loopItems.map((item, i) => (
          <Link
            key={`${item.id}-${i}`}
            to={`/sellers/${item.id}`}
            className="mono"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "6px 14px",
              background: "var(--bg)",
              border: "1px solid var(--border)",
              borderRadius: "999px",
              fontSize: "12px",
              color: "var(--text)",
              textDecoration: "none",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            <span
              style={{
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                background: "var(--risk)",
                display: "inline-block",
              }}
            />
            {item.business_name || "Unknown"} · Till {item.till_number || "N/A"}
            <span style={{ color: "var(--text-muted)" }}>{item.report_count} reports</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default TrendingTicker;