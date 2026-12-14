import React, { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, BarChart3, CalendarCheck, Flame, HeartPulse, LifeBuoy, MessageCircle, MessageSquare, Plus, Quote, TrendingDown, TrendingUp, Wind,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useMoodHistory } from "../hooks/useMood";
import { comparePeriods, currentStreak, dailySeries, describeAverage, logsOnDay, moodFor } from "../lib/mood";
import { formatLongDate, formatRelativeDay, formatTime, greetingForNow, parseServerDate } from "../lib/dates";
import { MoodSelector } from "../components/MoodSelector";
import { WeekStrip } from "../components/charts/Breakdown";
import { PageContainer } from "../components/layout/AppShell";
import { Alert, Button, ButtonLink, Card, CardHeader, EmptyState, Skeleton } from "../components/ui";

const AFFIRMATIONS = [
  { text: "You don't have to have it all figured out to move forward.", note: "Progress counts, even when it's small." },
  { text: "Rest is productive. A tired mind learns less, not more.", note: "Schedule breaks like you schedule classes." },
  { text: "One page, one problem, one hour at a time.", note: "Big goals are built from small, finished steps." },
  { text: "It's okay to ask for help — that's what strong people do.", note: "Talk to a friend, mentor or counselor today." },
  { text: "Your worth isn't measured by a grade.", note: "Be as kind to yourself as you'd be to a friend." },
  { text: "Breathe in for four, out for eight. You're here, and that's enough.", note: "A slow exhale tells your body it's safe." },
  { text: "Notice one thing that went right today.", note: "Gratitude gently shifts where attention goes." },
];

const dayOfYear = (d = new Date()) => Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / 86_400_000);

interface StatTileProps {
  label: string;
  icon: React.ReactNode;
  value: React.ReactNode;
  hint?: React.ReactNode;
  loading?: boolean;
}

const StatTile: React.FC<StatTileProps> = ({ label, icon, value, hint, loading }) => (
  <Card className="flex flex-col justify-between gap-4 !p-5">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-ink-muted">{label}</p>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-muted text-ink-subtle [&>svg]:h-4 [&>svg]:w-4">{icon}</span>
    </div>
    {loading ? (
      <div className="space-y-2">
        <Skeleton className="h-7 w-24" />
        <Skeleton className="h-4 w-32" />
      </div>
    ) : (
      <div>
        <div className="text-2xl font-bold tracking-tight text-ink">{value}</div>
        {hint && <div className="mt-1 text-xs text-ink-muted">{hint}</div>}
      </div>
    )}
  </Card>
);

