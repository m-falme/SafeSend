# SafeSend — UX & Interface Plan

**Master spec:** `SAFESEND_System_Design.md` — this document does not override it.
**Relationship to the Implementation Guide:** this inserts three checkpoints (A, B, C) between Checkpoint 5 (complete) and Checkpoint 6 (Seller Verification). Nothing here changes the schema, the API contract, the investigation pipeline, or the sandbox-only payment boundary.

Every step below is sized to be finished and verified in one sitting. Each has a **Done when** you can check yourself in a browser.

---

## Why this exists

Checkpoint 5 made the app *fast*. It did not make it *usable on a phone*, and it did not make it feel calm. A review of the current code found four defects serious enough to block the product from being shown to a real user, plus a set of smaller polish gaps.

### Confirmed defects

| # | Defect | Evidence | Impact |
|---|---|---|---|
| 1 | **Most of the app is unreachable on a phone** | `App.jsx` — sidebar is `hidden … lg:flex`; the mobile bar contains only a logo and an "Investigate" button | Case Reports, Insights, Report a Seller and History have **no mobile entry point at all**. For a product aimed at Kenyan mobile buyers this is the single most serious problem in the codebase. |
| 2 | **Dark mode is half-wired** | `App.jsx` — `useState("light")` lives inside `AppShell`; `LandingPage` and `AuthPage` render outside it | The toggle resets on refresh, and the public landing page and login screen have no dark mode at all. A user in dark mode gets flashbanged the moment they hit `/`. |
| 3 | **A new report doesn't appear after submitting it** | `ReportPage.jsx` posts to `/report` but never calls `invalidate` | You submit a report, open Case Reports, and it isn't there for up to 60 seconds. The cache from Checkpoint 5 introduced this; `invalidate()` was built for exactly this case and is currently unused. |
| 4 | **The browser tab says "frontend"** | `index.html` — `<title>frontend`, no meta description | On a product whose entire value is *looking trustworthy*, the tab title is placeholder text. |

### Smaller gaps

- No `404` route — an unknown URL renders a blank white page.
- No visible keyboard focus ring, and the sidebar collapse / theme buttons have no accessible label.
- Google Fonts loaded via CSS `@import`, which is render-blocking and serial: the browser must fetch `index.css`, *then* discover the font stylesheet, *then* fetch the fonts. Costly on a slow mobile connection.
- One 385 KB JavaScript bundle (118 KB gzipped); every visitor to the landing page downloads the entire app.
- Form errors and successes are plain text with no consistent feedback pattern.
- The product's actual mission — free for buyers, community-funded, how verification works — is never stated in the UI.

---

## Checkpoint A — Make it work for everyone

Fixes the four defects above. No visual redesign yet; this is repair.

### Step A.1 — Mobile navigation

**Depends on:** nothing

Add a slide-in drawer to `AppShell` for screens below `lg`. Hamburger button in the existing mobile bar opens it; it contains the same `navItems` list as the desktop sidebar, plus the auth and theme controls. Close on navigation, on backdrop click, and on `Escape`. Lock body scroll while open.

**Done when:** on a 375 px-wide viewport, every one of the five nav destinations is reachable, and the drawer closes when you pick one.

### Step A.2 — One theme system, app-wide

**Depends on:** nothing

Create `src/context/ThemeContext.jsx`. Move the `.dark` class off `AppShell`'s inner div and onto `document.documentElement`. Persist the choice to `localStorage` under `safesend_theme`, and default to the OS preference (`prefers-color-scheme`) on first visit. Apply the stored theme in a small inline script in `index.html` so it lands before first paint. Expose the toggle in both the sidebar and `SiteHeader`.

**Done when:** dark mode survives a refresh, applies to `/`, `/auth` and `/app/*` alike, and there's no white flash on load.

> **Concept — flash of unstyled theme.** React only runs after its JavaScript downloads and executes. If the theme is applied in React, the browser paints the default light page first, then repaints dark — a visible white flash. A three-line script in `<head>` that reads `localStorage` and sets the class runs *before* the first paint, so there's nothing to correct.

### Step A.3 — Invalidate the cache after writes

**Depends on:** nothing

Call `invalidate("cases")` and `invalidate("insights")` from `ReportPage` after a successful `POST /report`, and `invalidate("trending")` too since a new report can change the rankings.

