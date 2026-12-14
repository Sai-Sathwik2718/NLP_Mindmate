import React, { useMemo, useState } from "react";
import { CalendarDays, HeartPulse, History, LineChart, NotebookPen } from "lucide-react";
import { useMoodHistory } from "../hooks/useMood";
import { MOODS, dailySeries, distribution, moodFor, weekdayAverages, type MoodLog } from "../lib/mood";
import { dayKey, formatRelativeDay, formatTime, parseServerDate } from "../lib/dates";
import { MoodSelector } from "../components/MoodSelector";
import { MoodTrendChart } from "../components/charts/MoodTrendChart";
import { PageContainer } from "../components/layout/AppShell";
import { Alert, Button, Card, CardHeader, EmptyState, PageHeader, SegmentedControl, Skeleton } from "../components/ui";

type Range = "7" | "30" | "90";

const Metric: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="rounded-xl bg-surface-muted px-4 py-3">
    <p className="text-xs font-medium text-ink-muted">{label}</p>
    <p className="mt-1 text-lg font-semibold tabular-nums text-ink">{value}</p>
  </div>
);

/** Ordered mood distribution (Sad → Excited) with icon, count and share on each row. */
export const MoodDistribution: React.FC<{ logs: MoodLog[] }> = ({ logs }) => {
  const counts = distribution(logs);
  const total = logs.length;
  const max = Math.max(1, ...Object.values(counts));
  return (
    <ul className="space-y-3">
      {[...MOODS].reverse().map((m) => {
        const c = counts[m.score] ?? 0;
        const Icon = m.icon;
        return (
          <li key={m.score} className="flex items-center gap-3">
            <span className="flex w-28 shrink-0 items-center gap-2 text-sm font-medium text-ink">
              <Icon className="h-4 w-4 text-ink-subtle" /> {m.label}
            </span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-sunken">
              <div className="h-full rounded-full bg-[#6a4ce2] transition-[width] duration-500 dark:bg-[#9887ef]" style={{ width: `${(c / max) * 100}%` }} />
            </div>
            <span className="w-16 shrink-0 text-right text-sm tabular-nums text-ink-muted">
              {c} <span className="text-ink-subtle">· {total ? Math.round((c / total) * 100) : 0}%</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
};

/** Average mood per weekday as compact columns. */
export const WeekdayPattern: React.FC<{ logs: MoodLog[] }> = ({ logs }) => {
  const rows = weekdayAverages(logs);
  return (
    <div className="grid grid-cols-7 gap-2">
      {rows.map((r) => (
        <div key={r.day} className="flex flex-col items-center gap-2" title={r.average !== null ? `${r.day}: ${r.average.toFixed(1)} / 5 from ${r.count} check-ins` : `${r.day}: no data`}>
          <span className="text-xs font-semibold tabular-nums text-ink">{r.average !== null ? r.average.toFixed(1) : "–"}</span>
          <div className="flex h-24 w-full max-w-[36px] items-end rounded-lg bg-surface-muted p-1">
            {r.average !== null && <div className="w-full rounded-md bg-[#6a4ce2] dark:bg-[#9887ef]" style={{ height: `${(r.average / 5) * 100}%` }} />}
          </div>
          <span className="text-[11px] font-medium text-ink-subtle">{r.day}</span>
        </div>
      ))}
    </div>
  );
};

const PAGE = 15;

export const MoodPage: React.FC = () => {
  const { data: logs = [], isLoading, isError, refetch } = useMoodHistory();
  const [range, setRange] = useState<Range>("30");
  const [visible, setVisible] = useState(PAGE);

  const days = Number(range);
  const series = useMemo(() => dailySeries(logs, days), [logs, days]);
  const rangeLogs = useMemo(() => {
    const cutoff = series[0]?.date ?? new Date();
    return logs.filter((l) => parseServerDate(l.timestamp) >= cutoff);
  }, [logs, series]);

  const summary = useMemo(() => {
    const avg = rangeLogs.length ? rangeLogs.reduce((s, l) => s + l.mood_score, 0) / rangeLogs.length : null;
    const daysLogged = series.filter((d) => d.count > 0).length;
    const counts = distribution(rangeLogs);
    const topScore = Object.entries(counts).sort((a, b) => b[1] - a[1] || Number(b[0]) - Number(a[0]))[0];
    return { avg, daysLogged, top: rangeLogs.length && topScore ? moodFor(Number(topScore[0])) : undefined };
  }, [rangeLogs, series]);

  // History grouped by day (logs arrive newest first)
  const grouped = useMemo(() => {
    const out: { key: string; label: string; items: MoodLog[] }[] = [];
    for (const log of logs.slice(0, visible)) {
      const key = dayKey(parseServerDate(log.timestamp));
      const last = out[out.length - 1];
      if (last?.key === key) last.items.push(log);
      else out.push({ key, label: formatRelativeDay(log.timestamp), items: [log] });
    }
    return out;
  }, [logs, visible]);

  return (
    <PageContainer wide>
      <PageHeader eyebrow="Mood tracker" title="How you've been feeling" description="Check in daily to build a clear picture of your emotional patterns over time." />

      {isError && (
        <Alert tone="error" className="mb-6" title="Couldn't load your mood history">
          <button onClick={() => refetch()} className="font-semibold underline">
            Try again
          </button>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:row-span-2 lg:self-start">
          <CardHeader icon={<NotebookPen />} title="New check-in" description="Pick the mood closest to how you feel" />
          <MoodSelector />
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader
            icon={<LineChart />}
            title="Mood trend"
            description="Daily average · days without a check-in are skipped"
            action={
              <SegmentedControl<Range>
                label="Time range"
                value={range}
                onChange={setRange}
                options={[
                  { value: "7", label: "7D" },
                  { value: "30", label: "30D" },
                  { value: "90", label: "90D" },
                ]}
              />
            }
          />
          <div className="mb-5 grid grid-cols-3 gap-3">
            <Metric label="Average" value={summary.avg !== null ? `${summary.avg.toFixed(1)} / 5` : "—"} />
            <Metric label="Days logged" value={`${summary.daysLogged} / ${days}`} />
            <Metric label="Most frequent" value={summary.top?.label ?? "—"} />
          </div>
          {isLoading ? (
            <Skeleton className="h-[260px] w-full" />
          ) : rangeLogs.length === 0 ? (
            <EmptyState compact icon={<HeartPulse />} title="No check-ins in this period" description="Log your mood to see your trend take shape." />
          ) : (
            <MoodTrendChart series={series} />
          )}
        </Card>

        <Card>
          <CardHeader icon={<HeartPulse />} title="Mood distribution" description={`All ${logs.length} check-in${logs.length === 1 ? "" : "s"}`} />
          {isLoading ? <Skeleton className="h-40 w-full" /> : logs.length ? <MoodDistribution logs={logs} /> : <p className="py-6 text-center text-sm text-ink-subtle">No check-ins yet.</p>}
        </Card>

        <Card>
          <CardHeader icon={<CalendarDays />} title="Weekday pattern" description="Average mood by day of the week" />
          {isLoading ? <Skeleton className="h-40 w-full" /> : logs.length ? <WeekdayPattern logs={logs} /> : <p className="py-6 text-center text-sm text-ink-subtle">Patterns appear after a few check-ins.</p>}
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader icon={<History />} title="Check-in history" description="Your journal of moods and notes" />
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : logs.length === 0 ? (
          <EmptyState compact icon={<NotebookPen />} title="Your history is empty" description="Each check-in you save will be listed here with its note." />
        ) : (
          <>
            <div className="space-y-6">
              {grouped.map((g) => (
                <section key={g.key} aria-label={g.label}>
                  <h3 className="eyebrow mb-2">{g.label}</h3>
                  <ul className="divide-y divide-line rounded-xl border border-line">
                    {g.items.map((log) => {
                      const m = moodFor(log.mood_score);
                      const Icon = m?.icon ?? HeartPulse;
                      return (
                        <li key={log.id} className="flex items-start gap-3 px-4 py-3">
                          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${m?.chip ?? ""}`}>
                            <Icon className="h-[18px] w-[18px]" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-3">
                              <p className="text-sm font-semibold text-ink">{m?.label ?? `Score ${log.mood_score}`}</p>
                              <time className="shrink-0 text-xs text-ink-subtle" dateTime={log.timestamp}>
                                {formatTime(log.timestamp)}
                              </time>
                            </div>
                            {log.notes ? <p className="mt-0.5 whitespace-pre-wrap break-words text-sm text-ink-muted">{log.notes}</p> : <p className="mt-0.5 text-sm text-ink-subtle">No note</p>}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
            {visible < logs.length && (
              <div className="mt-5 text-center">
                <Button variant="secondary" size="sm" onClick={() => setVisible((v) => v + PAGE)}>
                  Show older check-ins ({logs.length - visible} more)
                </Button>
              </div>
            )}
          </>
        )}
      </Card>
    </PageContainer>
  );
};

export default MoodPage;
