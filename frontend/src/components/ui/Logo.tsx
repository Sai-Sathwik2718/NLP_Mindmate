import React from "react";
import { Link } from "react-router-dom";

/** Brand mark: a soft heart-in-leaf glyph on a lavender tile. */
export const LogoMark: React.FC<{ className?: string }> = ({ className = "h-9 w-9" }) => (
  <span className={`flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-soft ${className}`} aria-hidden>
    <svg viewBox="0 0 24 24" className="h-[58%] w-[58%]" fill="none">
      <path d="M12 20s-7-4.35-7-9.5A4 4 0 0 1 12 8a4 4 0 0 1 7 2.5C19 15.65 12 20 12 20Z" fill="currentColor" />
      <path d="M12 8c0-2.2 1.3-4 3.5-4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity=".75" />
    </svg>
  </span>
);

export const Logo: React.FC<{ to?: string; className?: string; subtitle?: boolean }> = ({ to = "/", className = "", subtitle = false }) => (
  <Link to={to} className={`group inline-flex items-center gap-2.5 rounded-lg ${className}`} aria-label="MindMate AI home">
    <LogoMark />
    <span className="flex flex-col leading-none">
      <span className="text-[15px] font-bold tracking-tight text-ink">
        MindMate<span className="text-brand-600 dark:text-brand-400"> AI</span>
      </span>
      {subtitle && <span className="mt-1 text-[11px] font-medium text-ink-subtle">Student wellness</span>}
    </span>
  </Link>
);