export const Dashboard: React.FC = () => {
  const { user, chatSessions, setActiveChatId } = useApp();
  const navigate = useNavigate();
  const { data: logs = [], isLoading, isError, refetch } = useMoodHistory();

  const stats = useMemo(() => {
    const today = logsOnDay(logs);
    const latestToday = today.length ? today.reduce((a, b) => (parseServerDate(a.timestamp) > parseServerDate(b.timestamp) ? a : b)) : undefined;
    return {
      latestToday,
      todayCount: today.length,
      week: comparePeriods(logs, 7),
      streak: currentStreak(logs),
      days: dailySeries(logs, 7),
    };
  }, [logs]);

  const recentChats = useMemo(() => [...chatSessions].sort((a, b) => parseServerDate(b.created_at).getTime() - parseServerDate(a.created_at).getTime()).slice(0, 5), [chatSessions]);
  const affirmation = AFFIRMATIONS[dayOfYear() % AFFIRMATIONS.length];
  const todayMood = stats.latestToday ? moodFor(stats.latestToday.mood_score) : undefined;
  const lowMood = (stats.latestToday && stats.latestToday.mood_score <= 2) || (stats.week.current !== null && stats.week.current < 2.75);

  const openChat = (id: number) => {
    setActiveChatId(id);
    navigate("/chat");
  };

  const startNewChat = () => {
    // The chat page creates the session on the first message, avoiding empty conversations
    setActiveChatId(null);
    navigate("/chat");
  };

  const recommendations = lowMood
    ? [
        { icon: Wind, title: "Try a 4-7-8 breathing round", desc: "Three slow cycles can ease tension in under two minutes.", to: "/calm" },
        { icon: MessageCircle, title: "Talk it through", desc: "Putting feelings into words often makes them lighter.", onClick: startNewChat },
        { icon: LifeBuoy, title: "Reach out to campus support", desc: "Counselors and mentors are there for exactly this.", to: "/campus" },
      ]
    : [
        { icon: CalendarCheck, title: "Keep your check-in rhythm", desc: "Regular check-ins make your trends more meaningful.", to: "/mood" },
        { icon: BarChart3, title: "Review your patterns", desc: "See which days and topics shape how you feel.", to: "/insights" },
        { icon: Wind, title: "Take a mindful pause", desc: "A short breathing break helps you reset between tasks.", to: "/calm" },
      ];

  const weekDelta = stats.week.delta;

  return (
    <PageContainer wide>
      {/* Greeting */}
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-2">{formatLongDate(new Date())}</p>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {greetingForNow()}, <span className="capitalize">{user?.username}</span>
          </h1>
          <p className="mt-1.5 text-[15px] text-ink-muted">
            {stats.latestToday ? "Thanks for checking in today. Here's how things are looking." : "Take a moment to check in with yourself today."}
          </p>
        </div>
        <div className="flex gap-2">
          <ButtonLink to="/mood" variant="secondary" className="flex-1 sm:flex-none">
            <HeartPulse className="h-4 w-4" /> Log mood
          </ButtonLink>
          <Button onClick={startNewChat} leftIcon={<MessageCircle className="h-4 w-4" />} className="flex-1 sm:flex-none">
            Start a conversation
          </Button>
        </div>
      </div>

      {isError && (
        <Alert tone="error" className="mb-6" title="Couldn't load your mood data">
          <button onClick={() => refetch()} className="font-semibold underline">
            Try again
          </button>
        </Alert>
      )}

      {/* KPI tiles */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatTile
          label="Today's mood"
          icon={todayMood ? <todayMood.icon /> : <HeartPulse />}
          loading={isLoading}
          value={todayMood ? todayMood.label : <span className="text-ink-subtle">—</span>}
          hint={stats.latestToday ? `${stats.todayCount} check-in${stats.todayCount > 1 ? "s" : ""} · last at ${formatTime(stats.latestToday.timestamp)}` : "No check-in yet today"}
        />
        <StatTile
          label="7-day average"
          icon={<BarChart3 />}
          loading={isLoading}
          value={stats.week.current !== null ? <>{stats.week.current.toFixed(1)}<span className="text-base font-medium text-ink-subtle"> / 5</span></> : <span className="text-ink-subtle">—</span>}
          hint={
            weekDelta !== null ? (
              <span className="inline-flex items-center gap-1">
                {weekDelta >= 0 ? <TrendingUp className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> : <TrendingDown className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />}
                {weekDelta >= 0 ? "+" : ""}
                {weekDelta.toFixed(1)} vs previous 7 days
              </span>
            ) : stats.week.current !== null ? (
              describeAverage(stats.week.current)
            ) : (
              "Log a mood to start your trend"
            )
          }
        />
        <StatTile
          label="Check-in streak"
          icon={<Flame />}
          loading={isLoading}
          value={
            <>
              {stats.streak}
              <span className="text-base font-medium text-ink-subtle"> day{stats.streak === 1 ? "" : "s"}</span>
            </>
          }
          hint={stats.streak > 0 ? "Consecutive days with a check-in" : "Check in today to start a streak"}
        />
        <StatTile
          label="Conversations"
          icon={<MessageSquare />}
          value={chatSessions.length}
          hint={recentChats[0] ? `Latest ${formatRelativeDay(recentChats[0].created_at).toLowerCase()}` : "No conversations yet"}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Left column */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader
              icon={<HeartPulse />}
              title="This week"
              description={stats.week.current !== null ? `${describeAverage(stats.week.current)} · ${stats.week.currentCount} check-in${stats.week.currentCount === 1 ? "" : "s"} in the last 7 days` : "Your daily average mood for the last 7 days"}
              action={
                <Link to="/mood" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300">
                  Details <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
            {isLoading ? <Skeleton className="h-32 w-full" /> : <WeekStrip days={stats.days} />}
            {!isLoading && stats.week.currentCount === 0 && (
              <p className="mt-4 rounded-xl bg-surface-muted px-4 py-3 text-center text-sm text-ink-muted">No check-ins this week yet — your first one will appear here.</p>
            )}
          </Card>

          <Card>
            <CardHeader
              icon={<MessageSquare />}
              title="Recent conversations"
              description="Pick up where you left off"
              action={
                chatSessions.length > 0 && (
                  <Link to="/chat" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300">
                    View all <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )
              }
            />
            {recentChats.length === 0 ? (
              <EmptyState
                compact
                icon={<MessageCircle />}
                title="No conversations yet"
                description="Start a conversation whenever you want to talk something through."
                action={
                  <Button size="sm" onClick={startNewChat} leftIcon={<Plus className="h-4 w-4" />}>
                    New conversation
                  </Button>
                }
              />
            ) : (
              <ul className="-mx-2 divide-y divide-line">
                {recentChats.map((chat) => (
                  <li key={chat.id}>
                    <button onClick={() => openChat(chat.id)} className="group flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left transition-colors hover:bg-surface-muted">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-ink-subtle group-hover:bg-brand-50 group-hover:text-brand-600 dark:group-hover:bg-brand-400/10 dark:group-hover:text-brand-300">
                        <MessageSquare className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink">{chat.title}</span>
                        <span className="text-xs text-ink-subtle">{formatRelativeDay(chat.created_at)}</span>
                      </span>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <div>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-[15px] font-semibold text-ink">Suggested for you</h2>
              <p className="text-xs text-ink-subtle">{logs.length ? "Based on your recent check-ins" : "Good places to start"}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {recommendations.map((r) => {
                const inner = (
                  <>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-400/10 dark:text-brand-300">
                      <r.icon className="h-[18px] w-[18px]" />
                    </span>
                    <span className="mt-4 block text-sm font-semibold text-ink">{r.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-ink-muted">{r.desc}</span>
                  </>
                );
                const cls =
                  "block h-full rounded-2xl border border-line bg-surface p-5 text-left shadow-soft transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-line-strong hover:shadow-card";
                return "to" in r && r.to ? (
                  <Link key={r.title} to={r.to} className={cls}>
                    {inner}
                  </Link>
                ) : (
                  <button key={r.title} onClick={r.onClick} className={cls}>
                    {inner}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <Card>
            <CardHeader icon={<CalendarCheck />} title="Quick check-in" description="Log how you feel in a few seconds" />
            <MoodSelector compact />
          </Card>

          <Card className="relative overflow-hidden border-brand-100 bg-gradient-to-br from-brand-50 to-mist-50 dark:border-brand-400/15 dark:from-brand-400/10 dark:to-mist-400/5">
            <Quote className="absolute right-4 top-4 h-10 w-10 text-brand-200 dark:text-brand-400/20" aria-hidden />
            <p className="eyebrow text-brand-700 dark:text-brand-300">Today's reflection</p>
            <p className="mt-3 text-lg font-semibold leading-snug text-ink">{affirmation.text}</p>
            <p className="mt-2 text-sm text-ink-muted">{affirmation.note}</p>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
};

export default Dashboard;