**Done when:** submitting a report and immediately opening Case Reports shows that report.

### Step A.4 — Page metadata and a 404

**Depends on:** nothing

Set a real `<title>` and `<meta name="description">` in `index.html`, plus `theme-color`. Add a catch-all `<Route path="*">` at both the top level and inside `AppShell`, rendering a plain "page not found" with a link home.

**Done when:** the tab reads as a real product, and `/nonsense` and `/app/nonsense` both render a useful page.

### Step A.5 — Keyboard and screen-reader baseline

**Depends on:** A.1

Add a visible `:focus-visible` ring in `index.css`. Add `aria-label` to every icon-only button (sidebar collapse, theme toggle, drawer open/close). Add a "skip to content" link as the first focusable element. Give the drawer `role="dialog"` and `aria-modal`.

**Done when:** you can `Tab` from the top of any page to the main content and see clearly where focus is at every stop.

**Checkpoint A commit:** `git commit -m "Fix mobile navigation, theme persistence, cache invalidation, and a11y baseline"`

---

## Checkpoint B — Make it feel instant

Checkpoint 5 cut redundant network calls. This cuts time-to-first-paint.

### Step B.1 — Split the bundle by route

**Depends on:** nothing

Convert the route imports in `App.jsx` to `React.lazy()` with a `<Suspense>` boundary rendering a skeleton. Keep `LandingPage` eagerly imported — it's the entry point, so lazy-loading it only adds a round trip.

**Done when:** `npm run build` reports several chunks instead of one, and the landing page's initial JavaScript is meaningfully smaller than 118 KB gzipped.

### Step B.2 — Fix font loading

**Depends on:** nothing

Remove the `@import` from `index.css`. Add `<link rel="preconnect">` to `fonts.googleapis.com` and `fonts.gstatic.com` plus the stylesheet `<link>` in `index.html`, with `display=swap`.

**Done when:** text is readable immediately on a throttled "Slow 4G" connection rather than invisible until fonts arrive.

> **Concept — why `@import` is the slow option.** Requests inside a CSS file can't start until that CSS file has been downloaded and parsed. A `<link>` in the HTML is discovered in the first few kilobytes of the document, so it starts immediately and downloads in parallel. Same font, roughly one round trip saved — which on a 3G connection is a real fraction of a second.

### Step B.3 — One feedback pattern

**Depends on:** nothing

Add a small toast system (`src/context/ToastContext.jsx` + a `Toast` component) with success/error variants, auto-dismiss, and `role="status"` so screen readers announce it. Replace the ad-hoc error paragraphs in `ReportPage`, `AuthPage` and `InvestigatePage`.

**Done when:** every success and failure in the app reports itself the same way.

### Step B.4 — Honest loading on the investigation

**Depends on:** nothing

`InvestigationReveal` currently plays four fixed animation stages regardless of what the backend is doing. Drive the stages off the real request instead, so a fast response isn't padded and a slow one doesn't finish its animation and then sit there.

**Done when:** the reveal animation ends when the response actually lands.

### Investigation latency — what actually makes it slow

The wait is not the frontend. `/analyze` loads **every** report from Postgres and sends the whole set to Gemma on every click (System Design §1 and §4). That is a deliberate tradeoff at small scale. It will get worse as the table grows. The animation above only makes the wait honest; it does not shorten it.

**Do not add a new database to fix this.** SafeSend already runs on Neon Postgres. The stack to grow into is:

| When | What to do | Stack |
|---|---|---|
| Now (tens–low hundreds of reports) | **SQL pre-filter.** If the buyer typed a till, phone, or handle, load matching reports first, plus a small recent/high-risk set, and send *that* to Gemma — not the whole table. Same FastAPI + Postgres. This conflicts with §4's "no filtering" line; treat it as a spec update, not a silent change. | Postgres (already have it) |
| Hundreds–thousands | **Retrieval-augmented generation (RAG).** Embed each report once, store the vector next to the row, retrieve the top ~20–50 most similar reports, then let Gemma reason over those. Gemma stays the investigator; retrieval only picks what it reads. | `pgvector` on Neon + Gemini embeddings (same API key family) |
| Not yet | A separate vector product (Pinecone, Weaviate), Elasticsearch, Redis, or a second model. Extra vendors for a problem Postgres can still hold. | — |

