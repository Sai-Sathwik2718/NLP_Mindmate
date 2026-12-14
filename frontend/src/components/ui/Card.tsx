import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLElement> {
  as?: "div" | "section" | "article";
  padded?: boolean;
  interactive?: boolean;
}

export const Card: React.FC<CardProps> = ({ as: Tag = "div", padded = true, interactive = false, className = "", children, ...rest }) => (
  <Tag
    className={`rounded-2xl border border-line bg-surface shadow-card ${padded ? "p-5 sm:p-6" : ""} ${
      interactive ? "transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lift" : ""
    } ${className}`}
    {...rest}
  >
    {children}
  </Tag>
);

interface CardHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const CardHeader: React.FC<CardHeaderProps> = ({ title, description, icon, action, className = "" }) => (
  <div className={`mb-5 flex items-start justify-between gap-4 ${className}`}>
    <div className="flex min-w-0 items-start gap-3">
      {icon && (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-400/10 dark:text-brand-300 [&>svg]:h-[18px] [&>svg]:w-[18px]">
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <h2 className="text-[15px] font-semibold leading-6 text-ink">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-ink-muted">{description}</p>}
      </div>
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);
