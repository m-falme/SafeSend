import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Menu, ShieldCheck, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "./ThemeToggle";

const NAV = [
  { to: "/how-it-works", label: "How it works" },
  { to: "/app/sellers", label: "Sellers" },
  { to: "/app/cases", label: "Case Reports" },
  { to: "/app/insights", label: "Insights" },
  { to: "/app/report", label: "Report a Seller" },
];

function SiteHeader() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  // A resize up to the full nav should not leave the sheet open underneath.
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1280) setMenuOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 sm:gap-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex min-w-0 shrink-0 items-center gap-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <ShieldCheck className="size-4" />
          </span>
          <span className="truncate text-lg font-semibold text-foreground">
            Safe<span className="text-primary">Send</span>
          </span>
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-7 text-sm text-muted-foreground xl:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="whitespace-nowrap hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-3">
          <ThemeToggle
            showLabel={false}
            className="hidden rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground sm:inline-flex"
          />
          {!user && (
            <Link
              to="/auth"
              className="hidden whitespace-nowrap text-sm font-medium text-foreground hover:text-primary sm:inline"
            >
              Sign in
            </Link>
          )}
          <Link
            to="/app"
            className="whitespace-nowrap rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 sm:px-4"
          >
            <span className="sm:hidden">Check</span>
            <span className="hidden sm:inline">Check a seller</span>
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="public-nav"
            className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground xl:hidden"
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="public-nav"
          className="border-t border-border bg-background xl:hidden"
        >
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-3 sm:px-6 lg:px-8">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm text-foreground hover:bg-accent"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-1 flex items-center justify-between gap-3 border-t border-border px-3 pt-3 sm:hidden">
              <ThemeToggle
                showLabel
                className="flex items-center gap-2 text-sm text-foreground"
              />
              {!user && (
                <Link
                  to="/auth"
                  onClick={() => setMenuOpen(false)}
                  className="text-sm font-medium text-primary"
                >
                  Sign in
                </Link>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}

export default SiteHeader;
