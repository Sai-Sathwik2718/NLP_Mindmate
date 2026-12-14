import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { FullPageSpinner } from "../ui";
import { MobileSidebar, Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

/** Authenticated application frame: sidebar + topbar + scrollable content. */
export const AppShell: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const mainRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();

  // Reset scroll position when moving between pages
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="flex h-dvh overflow-hidden bg-canvas">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:shadow-lift">
        Skip to content
      </a>
      <Sidebar />
      <MobileSidebar open={menuOpen} onClose={closeMenu} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenMenu={() => setMenuOpen(true)} />
        <main id="main" ref={mainRef} className="flex min-h-0 flex-1 flex-col overflow-y-auto scrollbar-thin">
          <Suspense fallback={<FullPageSpinner />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
};

/** Standard padded, width-constrained page body. */
export const PageContainer: React.FC<{ children: React.ReactNode; className?: string; wide?: boolean }> = ({ children, className = "", wide = false }) => (
  <div className={`mx-auto w-full ${wide ? "max-w-7xl" : "max-w-6xl"} px-4 py-6 sm:px-6 sm:py-8 lg:px-8 animate-fade-in ${className}`}>{children}</div>
);
