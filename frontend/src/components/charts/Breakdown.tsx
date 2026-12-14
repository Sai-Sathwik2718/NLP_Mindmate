import React from "react";
import { MOODS, type DailyMood } from "../../lib/mood";
import { useSentimentColors } from "./palette";

const titleCase = (s: string) => s.replace(/[_-]/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase());

interface RankedBarsProps {
  data: Record<string, number>;
  /** Maximum rows before the tail is folded into "Other" */
  limit?: number;
  formatLabel?: (key: string) => string;
  emptyText?: string;
}

/**
 * Horizontal ranked bars — one colour for every bar (the categories are nominal),
 * with a direct text label and value on each row so nothing relies on colour alone.
 */
export const RankedBars: React.FC<RankedBarsProps> = ({ data, limit = 7, formatLabel = titleCase, emptyText = "No data yet." }) => {
  const sorted = Object.entries(data)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);
  if (!sorted.length) return <p className="py-8 text-center text-sm text-ink-subtle">{emptyText}</p>;

  let rows = sorted;
  if (sorted.length > limit) {
    const head = sorted.slice(0, limit - 1);
    const otherTotal = sorted.slice(limit - 1).reduce((s, [, v]) => s + v, 0);
    rows = [...head, ["__other", otherTotal]];
  }
  const total = sorted.reduce((s, [, v]) => s + v, 0);
  const max = Math.max(...rows.map(([, v]) => v));

  return (
    <ul className="space-y-3">
      {rows.map(([key, value]) => {
        const pct = Math.round((value / total) * 100);
        return (
          <li key={key} title={`${value} (${pct}%)`}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate font-medium text-ink">{key === "__other" ? "Other" : formatLabel(key)}</span>
              <span className="shrink-0 tabular-nums text-ink-muted">
                {value} <span className="text-ink-subtle">· {pct}%</span>
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-surface-sunken">
              <div className="h-full rounded-full bg-[#6a4ce2] transition-[width] duration-500 dark:bg-[#9887ef]" style={{ width: `${Math.max((value / max) * 100, 2)}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
};

/** Sentiment split as a single segmented bar (positive · neutral · negative) with a labelled legend. */
export const SentimentBar: React.FC<{ data: Record<string, number> }> = ({ data }) => {
  const colors = useSentimentColors();
  const order = ["positive", "neutral", "negative"] as const;
  const normalised: Record<string, number> = {};
  for (const [k, v] of Object.entries(data)) normalised[k.toLowerCase()] = (normalised[k.toLowerCase()] ?? 0) + v;
  const total = order.reduce((s, k) => s + (normalised[k] ?? 0), 0);
  if (!total) return <p className="py-8 text-center text-sm text-ink-subtle">No analysed messages yet.</p>;

  return (
    <div>
      <div className="flex h-3 w-full gap-[2px] overflow-hidden rounded-full" role="img" aria-label={order.map((k) => `${k} ${normalised[k] ?? 0}`).join(", ")}>
        {order.map((k) =>
          normalised[k] ? <div key={k} style={{ width: `${(normalised[k] / total) * 100}%`, background: colors[k] }} title={`${titleCase(k)}: ${normalised[k]}`} /> : null
        )}
      </div>
      <dl className="mt-5 grid grid-cols-3 gap-3">
        {order.map((k) => {
          const v = normalised[k] ?? 0;
          return (
            <div key={k} className="rounded-xl border border-line bg-surface-muted px-3 py-2.5">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                <span className="h-2 w-2 rounded-full" style={{ background: colors[k] }} />
                {titleCase(k)}
              </dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums text-ink">
                {Math.round((v / total) * 100)}%<span className="ml-1 text-xs font-normal text-ink-subtle">({v})</span>
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
};

/** Compact 7-day strip: one column per day, bar height = average mood, empty days shown as a dot. */
export const WeekStrip: React.FC<{ days: DailyMood[] }> = ({ days }) => (
  <div className="grid grid-cols-7 gap-2" role="list" aria-label="Mood over the last 7 days">
    {days.map((d) => {
      const mood = d.average !== null ? MOODS.find((m) => m.score === Math.round(d.average!)) : undefined;
      const isToday = d.key === days[days.length - 1].key;
      const label = d.date.toLocaleDateString(undefined, { weekday: "short" });
      return (
        <div
          key={d.key}
          role="listitem"
          className="flex flex-col items-center gap-2"
          title={d.average !== null ? `${label}: ${d.average.toFixed(1)} / 5 (${mood?.label}) · ${d.count} check-in${d.count === 1 ? "" : "s"}` : `${label}: no check-in`}
        >
          <div className="flex h-24 w-full max-w-[40px] items-end justify-center rounded-xl bg-surface-muted p-1">
            {d.average !== null ? (
              <div className="w-full rounded-lg bg-[#6a4ce2] transition-[height] duration-500 dark:bg-[#9887ef]" style={{ height: `${(d.average / 5) * 100}%` }} />
            ) : (
              <div className="mb-1 h-1.5 w-1.5 rounded-full bg-line-strong" />
            )}
          </div>
          <span className={`text-[11px] font-medium ${isToday ? "text-brand-600 dark:text-brand-300" : "text-ink-subtle"}`}>{isToday ? "Today" : label}</span>
          <span className="sr-only">{d.average !== null ? `${d.average.toFixed(1)} out of 5` : "No check-in"}</span>
        </div>
      );
    })}
  </div>
);
