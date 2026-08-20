import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import { useState } from "react";
import "./index.css";
import { AuthProvider, useAuth } from "./context/AuthContext";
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
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AuthProvider>
  );
}

function AppShell() {
  const [theme, setTheme] = useState("dark");
  const [collapsed, setCollapsed] = useState(false);
  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");
  const { user, logout } = useAuth();

  return (
    <div data-theme={theme} style={{ display: "flex", minHeight: "100vh", background: "var(--bg)" }}>
      <aside
        style={{
          width: collapsed ? "72px" : "240px",
          flexShrink: 0,
          borderRight: "1px solid var(--border)",
          padding: "20px 16px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          transition: "width 0.2s ease",
          overflow: "hidden",
        }}
      >
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: collapsed ? "center" : "space-between",
              padding: "8px 8px 24px",
              gap: "8px",
            }}
          >
            {!collapsed && (
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <Logo />
                <div>
                  <div style={{ fontWeight: 700, fontSize: "15px", whiteSpace: "nowrap" }}>SafeSend</div>
                  <div className="mono" style={{ fontSize: "10px", color: "var(--text-muted)", letterSpacing: "0.05em" }}>
                    KENYA
                  </div>
                </div>
              </div>
            )}
            {collapsed && <Logo />}

            <button
              onClick={() => setCollapsed(!collapsed)}
              aria-label="Toggle sidebar"
              style={{
                background: "transparent",
                border: "1px solid var(--border)",
                borderRadius: "6px",
                width: "28px",
                height: "28px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--text)",
                flexShrink: 0,
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
          </div>

          <nav style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <NavItem to="/" collapsed={collapsed} icon={<SearchIcon />}>Investigate</NavItem>
            <NavItem to="/cases" collapsed={collapsed} icon={<FolderIcon />}>Case Reports</NavItem>
            <NavItem to="/insights" collapsed={collapsed} icon={<ChartIcon />}>Insights</NavItem>
            <NavItem to="/report" collapsed={collapsed} icon={<FlagIcon />}>Report a Seller</NavItem>
            <NavItem to="/history" collapsed={collapsed} icon={<ClockIcon />}>History</NavItem>
          </nav>
        </div>

        <div>
          {user ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: collapsed ? "center" : "space-between",
                padding: "8px 4px",
                marginBottom: "8px",
                fontSize: "12px",
                color: "var(--text-muted)",
              }}
            >
              {!collapsed && (
                <span className="mono" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "140px" }}>
                  {user.email}
                </span>
              )}
              <button
                onClick={logout}
                title="Log out"
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--text-muted)",
                  cursor: "pointer",
                  fontSize: "12px",
                  flexShrink: 0,
                }}
              >
                {collapsed ? "⎋" : "Log out"}
              </button>
            </div>
          ) : (
            <NavLink
              to="/auth"
              style={{
                display: "block",
                textAlign: collapsed ? "center" : "left",
                background: "var(--amber)",
                color: "#0B0D10",
                borderRadius: "8px",
                padding: "10px 12px",
                fontSize: "13px",
                fontWeight: 600,
                textDecoration: "none",
                marginBottom: "12px",
              }}
            >
              {collapsed ? "→" : "Log in"}
            </NavLink>
          )}

          <button
            onClick={toggleTheme}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: collapsed ? "center" : "flex-start",
              gap: "8px",
              width: "100%",
              background: "transparent",
              border: "1px solid var(--border)",
              color: "var(--text)",
              borderRadius: "8px",
              padding: "10px 12px",
              fontSize: "13px",
              marginBottom: "12px",
              whiteSpace: "nowrap",
            }}
          >
            {theme === "dark" ? "☀" : "☾"}
            {!collapsed && <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>}
          </button>

          {!collapsed && (
            <div
              style={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                padding: "12px",
                fontSize: "12px",
                color: "var(--text-muted)",
              }}
            >
              Built with <strong style={{ color: "var(--text)" }}>Gemma 4</strong> to help
              Kenyans verify sellers before sending money.
            </div>
          )}
        </div>
      </aside>

      <main style={{ flex: 1, overflowY: "auto" }}>
        <Routes>
          <Route path="/" element={<InvestigatePage />} />
          <Route path="/cases" element={<CaseReportsPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/report" element={<ReportPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/sellers/:sellerId" element={<SellerProfilePage />} />
        </Routes>
      </main>
    </div>
  );
}

function Logo() {
  return (
    <div
      style={{
        width: "34px",
        height: "34px",
        borderRadius: "8px",
        background: "var(--amber)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 700,
        color: "#0B0D10",
        flexShrink: 0,
      }}
    >
      S
    </div>
  );
}

function NavItem({ to, children, collapsed, icon }) {
  return (
    <NavLink
      to={to}
      title={collapsed ? children : undefined}
      style={({ isActive }) => ({
        display: "flex",
        alignItems: "center",
        gap: "10px",
        justifyContent: collapsed ? "center" : "flex-start",
        padding: "10px 12px",
        borderRadius: "8px",
        fontSize: "14px",
        textDecoration: "none",
        color: isActive ? "var(--amber)" : "var(--text)",
        background: isActive ? "var(--surface)" : "transparent",
        whiteSpace: "nowrap",
      })}
    >
      <span style={{ display: "flex", flexShrink: 0 }}>{icon}</span>
      {!collapsed && <span>{children}</span>}
    </NavLink>
  );
}

function SearchIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function FolderIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}

function FlagIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      <line x1="4" y1="22" x2="4" y2="15" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 16 14" />
    </svg>
  );
}

export default App;