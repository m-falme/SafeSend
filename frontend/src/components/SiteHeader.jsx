import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "./ThemeToggle";

function SiteHeader() {
  const { user } = useAuth();

  return (
    <header className="border-b border-border">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <ShieldCheck className="size-4" />
          </span>
          <span className="text-lg font-semibold text-foreground">
            Safe<span className="text-primary">Send</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          <Link to="/how-it-works" className="hover:text-foreground">How it works</Link>
          <Link to="/app/cases" className="hover:text-foreground">Case Reports</Link>
          <Link to="/app/insights" className="hover:text-foreground">Insights</Link>
          <Link to="/app/report" className="hover:text-foreground">Report a Seller</Link>
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle
            showLabel={false}
            className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground"
          />
          {!user && (
            <Link to="/auth" className="text-sm font-medium text-foreground hover:text-primary">
              Sign in
            </Link>
          )}
          <Link
            to="/app"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Check a seller
          </Link>
        </div>
      </div>
    </header>
  );
}

export default SiteHeader;