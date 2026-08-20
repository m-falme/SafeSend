import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

function SearchBar({ placeholder = "Search by till, phone, handle, or business name", maxWidth = "400px" }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    setSearching(true);
    const timer = setTimeout(() => {
      axios
        .get(`http://127.0.0.1:8000/search?q=${encodeURIComponent(query)}`)
        .then((res) => setResults(res.data))
        .catch((err) => console.error(err))
        .finally(() => setSearching(false));
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div style={{ position: "relative", maxWidth }}>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        style={{ width: "100%" }}
      />

      {query.trim().length >= 2 && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            left: 0,
            right: 0,
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: "8px",
            overflow: "hidden",
            zIndex: 10,
            maxHeight: "280px",
            overflowY: "auto",
          }}
        >
          {searching && (
            <div style={{ padding: "12px", fontSize: "13px", color: "var(--text-muted)" }}>
              Searching...
            </div>
          )}
          {!searching && results.length === 0 && (
            <div style={{ padding: "12px", fontSize: "13px", color: "var(--text-muted)" }}>
              No matches found.
            </div>
          )}
          {!searching &&
            results.map((s) => (
              <Link
                key={s.id}
                to={`/sellers/${s.id}`}
                onClick={() => setQuery("")}
                style={{
                  display: "block",
                  padding: "10px 12px",
                  textDecoration: "none",
                  color: "var(--text)",
                  borderBottom: "1px solid var(--border)",
                }}
              >
                <div style={{ fontSize: "13px", fontWeight: 600 }}>{s.business_name || "Unknown"}</div>
                <div className="mono" style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                  Till {s.till_number || "N/A"} · {s.report_count} report{s.report_count !== 1 ? "s" : ""}
                </div>
              </Link>
            ))}
        </div>
      )}
    </div>
  );
}

export default SearchBar;