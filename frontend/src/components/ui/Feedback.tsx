import React from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

type Tone = "success" | "error" | "info" | "warning";

const tones: Record<Tone, { box: string; icon: React.ReactNode }> = {
  success: {
    box: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-200",
    icon: <CheckCircle2 className="h-4 w-4" />,
  },
  error: {
    box: "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200",
    icon: <AlertCircle className="h-4 w-4" />,
  },
  warning: {
    box: "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200",
    icon: <AlertCircle className="h-4 w-4" />,
  },
  info: {
    box: "border-brand-200 bg-brand-50 text-brand-800 dark:border-brand-400/20 dark:bg-brand-400/10 dark:text-brand-200",
    icon: <Info className="h-4 w-4" />,
  },
};

interface AlertProps {
  tone?: Tone;
  title?: React.ReactNode;
  children?: React.ReactNode;
  onDismiss?: () => void;
  className?: string;
}

export const Alert: React.FC<AlertProps> = ({ tone = "info", title, children, onDismiss, className = "" }) => (
  <div role={tone === "error" ? "alert" : "status"} className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm animate-fade-in ${tones[tone].box} ${className}`}>
    <span className="mt-0.5 shrink-0">{tones[tone].icon}</span>
    <div className="min-w-0 flex-1 leading-relaxed">
      {title && <p className="font-semibold">{title}</p>}
      {children && <div className={title ? "mt-0.5 opacity-90" : ""}>{children}</div>}
    </div>
    {onDismiss && (
      <button onClick={onDismiss} className="-m-1 rounded-md p-1 opacity-60 transition-opacity hover:opacity-100" aria-label="Dismiss">
        <X className="h-4 w-4" />
      </button>
    )}
  </div>
);

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  compact?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action, className = "", compact = false }) => (
  <div className={`flex flex-col items-center justify-center text-center ${compact ? "py-8" : "py-12"} ${className}`}>
    {icon && (
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-muted text-ink-subtle [&>svg]:h-6 [&>svg]:w-6">{icon}</div>
    )}
    <p className="text-sm font-semibold text-ink">{title}</p>
    {description && <p className="mt-1 max-w-sm text-sm text-ink-muted">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

type BadgeTone = "neutral" | "brand" | "success" | "warning" | "danger" | "info";

const badgeTones: Record<BadgeTone, string> = {
  neutral: "bg-surface-muted text-ink-muted border-line",
  brand: "bg-brand-50 text-brand-700 border-brand-200 dark:bg-brand-400/10 dark:text-brand-300 dark:border-brand-400/20",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-400/10 dark:text-emerald-300 dark:border-emerald-400/20",
  warning: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-400/10 dark:text-amber-300 dark:border-amber-400/20",
  danger: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-400/10 dark:text-rose-300 dark:border-rose-400/20",
  info: "bg-mist-50 text-mist-700 border-mist-200 dark:bg-mist-400/10 dark:text-mist-300 dark:border-mist-400/20",
};

export const Badge: React.FC<{ tone?: BadgeTone; className?: string; children: React.ReactNode }> = ({ tone = "neutral", className = "", children }) => (
  <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badgeTones[tone]} ${className}`}>{children}</span>
);
