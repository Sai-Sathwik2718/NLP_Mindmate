import React from "react";
import { NavLink } from "react-router-dom";
import { LifeBuoy, X } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { Logo } from "../ui";
import { NAV_GROUPS } from "./navigation";

interface SidebarProps {
  onNavigate?: () => void;
  onClose?: () => void;
}

export const SidebarContent: React.FC<SidebarProps> = ({ onNavigate, onClose }) => {
  const { user } = useApp();
  const isAdmin = user?.role === "admin";

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center justify-between px-5">
        <Logo to="/dashboard" subtitle />
        {onClose && (
          <button onClick={onClose} className="rounded-lg p-2 text-ink-muted hover:bg-surface-muted hover:text-ink" aria-label="Close navigation">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4 scrollbar-thin" aria-label="Main">
        {NAV_GROUPS.map((group) => {
          const items = group.items.filter((i) => !i.adminOnly || isAdmin);
          if (!items.length) return null;
          return (
            <div key={group.label}>
              <p className="eyebrow mb-2 px-3">{group.label}</p>
              <ul className="space-y-0.5">
                {items.map(({ to, label, icon: Icon }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        `group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-brand-50 text-brand-700 dark:bg-brand-400/10 dark:text-brand-200"
                            : "text-ink-muted hover:bg-surface-muted hover:text-ink"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon className={`h-[18px] w-[18px] shrink-0 ${isActive ? "text-brand-600 dark:text-brand-300" : "text-ink-subtle group-hover:text-ink-muted"}`} />
                          {label}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="m-3 rounded-2xl border border-line bg-surface-muted p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <LifeBuoy className="h-4 w-4 text-brand-600 dark:text-brand-300" />
          Need urgent help?
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
          MindMate is not an emergency service. If you're in crisis, contact local emergency services or a trusted person right away.
        </p>
      </div>
    </div>
  );
};

/** Persistent desktop sidebar */
export const Sidebar: React.FC = () => (
  <aside className="hidden w-[260px] shrink-0 border-r border-line bg-surface lg:block">
    <SidebarContent />
  </aside>
);

/** Slide-in drawer for tablet & mobile */
export const MobileSidebar: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
      <div className="absolute inset-0 bg-ink/30 backdrop-blur-[2px] animate-fade-in" onClick={onClose} />
      <div className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] border-r border-line bg-surface shadow-lift animate-slide-in-left">
        <SidebarContent onNavigate={onClose} onClose={onClose} />
      </div>
    </div>
  );
};
