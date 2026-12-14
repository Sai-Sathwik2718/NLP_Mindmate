/**
 * The backend stores timestamps with `datetime.utcnow()` and serialises them without
 * a timezone suffix. Browsers would read those as *local* time, so we mark them as UTC.
 */
export const parseServerDate = (value: string | Date): Date => {
  if (value instanceof Date) return value;
  const hasZone = /([zZ]|[+-]\d{2}:?\d{2})$/.test(value);
  return new Date(hasZone ? value : `${value}Z`);
};

/** Local calendar-day key, e.g. "2026-12-14". */
export const dayKey = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export const startOfDay = (d: Date): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate());

export const addDays = (d: Date, n: number): Date => {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy;
};

/** The last `n` local days ending today, oldest first. */
export const lastNDays = (n: number, today = new Date()): Date[] => {
  const end = startOfDay(today);
  return Array.from({ length: n }, (_, i) => addDays(end, i - (n - 1)));
};

export const formatTime = (value: string | Date) =>
  parseServerDate(value).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

export const formatShortDate = (value: string | Date) =>
  parseServerDate(value).toLocaleDateString(undefined, { month: "short", day: "numeric" });

export const formatLongDate = (value: string | Date) =>
  parseServerDate(value).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

/** "Today", "Yesterday", or a short date. */
export const formatRelativeDay = (value: string | Date): string => {
  const d = startOfDay(parseServerDate(value));
  const today = startOfDay(new Date());
  const diff = Math.round((today.getTime() - d.getTime()) / 86_400_000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 7) return d.toLocaleDateString(undefined, { weekday: "long" });
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: d.getFullYear() === today.getFullYear() ? undefined : "numeric" });
};

export const greetingForNow = (now = new Date()): string => {
  const h = now.getHours();
  if (h < 5) return "Good evening";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};
