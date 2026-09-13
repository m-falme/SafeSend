import { Link } from "react-router-dom";

function EmptyState({ title, body, actionTo, actionLabel, onAction }) {
  return (
    <div className="mt-8 rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center">
      <p className="font-semibold text-foreground">{title}</p>
      {body && <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">{body}</p>}
      {actionTo && actionLabel && (
        <Link
          to={actionTo}
          className="mt-5 inline-flex rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          {actionLabel}
        </Link>
      )}
      {onAction && actionLabel && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export default EmptyState;
