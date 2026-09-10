import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";

function PublicLayout({ children }) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

export default PublicLayout;
