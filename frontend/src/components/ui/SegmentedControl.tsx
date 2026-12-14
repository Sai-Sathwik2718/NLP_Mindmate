import React from "react";

interface SegmentedControlProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: React.ReactNode; icon?: React.ReactNode }[];
  label: string;
  className?: string;
  size?: "sm" | "md";
}

/** Accessible tab-like toggle used for range filters and section tabs. */
export function SegmentedControl<T extends string>({ value, onChange, options, label, className = "", size = "sm" }: SegmentedControlProps<T>) {
  return (
    <div role="tablist" aria-label={label} className={`inline-flex max-w-full overflow-x-auto rounded-xl border border-line bg-surface-muted p-1 scrollbar-thin ${className}`}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg font-semibold transition-colors ${size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm"} ${
              active ? "bg-surface text-ink shadow-soft" : "text-ink-muted hover:text-ink"
            } [&>svg]:h-4 [&>svg]:w-4`}
          >
            {opt.icon}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
