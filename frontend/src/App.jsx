import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import { useState, useEffect, useCallback, lazy, Suspense } from "react";
import {
  Search,
  FolderOpen,
  BarChart3,
  Flag,
  Clock,
  Store,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";
import "./index.css";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { DataCacheProvider } from "./context/DataCacheContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import { useScrollLock } from "./hooks/useScrollLock";
import ThemeToggle from "./components/ThemeToggle";
import SkipLink from "./components/SkipLink";
import PageFallback from "./components/PageFallback";
import RouteErrorBoundary from "./components/RouteErrorBoundary";
import LandingPage from "./pages/LandingPage";

const InvestigatePage = lazy(() => import("./pages/InvestigatePage"));
const CaseReportsPage = lazy(() => import("./pages/CaseReportsPage"));
const InsightsPage = lazy(() => import("./pages/InsightsPage"));
const ReportPage = lazy(() => import("./pages/ReportPage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const HistoryPage = lazy(() => import("./pages/HistoryPage"));
const SellerProfilePage = lazy(() => import("./pages/SellerProfilePage"));
const SellersPage = lazy(() => import("./pages/SellersPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const HowItWorksPage = lazy(() => import("./pages/HowItWorksPage"));
const SafetyPage = lazy(() => import("./pages/SafetyPage"));
const RiskPage = lazy(() => import("./pages/RiskPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const ReviewVerificationsPage = lazy(() => import("./pages/ReviewVerificationsPage"));

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <DataCacheProvider>
            <BrowserRouter>
              <SkipLink />
              <Suspense fallback={<PageFallback />}>
                <RouteErrorBoundary>
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/how-it-works" element={<HowItWorksPage />} />
                  <Route path="/staying-safe" element={<SafetyPage />} />
                  <Route path="/understanding-risk" element={<RiskPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/auth" element={<AuthPage />} />
                  <Route path="/app/*" element={<AppShell />} />
                  <Route path="*" element={<NotFoundPage withChrome />} />
                </Routes>
                </RouteErrorBoundary>
              </Suspense>
            </BrowserRouter>
          </DataCacheProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

const navItems = [
  { to: "/app", label: "Investigate", icon: Search },
  { to: "/app/sellers", label: "Sellers", icon: Store },
  { to: "/app/cases", label: "Case Reports", icon: FolderOpen },
  { to: "/app/insights", label: "Insights", icon: BarChart3 },
  { to: "/app/report", label: "Report a Seller", icon: Flag },
  { to: "/app/history", label: "History", icon: Clock },
];

function BrandMark({ collapsed = false, onNavigate }) {
  return (
    <NavLink
      to="/"
      onClick={onNavigate}
      className={`flex items-center gap-2 ${collapsed ? "mx-auto" : ""}`}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <ShieldCheck className="size-4" />
      </span>
      {!collapsed && (
        <span className="text-lg font-semibold text-foreground">
          Safe<span className="text-primary">Send</span>
        </span>
      )}
    </NavLink>
  );
}

function NavList({ collapsed = false, onNavigate }) {
  return (
    <nav className="mt-8 flex flex-1 flex-col gap-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/app"}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
              } ${collapsed ? "justify-center" : ""}`
            }
            aria-label={collapsed ? item.label : undefined}
            title={collapsed ? item.label : undefined}
          >
            <Icon className="size-4 shrink-0" />
            {!collapsed && item.label}
          </NavLink>
        );
      })}
    </nav>
  );
}

function SidebarControls({ collapsed = false, onNavigate }) {
  const { user, logout } = useAuth();

  return (
    <div className="flex flex-col gap-2">
      {user ? (
        <div
          className={`flex items-center gap-2 rounded-lg px-2 py-2 ${
            collapsed ? "justify-center" : "justify-between"
          }`}
        >
          {!collapsed && (
            <span className="truncate text-xs text-muted-foreground">{user.email}</span>
          )}
          <button
            onClick={() => {
              logout();
              onNavigate?.();
            }}
            aria-label="Log out"
            className="shrink-0 text-xs font-medium text-primary hover:underline"
          >
            {collapsed ? "⎋" : "Log out"}
          </button>
        </div>
      ) : (
        <NavLink
          to="/auth"
          onClick={onNavigate}
          aria-label="Log in"
          className="flex items-center justify-center rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          {collapsed ? "→" : "Log in"}
        </NavLink>
      )}

      <ThemeToggle
        showLabel={!collapsed}
        className={`flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-foreground hover:bg-accent ${
          collapsed ? "justify-center" : ""
        }`}
      />

      {!collapsed && (
        <div className="rounded-xl border border-sidebar-border bg-card p-3">
          <p className="text-xs font-medium text-foreground">SafeSend Kenya</p>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            Built with Gemma 4 to help Kenyans verify sellers before sending money.
          </p>
        </div>
      )}
    </div>
  );
}

function MobileNavDrawer({ open, onClose }) {
  useScrollLock(open);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div
        onClick={onClose}
        aria-hidden="true"
        className="absolute inset-0 bg-foreground/40 animate-[fade-in_150ms_ease-out]"
      />

      <div
        id="mobile-nav"
        role="dialog"
        aria-modal="true"
        aria-label="Main navigation"
        className="relative flex h-full w-72 max-w-[85vw] flex-col border-r border-sidebar-border bg-sidebar px-4 py-5 animate-[drawer-in_200ms_ease-out]"
      >
        <div className="flex items-center justify-between px-1">
          <BrandMark onNavigate={onClose} />
          <button
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <NavList onNavigate={onClose} />
        <SidebarControls onNavigate={onClose} />
      </div>
    </div>
  );
}

function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Stable identity, so the drawer's Escape listener isn't torn down and
  // rebuilt on every parent render.
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  return (
    <div className="flex min-h-dvh bg-background">
        <aside
          className={`sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-sidebar-border bg-sidebar px-4 py-5 lg:flex transition-all ${
            collapsed ? "w-20" : "w-64"
          }`}
        >
          <div className="flex items-center justify-between px-1">
            <BrandMark collapsed={collapsed} />
            <button
              onClick={() => setCollapsed(!collapsed)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <Menu className="size-4" />
            </button>
          </div>

          <NavList collapsed={collapsed} />
          <SidebarControls collapsed={collapsed} />
        </aside>

        <MobileNavDrawer open={drawerOpen} onClose={closeDrawer} />

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-background px-4 py-3 sm:px-5 lg:hidden">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation"
                aria-expanded={drawerOpen}
                aria-controls="mobile-nav"
                className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <Menu className="size-5" />
              </button>
              <BrandMark />
            </div>

            <NavLink
              to="/app"
              end
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"
            >
              <Search className="size-4" />
              Investigate
            </NavLink>
          </div>

          <main id="main-content" tabIndex={-1} className="flex-1 overflow-y-auto outline-none">
            <Suspense fallback={<PageFallback />}>
              <RouteErrorBoundary>
                <Routes>
                  <Route index element={<InvestigatePage />} />
                  <Route path="sellers" element={<SellersPage />} />
                  <Route path="cases" element={<CaseReportsPage />} />
                  <Route path="insights" element={<InsightsPage />} />
                  <Route path="report" element={<ReportPage />} />
                  <Route path="history" element={<HistoryPage />} />
                  <Route path="sellers/:sellerId" element={<SellerProfilePage />} />
                  <Route path="review-verifications" element={<ReviewVerificationsPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </RouteErrorBoundary>
            </Suspense>
          </main>
        </div>
    </div>
  );
}

export default App;
