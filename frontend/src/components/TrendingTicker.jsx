import { Link } from "react-router-dom";
import { TrendingUp } from "lucide-react";
import { useCachedFetch } from "../hooks/useCachedFetch";
import IdentityBadge from "./IdentityBadge";
import { API_BASE_URL } from "../lib/api";

function TrendingTicker() {
  const { data } = useCachedFetch("trending", `${API_BASE_URL}/trending`);
  const items = data || [];

  if (items.length === 0) return null;

  const loopItems = [...items, ...items];

  return (
    <div className="flex items-center gap-3 overflow-hidden border-b border-border bg-card py-2.5 pl-4">
      <p className="shrink-0 text-xs font-medium text-muted-foreground">
        Most reported lately
        <span className="sr-only">
          — sellers with the most new community reports. Open one to see why.
        </span>
      </p>
      <div className="min-w-0 flex-1 overflow-hidden">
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
              <IdentityBadge verified={item.is_verified} listedName={item.listed_name} compact />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default TrendingTicker;
