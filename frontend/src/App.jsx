import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import { useState } from "react";
import {
  Search,
  FolderOpen,
  BarChart3,
  Flag,
  Clock,
  Menu,
  Sun,
  Moon,
  ShieldCheck,
} from "lucide-react";
import "./index.css";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { DataCacheProvider } from "./context/DataCacheContext";
import LandingPage from "./pages/LandingPage";
import InvestigatePage from "./pages/InvestigatePage";
import CaseReportsPage from "./pages/CaseReportsPage";
import InsightsPage from "./pages/InsightsPage";
import ReportPage from "./pages/ReportPage";
import AuthPage from "./pages/AuthPage";
import HistoryPage from "./pages/HistoryPage";
import SellerProfilePage from "./pages/SellerProfilePage";

function App() {
  return (
    <AuthProvider>
      <DataCacheProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/app/*" element={<AppShell />} />
          </Routes>
        </BrowserRouter>
      </DataCacheProvider>
    </AuthProvider>
  );
}

const navItems = [
  { to: "/app", label: "Investigate", icon: Search },
  { to: "/app/cases", label: "Case Reports", icon: FolderOpen },
  { to: "/app/insights", label: "Insights", icon: BarChart3 },
  { to: "/app/report", label: "Report a Seller", icon: Flag },
  { to: "/app/history", label: "History", icon: Clock },
];

function AppShell() {
  const [theme, setTheme] = useState("light");
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  return (
    <div className={theme === "dark" ? "dark" : ""}>
      <div className="flex min-h-dvh bg-background">
        <aside
          className={`sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-sidebar-border bg-sidebar px-4 py-5 lg:flex transition-all ${
            collapsed ? "w-20" : "w-64"
          }`}
        >
          <div className="flex items-center justify-between px-1">
            {!collapsed && (
              <NavLink to="/" className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <ShieldCheck className="size-4" />
                </span>
                <span className="text-lg font-semibold text-foreground">
                  Safe<span className="text-primary">Send</span>
                </span>
              </NavLink>
            )}
            {collapsed && (
              <NavLink to="/" className="mx-auto flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <ShieldCheck className="size-4" />
              </NavLink>
            )}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <Menu className="size-4" />
            </button>
          </div>

          <nav className="mt-8 flex flex-1 flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/app"}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                    } ${collapsed ? "justify-center" : ""}`
                  }
                  title={collapsed ? item.label : undefined}
                >
                  <Icon className="size-4 shrink-0" />
                  {!collapsed && item.label}
                </NavLink>
              );
            })}
          </nav>

          <div className="flex flex-col gap-2">
            {user ? (
              <div className={`flex items-center gap-2 rounded-lg px-2 py-2 ${collapsed ? "justify-center" : "justify-between"}`}>
                {!collapsed && <span className="truncate text-xs text-muted-foreground">{user.email}</span>}
                <button onClick={logout} className="shrink-0 text-xs font-medium text-primary hover:underline">
                  {collapsed ? "⎋" : "Log out"}
                </button>
              </div>
            ) : (
              <NavLink
                to="/auth"
                className="flex items-center justify-center rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
              >
                {collapsed ? "→" : "Log in"}
              </NavLink>
            )}

            <button
              onClick={toggleTheme}
              className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-foreground hover:bg-accent"
            >
              {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
              {!collapsed && <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>}
            </button>

            {!collapsed && (
              <div className="rounded-xl border border-sidebar-border bg-card p-3">
                <p className="text-xs font-medium text-foreground">SafeSend Kenya</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  Built with Gemma 4 to help Kenyans verify sellers before sending money.
                </p>
              </div>
            )}
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center justify-between border-b border-border px-5 py-3 lg:hidden">
            <NavLink to="/" className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <ShieldCheck className="size-4" />
              </span>
              <span className="font-semibold text-foreground">
                Safe<span className="text-primary">Send</span>
              </span>
            </NavLink>
            <NavLink to="/app" className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground">
              <Search className="size-4" />
              Investigate
            </NavLink>
          </div>

          <main className="flex-1 overflow-y-auto">
            <Routes>
              <Route index element={<InvestigatePage />} />
              <Route path="cases" element={<CaseReportsPage />} />
              <Route path="insights" element={<InsightsPage />} />
              <Route path="report" element={<ReportPage />} />
              <Route path="history" element={<HistoryPage />} />
              <Route path="sellers/:sellerId" element={<SellerProfilePage />} />
            </Routes>
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;