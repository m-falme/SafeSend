import { Link } from "react-router-dom";

function Article({ kicker, title, lede, children }) {
  return (
    <article className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-12 md:py-16">
      {kicker && (
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{kicker}</p>
      )}
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">{title}</h1>
      {lede && <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{lede}</p>}
      <div className="mt-10 space-y-8 text-[0.95rem] leading-relaxed text-foreground">{children}</div>
    </article>
  );
}

function Section({ title, children }) {
  return (
    <section>
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      <div className="mt-2 space-y-3 text-muted-foreground">{children}</div>
    </section>
  );
}

function CheckCta({ to = "/app", label = "Check a seller" }) {
  return (
    <p className="pt-2">
      <Link
        to={to}
        className="inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
      >
        {label}
      </Link>
    </p>
  );
}

export { Article, Section, CheckCta };
