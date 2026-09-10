import { Link } from "react-router-dom";
import { SearchX } from "lucide-react";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";

function NotFoundBody() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center px-5 py-20 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <SearchX className="size-7" />
      </span>
      <h1 className="mt-5 text-2xl font-semibold tracking-tight text-foreground">
        We couldn't find that page
      </h1>
      <p className="mt-2 leading-relaxed text-muted-foreground">
        The link may be out of date, or the page may have moved. You can still check a seller from
        here.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/app"
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Check a seller
        </Link>
        <Link
          to="/"
          className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-accent"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}

/**
 * `withChrome` adds the public header and footer, for unknown URLs outside
 * /app. Inside the app shell the sidebar is already present, so the bare body
 * is enough.
 */
function NotFoundPage({ withChrome = false }) {
  if (!withChrome) return <NotFoundBody />;

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <NotFoundBody />
      </main>
      <SiteFooter />
    </div>
  );
}

export default NotFoundPage;
