import { Link } from "react-router-dom";
import { TrendingUp } from "lucide-react";
import { useCachedFetch } from "../hooks/useCachedFetch";

function TrendingTicker() {
  const { data } = useCachedFetch("trending", "http://127.0.0.1:8000/trending");
  const items = data || [];

  if (items.length === 0) return null;

  const loopItems = [...items, ...items];

  return (
    <div className="overflow-hidden border-b border-border bg-card py-2.5">
      <div className="flex w-max animate-[ticker-scroll_40s_linear_infinite] gap-3">
        {loopItems.map((item, i) => (
          <Link
            key={`${item.id}-${i}`}
            to={`/app/sellers/${item.id}`}
            className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-border bg-background px-3.5 py-1.5 text-xs text-foreground hover:border-primary/40"
          >
            <TrendingUp className="size-3.5 text-primary" />
            {item.business_name || "Unknown"} · Till {item.till_number || "N/A"}
            <span className="text-muted-foreground">{item.report_count} reports</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default TrendingTicker;