import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Search } from "lucide-react";
import IdentityBadge from "./IdentityBadge";
import { API_BASE_URL } from "../lib/api";

function SearchBar({ placeholder = "Search by name, till number, phone, or handle", maxWidth = "480px" }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    const controller = new AbortController();
    const timer = setTimeout(() => {
      axios
        .get(`${API_BASE_URL}/search?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
          timeout: 8000,
        })
        .then((res) => setResults(res.data))
        .catch((err) => {
          if (axios.isCancel(err) || err.code === "ERR_CANCELED") return;
          console.error(err);
          setResults([]);
        })
        .finally(() => setSearching(false));
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return (
    <div className="relative" style={{ maxWidth }}>
      <div className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-3.5 py-2.5 shadow-sm">
        <Search className="size-5 shrink-0 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="h-6 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>

      {query.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-10 max-h-72 overflow-y-auto rounded-xl border border-border bg-card shadow-lg">
          {searching && <div className="p-3 text-sm text-muted-foreground">Searching...</div>}
          {!searching && results.length === 0 && (
            <div className="p-3 text-sm text-muted-foreground">No matches found.</div>
          )}
          {!searching &&
            results.map((s) => (
              <Link
                key={s.id}
                to={`/app/sellers/${s.id}`}
                onClick={() => setQuery("")}
                className="block border-b border-border px-3.5 py-2.5 last:border-b-0 hover:bg-accent"
              >
                <div className="flex items-center gap-2">
                  <div className="text-sm font-medium text-foreground">{s.business_name || "Unknown"}</div>
                  <IdentityBadge verified={s.is_verified} listedName={s.listed_name} compact />
                </div>
                <div className="font-mono text-xs text-muted-foreground">
                  Till {s.till_number || "N/A"} · {s.report_count} report{s.report_count !== 1 ? "s" : ""}
                  {s.is_verified && s.listed_name ? ` · ${s.listed_name}` : ""}
                </div>
              </Link>
            ))}
        </div>
      )}
    </div>
  );
}

export default SearchBar;
