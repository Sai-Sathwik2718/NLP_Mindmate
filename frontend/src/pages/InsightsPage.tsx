import React, { useMemo } from "react";
import { Activity, BarChart3, Brain, CalendarRange, HeartPulse, Info, MessageSquareText, Smile, Tags, TrendingDown, TrendingUp } from "lucide-react";
import { useApp } from "../context/AppContext";
import { useMoodHistory } from "../hooks/useMood";
import { INSIGHT_SESSION_LIMIT, countBy, useConversationInsights } from "../hooks/useConversationInsights";
import { comparePeriods, dailySeries, describeAverage, moodFor } from "../lib/mood";
import { addDays, parseServerDate, startOfDay } from "../lib/dates";
import { MoodTrendChart } from "../components/charts/MoodTrendChart";
import { ActivityChart } from "../components/charts/ActivityChart";
import { RankedBars, SentimentBar } from "../components/charts/Breakdown";
import { PageContainer } from "../components/layout/AppShell";
import { Alert, ButtonLink, Card, CardHeader, EmptyState, PageHeader, Skeleton } from "../components/ui";

const WEEKS = 8;

/** Monday-start week boundaries, oldest first, ending with the current week. */
const weekStarts = (n: number) => {
  const today = startOfDay(new Date());
  const monday = addDays(today, -((today.getDay() + 6) % 7));
  return Array.from({ length: n }, (_, i) => addDays(monday, -7 * (n - 1 - i)));
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const Tile: React.FC<{ label: string; value: React.ReactNode; hint?: React.ReactNode; icon: React.ReactNode; loading?: boolean }> = ({ label, value, hint, icon, loading }) => (
  <Card className="!p-5">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-ink-muted">{label}</p>
      <span className="text-ink-subtle [&>svg]:h-4 [&>svg]:w-4">{icon}</span>
    </div>
    {loading ? <Skeleton className="mt-4 h-7 w-20" /> : <p className="mt-3 text-2xl font-bold tracking-tight text-ink">{value}</p>}
    {hint && !loading && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
  </Card>
);

export const InsightsPage: React.FC = () => {
  const { chatSessions } = useApp();
  const mood = useMoodHistory();
  const convo = useConversationInsights();
  const logs = mood.data ?? [];
  const userMessages = convo.data?.userMessages ?? [];

  const moodSeries = useMemo(() => dailySeries(logs, 90), [logs]);
  const week = useMemo(() => comparePeriods(logs, 7), [logs]);
  const month = useMemo(() => comparePeriods(logs, 30), [logs]);
  const sentiments = useMemo(() => countBy(userMessages, (m) => m.sentiment), [userMessages]);
  const emotions = useMemo(() => countBy(userMessages, (m) => m.emotion), [userMessages]);
  const intents = useMemo(() => {
    const raw: Record<string, number> = {};
    for (const m of userMessages) if (m.intent) raw[m.intent] = (raw[m.intent] ?? 0) + 1;
    return raw;
  }, [userMessages]);
  const topEmotion = Object.entries(emotions).sort((a, b) => b[1] - a[1])[0];

  // Week-by-week comparison table + message activity
  const weekly = useMemo(() => {
    const starts = weekStarts(WEEKS);
    return starts.map((start, i) => {
      const end = i < starts.length - 1 ? starts[i + 1] : addDays(start, 7);
      const inWeek = (ts: string) => {
        const d = parseServerDate(ts);
        return d >= start && d < end;
      };
      const wLogs = logs.filter((l) => inWeek(l.timestamp));
      const wMsgs = userMessages.filter((m) => inWeek(m.timestamp));
      const emo = Object.entries(countBy(wMsgs, (m) => m.emotion)).sort((a, b) => b[1] - a[1])[0];
      return {
        start,
        label: start.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        range: `${start.toLocaleDateString(undefined, { month: "short", day: "numeric" })} – ${addDays(end, -1).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`,
        avg: wLogs.length ? wLogs.reduce((s, l) => s + l.mood_score, 0) / wLogs.length : null,
        checkins: wLogs.length,
        messages: wMsgs.length,
        emotion: emo?.[0],
      };
    });
  }, [logs, userMessages]);

  const hasMood = logs.length > 0;
  const hasConvo = userMessages.length > 0;
  const loading = mood.isLoading || convo.isLoading;

  return (
    <PageContainer wide>
      <PageHeader
        eyebrow="Insights"
        title="Your wellbeing patterns"
        description="Trends drawn from your own mood check-ins and the emotional tone MindMate detected in your conversations."
      />

      {(mood.isError || convo.isError) && (
        <Alert tone="error" className="mb-6">
          Some insight data couldn't be loaded. Refresh the page to try again.
        </Alert>
      )}

      {!loading && !hasMood && !hasConvo ? (
        <Card>
          <EmptyState
            icon={<BarChart3 />}
            title="Insights will appear as you use MindMate"
            description="Log a few mood check-ins and have a conversation or two — your trends, emotional patterns and weekly comparisons will show up here."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <ButtonLink to="/mood" variant="secondary" size="sm">
                  Log a mood
                </ButtonLink>
                <ButtonLink to="/chat" size="sm">
                  Start a conversation
                </ButtonLink>
              </div>
            }
          />
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <Tile
              label="This week's mood"
              icon={<HeartPulse />}
              loading={mood.isLoading}
              value={week.current !== null ? `${week.current.toFixed(1)} / 5` : "—"}
              hint={
                week.delta !== null ? (
                  <span className="inline-flex items-center gap-1">
                    {week.delta >= 0 ? <TrendingUp className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> : <TrendingDown className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />}
                    {week.delta >= 0 ? "+" : ""}
                    {week.delta.toFixed(1)} vs last week
                  </span>
                ) : week.current !== null ? (
                  describeAverage(week.current)
                ) : (
                  "No check-ins this week"
                )
              }
            />
            <Tile
              label="30-day average"
              icon={<CalendarRange />}
              loading={mood.isLoading}
              value={month.current !== null ? `${month.current.toFixed(1)} / 5` : "—"}
              hint={month.current !== null ? `${month.currentCount} check-in${month.currentCount === 1 ? "" : "s"} · ${moodFor(month.current)?.label ?? ""}` : "No check-ins in 30 days"}
            />
            <Tile label="Messages analysed" icon={<MessageSquareText />} loading={convo.isLoading} value={userMessages.length} hint={`Across ${convo.data?.sessionsAnalysed ?? 0} conversation${convo.data?.sessionsAnalysed === 1 ? "" : "s"}`} />
            <Tile
              label="Most frequent emotion"
              icon={<Smile />}
              loading={convo.isLoading}
              value={topEmotion ? cap(topEmotion[0]) : "—"}
              hint={topEmotion ? `${Math.round((topEmotion[1] / userMessages.length) * 100)}% of your messages` : "Chat to see emotional patterns"}
            />
          </div>

          <Card className="mt-6">
            <CardHeader icon={<Activity />} title="Mood trend · last 90 days" description="Daily average from your check-ins" />
            {mood.isLoading ? <Skeleton className="h-[280px] w-full" /> : hasMood ? <MoodTrendChart series={moodSeries} height={280} /> : <EmptyState compact icon={<HeartPulse />} title="No mood check-ins yet" />}
          </Card>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader icon={<Brain />} title="Sentiment of your messages" description="Overall tone detected by the NLP pipeline" />
              {convo.isLoading ? <Skeleton className="h-28 w-full" /> : <SentimentBar data={sentiments} />}
            </Card>
            <Card>
              <CardHeader icon={<Smile />} title="Emotion patterns" description="How often each emotion was detected" />
              {convo.isLoading ? <Skeleton className="h-48 w-full" /> : <RankedBars data={emotions} emptyText="No emotions detected yet — start a conversation." />}
            </Card>
            <Card>
              <CardHeader icon={<Tags />} title="Topics you talk about" description="Most common conversation themes" />
              {convo.isLoading ? <Skeleton className="h-48 w-full" /> : <RankedBars data={intents} formatLabel={(k) => k} emptyText="Topics appear once you've chatted with MindMate." />}
            </Card>
            <Card>
              <CardHeader icon={<MessageSquareText />} title="Weekly activity" description={`Messages you sent per week · last ${WEEKS} weeks`} />
              {convo.isLoading ? (
                <Skeleton className="h-[220px] w-full" />
              ) : hasConvo ? (
                <ActivityChart labels={weekly.map((w) => w.label)} values={weekly.map((w) => w.messages)} tooltipTitles={weekly.map((w) => `Week of ${w.range}`)} unit="message" />
              ) : (
                <p className="py-8 text-center text-sm text-ink-subtle">No messages yet.</p>
              )}
            </Card>
          </div>

          <Card className="mt-6" padded={false}>
            <div className="p-5 pb-0 sm:p-6 sm:pb-0">
              <CardHeader icon={<CalendarRange />} title="Week-by-week comparison" description="How each recent week compares" />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-y border-line bg-surface-muted text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                    <th scope="col" className="px-6 py-3">Week</th>
                    <th scope="col" className="px-4 py-3">Avg mood</th>
                    <th scope="col" className="px-4 py-3">Check-ins</th>
                    <th scope="col" className="px-4 py-3">Messages</th>
                    <th scope="col" className="px-6 py-3">Top emotion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {[...weekly].reverse().map((w, i) => (
                    <tr key={w.label} className="hover:bg-surface-muted/60">
                      <td className="px-6 py-3 font-medium text-ink">
                        {w.range}
                        {i === 0 && <span className="ml-2 text-xs font-normal text-ink-subtle">This week</span>}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-ink">{w.avg !== null ? `${w.avg.toFixed(1)} · ${moodFor(w.avg)?.label}` : <span className="text-ink-subtle">—</span>}</td>
                      <td className="px-4 py-3 tabular-nums text-ink-muted">{w.checkins}</td>
                      <td className="px-4 py-3 tabular-nums text-ink-muted">{w.messages}</td>
                      <td className="px-6 py-3 text-ink-muted">{w.emotion ? cap(w.emotion) : <span className="text-ink-subtle">—</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-ink-subtle">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              Conversation insights use your {Math.min(chatSessions.length, INSIGHT_SESSION_LIMIT)} most recent conversations. Emotion and sentiment labels are automated estimates from
              MindMate's NLP models — they describe patterns, not a diagnosis.
            </span>
          </p>
        </>
      )}
    </PageContainer>
  );
};

export default InsightsPage;
