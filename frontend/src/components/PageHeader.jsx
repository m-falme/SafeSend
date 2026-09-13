const WIDTHS = {
  "5xl": "max-w-5xl",
  "4xl": "max-w-4xl",
  "3xl": "max-w-3xl",
  "2xl": "max-w-2xl",
  xl: "max-w-xl",
};

/**
 * Shared app-page chrome. Same padding on every /app screen so the heading
 * does not jump when you switch Case Reports → Insights → History.
 */
export function PageShell({ children, width = "5xl", className = "" }) {
  return (
    <div className={`mx-auto w-full ${WIDTHS[width]} px-4 py-6 sm:px-6 sm:py-8 lg:px-8 ${className}`.trim()}>
      {children}
    </div>
  );
}

export function PageHeader({ title, subtitle, kicker }) {
  return (
    <header>
      {kicker && (
        <div className="text-sm font-medium text-muted-foreground">{kicker}</div>
      )}
      <h1 className={`text-2xl font-semibold tracking-tight text-foreground ${kicker ? "mt-2" : ""}`}>
        {title}
      </h1>
      {subtitle && <div className="mt-1 text-muted-foreground">{subtitle}</div>}
    </header>
  );
}