`pgvector` is an extension on the Postgres we already pay for. Embeddings turn a report into a list of numbers that mean "this is about this kind of scam"; similar reports land near each other, so lookup stays fast as the table grows. That is the point at which in-context "send everything" stops being viable, which §1 already flags.

**Checkpoint B commit:** `git commit -m "Route-level code splitting, faster fonts, unified toasts"`

---

## Checkpoint C — Make it calm and make the mission visible

Only after A and B. This is the part where the interface stops being merely functional.

### Step C.1 — Soften the risk palette

**Depends on:** nothing

The current `--danger` and `--critical` tokens are fully saturated reds. On a page where most cards are high-risk, the result is a wall of alarm — which is both stressful and counterproductive, because when everything shouts, nothing reads as urgent. Reduce chroma on the soft/background variants, keep full strength for text and icons only, and verify contrast stays at WCAG AA.

**Done when:** a Case Reports page full of high-risk cards reads as serious but not frantic, and every risk colour still passes contrast.

### Step C.2 — Consistent spacing and type scale

**Depends on:** nothing

Page paddings currently vary (`py-8`, `py-10`, `py-16`) and headings are re-declared per page. Define the scale once and apply it, ideally via a shared `PageHeader` component, since four pages already repeat the same title-plus-subtitle markup.

**Done when:** switching between pages produces no visible jump in where the heading sits.

### Step C.3 — Make every capability discoverable

**Depends on:** nothing

SafeSend can do more than its interface admits. Several capabilities are only reachable if you already know they exist:

| Capability | Currently reachable via | Gap |
|---|---|---|
| Seller profiles | Clicking a case card, or a search hit | No way to *browse* sellers. Case Reports lists **reports**, not sellers — a seller with six reports appears six times, and there's no directory. |
| Screenshot / OCR evidence | Scrolling to the bottom of the Investigate or Report form | A headline capability (System Design §5), invisible until you're already deep in a form. |
| Trending sellers | Landing page, and the ticker on Investigate | Fine, but nothing explains what "trending" means or why it's useful. |
| Investigation history | Sidebar item, only meaningful once logged in | A logged-out user is never told that signing in saves their investigations. |

Fixes: add a **Sellers directory** (grouped by seller with report counts, sortable, searchable — the missing counterpart to Case Reports); surface screenshot upload as a visible option rather than a buried field; add one line explaining what each surface is for; and give logged-out users a reason to sign in where history would appear.

Also fold in the standing framing required by System Design §10.3 — "here's what we found, the decision is yours" — and a short note on why checking is free for buyers, since verification payments arrive in Checkpoint 6 and the funding model shouldn't be a surprise.

**Done when:** every capability the backend supports has a visible entry point from the interface, and no feature requires prior knowledge to find.

> **Note:** a Sellers directory needs a `GET /sellers` list endpoint, which does not exist yet — `/sellers/{id}` is single-fetch only. That is a backend addition, so it must be added to System Design §6's API table when built.

### Step C.4 — Microcopy and empty-state pass

**Depends on:** C.3

Walk every screen for §9.2's plain-language rule. Give every empty state a next action rather than a dead end.

**Done when:** no screen can be reached that shows nothing and offers nothing to do.

**Checkpoint C commit:** `git commit -m "Calmer risk palette, consistent spacing, mission and microcopy"`

---

## Then: Checkpoint 6 (Seller Verification)

Unchanged from the Implementation Guide. Running A–C first means the verification UI — badges, the sandbox payment screen — gets built on a working mobile layout, a real theme system, and a settled visual language, instead of being retrofitted afterwards.

Two constraints from System Design §8.2 carry into that UI and are repeated here because they are easy to erode during a visual polish pass:

- The sandbox payment screen must be **unambiguously labelled as a sandbox**. Making the flow *feel* real and polished is the goal; making it *look like real money is moving* without saying otherwise is not.
- Approval stays **manual**. No auto-approve on callback.

---

## Deferred, deliberately

- **i18n re-integration** — Implementation Guide Checkpoint 7. Do it after C.4, not before: translating copy that's about to be rewritten wastes the work twice.
- **`API_BASE_URL` centralisation** — Guide Step 8.1. Independent of everything here.
- **A component library.** Not worth the dependency at this size; `PageHeader`, `Skeleton` and `Toast` cover the repetition that actually exists.
