import { BadgeCheck } from "lucide-react";

function IdentityBadge({ verified, listedName, compact = false }) {
  if (!verified) return null;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-teal-soft font-medium text-teal ring-1 ring-inset ring-teal/25 ${
        compact ? "px-1.5 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs"
      }`}
    >
      <BadgeCheck className={compact ? "size-3" : "size-3.5"} />
      Identity verified
      {!compact && listedName ? <span className="font-normal text-foreground/80">· {listedName}</span> : null}
    </span>
  );
}

export default IdentityBadge;
