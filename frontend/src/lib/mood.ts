import { Annoyed, Frown, Laugh, Meh, Smile, type LucideIcon } from "lucide-react";
import { dayKey, lastNDays, parseServerDate, startOfDay, addDays } from "./dates";

/** Shape returned by GET /mood/history */
export interface MoodLog {
  id: number;
  user_id: number;
  mood_score: number;
  notes?: string | null;
  timestamp: string;
}

export interface MoodOption {
  score: number;
  label: string;
  description: string;
  icon: LucideIcon;
  /** Tailwind classes for the selected chip state */
  chip: string;
  /** Solid swatch class for small markers */
  dot: string;
}

// Mood scale matches the backend: 1 Sad, 2 Anxious, 3 Neutral, 4 Motivated, 5 Excited
export const MOODS: MoodOption[] = [
  { score: 1, label: "Sad", description: "Low or down", icon: Frown, chip: "text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-400/10 border-sky-300 dark:border-sky-400/40", dot: "bg-sky-500" },
  { score: 2, label: "Anxious", description: "Tense or worried", icon: Annoyed, chip: "text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-400/10 border-amber-300 dark:border-amber-400/40", dot: "bg-amber-500" },
  { score: 3, label: "Neutral", description: "Steady, okay", icon: Meh, chip: "text-ink-muted bg-surface-muted border-line-strong", dot: "bg-slate-400" },
  { score: 4, label: "Motivated", description: "Focused, positive", icon: Smile, chip: "text-brand-700 dark:text-brand-300 bg-brand-50 dark:bg-brand-400/10 border-brand-300 dark:border-brand-400/40", dot: "bg-brand-500" },
  { score: 5, label: "Excited", description: "Energised, great", icon: Laugh, chip: "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-400/10 border-emerald-300 dark:border-emerald-400/40", dot: "bg-emerald-500" },
];

export const moodFor = (score: number): MoodOption | undefined => MOODS.find((m) => m.score === Math.round(score));

/** Human summary of an average score (1–5). */
export const describeAverage = (avg: number): string => {
  if (!avg) return "No check-ins yet";
  if (avg >= 4.5) return "Feeling great";
  if (avg >= 3.5) return "Mostly positive";
  if (avg >= 2.5) return "Fairly steady";
  if (avg >= 1.5) return "A bit tense";
  return "Feeling low";
};

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

export interface DailyMood {
  date: Date;
  key: string;
  average: number | null;
  count: number;
}

/** Group logs by local day and return one entry per day for the last `days` days. */
export const dailySeries = (logs: MoodLog[], days: number): DailyMood[] => {
  const byDay = new Map<string, number[]>();
  for (const log of logs) {
    const key = dayKey(parseServerDate(log.timestamp));
    const arr = byDay.get(key) ?? [];
    arr.push(log.mood_score);
    byDay.set(key, arr);
  }
  return lastNDays(days).map((date) => {
    const key = dayKey(date);
    const scores = byDay.get(key) ?? [];
    return { date, key, count: scores.length, average: scores.length ? mean(scores) : null };
  });
};

/** Consecutive days (ending today, or yesterday if nothing logged yet today) with at least one check-in. */
export const currentStreak = (logs: MoodLog[]): number => {
  if (!logs.length) return 0;
  const days = new Set(logs.map((l) => dayKey(parseServerDate(l.timestamp))));
  let cursor = startOfDay(new Date());
  if (!days.has(dayKey(cursor))) cursor = addDays(cursor, -1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
};

export interface PeriodComparison {
  current: number | null;
  previous: number | null;
  delta: number | null;
  currentCount: number;
  previousCount: number;
}

/** Average mood over the last `days` days vs the `days` days before that. */
export const comparePeriods = (logs: MoodLog[], days: number): PeriodComparison => {
  const today = startOfDay(new Date());
  const currentStart = addDays(today, -(days - 1));
  const previousStart = addDays(currentStart, -days);
  const current: number[] = [];
  const previous: number[] = [];
  for (const log of logs) {
    const t = parseServerDate(log.timestamp);
    if (t >= currentStart) current.push(log.mood_score);
    else if (t >= previousStart) previous.push(log.mood_score);
  }
  const c = current.length ? mean(current) : null;
  const p = previous.length ? mean(previous) : null;
  return {
    current: c,
    previous: p,
    delta: c !== null && p !== null ? c - p : null,
    currentCount: current.length,
    previousCount: previous.length,
  };
};

export const distribution = (logs: MoodLog[]): Record<number, number> => {
  const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const l of logs) counts[l.mood_score] = (counts[l.mood_score] ?? 0) + 1;
  return counts;
};

export const logsOnDay = (logs: MoodLog[], date = new Date()): MoodLog[] => {
  const key = dayKey(date);
  return logs.filter((l) => dayKey(parseServerDate(l.timestamp)) === key);
};

/** Average mood per weekday (Mon..Sun) across all history. */
export const weekdayAverages = (logs: MoodLog[]) => {
  const buckets: number[][] = Array.from({ length: 7 }, () => []);
  for (const l of logs) {
    const jsDay = parseServerDate(l.timestamp).getDay(); // 0 = Sun
    buckets[(jsDay + 6) % 7].push(l.mood_score);
  }
  const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return buckets.map((b, i) => ({ day: names[i], average: b.length ? mean(b) : null, count: b.length }));
};
