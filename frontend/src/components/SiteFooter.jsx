import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Check a seller", to: "/app" },
      { label: "Report a seller", to: "/app/report" },
      { label: "Sellers", to: "/app/sellers" },
      { label: "Case reports", to: "/app/cases" },
      { label: "Insights", to: "/app/insights" },
    ],
  },
  {
    title: "Learn",
    links: [
      { label: "How it works", to: "/how-it-works" },
      { label: "Staying safe online", to: "/staying-safe" },
      { label: "Understanding risk", to: "/understanding-risk" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", to: "/about" },
      { label: "Contact", to: "/contact" },
    ],
  },
];

function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 sm:py-12 lg:grid-cols-4 lg:px-8">
        <div className="sm:col-span-2 md:col-span-1">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShieldCheck className="size-4" />
            </span>
            <span className="text-lg font-semibold text-foreground">
              Safe<span className="text-primary">Send</span>
            </span>
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Helping Kenyans check who they're dealing with before sending money.
          </p>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <h3 className="text-sm font-semibold text-foreground">{col.title}</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
              {col.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="hover:text-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>SafeSend is an informational tool. It supports your judgement — it does not decide for you.</p>
          <p>© 2026 SafeSend Kenya.</p>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
