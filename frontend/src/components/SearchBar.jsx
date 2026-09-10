import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Search } from "lucide-react";

function SearchBar({ placeholder = "Search by name, till number, phone, or handle", maxWidth = "480px" }) {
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
    <div className="relative" style={{ maxWidth }}>
      {/* The input clears its own outline, so the ring lives on the wrapper
          via focus-within — otherwise tabbing here shows no focus at all. */}
      <div className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-3.5 py-2.5 shadow-sm focus-within:ring-2 focus-within:ring-ring/50">
        <Search className="size-5 shrink-0 text-muted-foreground" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="h-6 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        {query.trim().length >= 2 && !searching
          ? `${results.length} ${results.length === 1 ? "match" : "matches"} found`
          : ""}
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
                <div className="text-sm font-medium text-foreground">{s.business_name || "Unknown"}</div>
                <div className="font-mono text-xs text-muted-foreground">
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