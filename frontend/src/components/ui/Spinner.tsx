import React from "react";

const sizes = { sm: "h-4 w-4 border-2", md: "h-6 w-6 border-2", lg: "h-9 w-9 border-[3px]" };

export const Spinner: React.FC<{ size?: keyof typeof sizes; className?: string; label?: string }> = ({ size = "md", className = "", label = "Loading" }) => (
  <span role="status" aria-label={label} className={`inline-block animate-spin rounded-full border-current border-r-transparent text-brand-500 ${sizes[size]} ${className}`} />
);

export const FullPageSpinner: React.FC = () => (
  <div className="flex min-h-[60vh] flex-1 items-center justify-center">
    <Spinner size="lg" />
  </div>
);

export const Skeleton: React.FC<{ className?: string }> = ({ className = "" }) => (
  <div aria-hidden className={`animate-pulse rounded-lg bg-surface-sunken ${className}`} />
);
