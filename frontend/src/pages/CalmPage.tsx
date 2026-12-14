import React, { useEffect, useReducer, useState } from "react";
import { Check, Eye, Hand, Ear, Flower2, Pause, Play, RotateCcw, Target, Utensils, Wind } from "lucide-react";
import { dayKey } from "../lib/dates";
import { PageContainer } from "../components/layout/AppShell";
import { Button, Card, CardHeader, PageHeader, SegmentedControl } from "../components/ui";

// ---------- Breathing exercise ----------
type PatternId = "478" | "box";
interface Phase {
  name: string;
  secs: number;
  scale: number;
}

const PATTERNS: Record<PatternId, { label: string; blurb: string; phases: Phase[] }> = {
  "478": {
    label: "4-7-8",
    blurb: "Inhale for 4, hold for 7, exhale slowly for 8. Helpful before sleep or an exam.",
    phases: [
      { name: "Inhale", secs: 4, scale: 1.35 },
      { name: "Hold", secs: 7, scale: 1.35 },
      { name: "Exhale", secs: 8, scale: 1 },
    ],
  },
  box: {
    label: "Box",
    blurb: "Four equal counts of 4 — inhale, hold, exhale, hold. Steadies focus under pressure.",
    phases: [
      { name: "Inhale", secs: 4, scale: 1.35 },
      { name: "Hold", secs: 4, scale: 1.35 },
      { name: "Exhale", secs: 4, scale: 1 },
      { name: "Hold", secs: 4, scale: 1 },
    ],
  },
};

interface BreathState {
  active: boolean;
  phase: number;
  remaining: number;
  cycles: number;
}

type BreathAction = { type: "start" | "stop" | "tick" | "reset"; phases: Phase[] };

const breathReducer = (state: BreathState, { type, phases }: BreathAction): BreathState => {
  switch (type) {
    case "start":
      return { ...state, active: true };
    case "stop":
      return { ...state, active: false };
    case "reset":
      return { active: false, phase: 0, remaining: phases[0].secs, cycles: 0 };
    case "tick": {
      if (state.remaining > 1) return { ...state, remaining: state.remaining - 1 };
      const next = (state.phase + 1) % phases.length;
      return { ...state, phase: next, remaining: phases[next].secs, cycles: next === 0 ? state.cycles + 1 : state.cycles };
    }
  }
};

const BreathingExercise: React.FC = () => {
  const [pattern, setPattern] = useState<PatternId>("478");
  const phases = PATTERNS[pattern].phases;
  const [s, dispatch] = useReducer(breathReducer, { active: false, phase: 0, remaining: phases[0].secs, cycles: 0 });

  useEffect(() => {
    dispatch({ type: "reset", phases });
  }, [pattern]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!s.active) return;
    const id = setInterval(() => dispatch({ type: "tick", phases }), 1000);
    return () => clearInterval(id);
  }, [s.active, phases]);

  const phase = phases[s.phase];
  const scale = s.active ? phase.scale : 1;

  return (
    <Card className="overflow-hidden">
      <CardHeader
        icon={<Wind />}
        title="Guided breathing"
        description={PATTERNS[pattern].blurb}
        action={
          <SegmentedControl<PatternId>
            label="Breathing pattern"
            value={pattern}
            onChange={setPattern}
            options={[
              { value: "478", label: "4-7-8" },
              { value: "box", label: "Box" },
            ]}
          />
        }
      />

      <div className="flex flex-col items-center py-6">
        <div className="relative flex h-72 w-72 items-center justify-center">
          <div
            aria-hidden
            className="absolute h-48 w-48 rounded-full bg-brand-200/50 blur-2xl ease-in-out dark:bg-brand-500/20"
            style={{ transform: `scale(${scale * 1.15})`, transitionProperty: "transform", transitionDuration: `${s.active ? phase.secs : 0.6}s` }}
          />
          <div
            className="relative flex h-48 w-48 flex-col items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-lift ease-in-out dark:from-brand-500 dark:to-brand-700"
            style={{ transform: `scale(${scale})`, transitionProperty: "transform", transitionDuration: `${s.active ? phase.secs : 0.6}s` }}
            role="timer"
            aria-live="polite"
            aria-label={s.active ? `${phase.name}, ${s.remaining} seconds` : "Ready"}
          >
            <span className="text-sm font-semibold uppercase tracking-[0.2em] text-white/80">{s.active ? phase.name : "Ready"}</span>
            <span className="mt-1 text-5xl font-bold tabular-nums">{s.active ? s.remaining : phases[0].secs}</span>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-1.5" aria-hidden>
          {phases.map((p, i) => (
            <span key={i} className={`h-1.5 rounded-full transition-all ${s.active && i === s.phase ? "w-8 bg-brand-500" : "w-4 bg-line-strong"}`} title={`${p.name} ${p.secs}s`} />
          ))}
        </div>
        <p className="mt-3 text-sm text-ink-muted">{s.cycles > 0 ? `${s.cycles} cycle${s.cycles === 1 ? "" : "s"} completed` : "Find a comfortable position and relax your shoulders."}</p>

        <div className="mt-6 flex gap-2">
          <Button
            size="lg"
            onClick={() => dispatch({ type: s.active ? "stop" : "start", phases })}
            leftIcon={s.active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            className="min-w-[160px]"
          >
            {s.active ? "Pause" : s.cycles || s.phase || s.remaining !== phases[0].secs ? "Resume" : "Start breathing"}
          </Button>
          <Button size="lg" variant="secondary" onClick={() => dispatch({ type: "reset", phases })} aria-label="Reset exercise">
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
};

// ---------- Daily intentions (stored locally per day) ----------
const INTENTIONS = [
  "Practise one breathing round before a study block",
  "Log a mood check-in after classes",
  "Take a 10-minute walk outside",
  "Message a friend or family member",
  "Put screens away 30 minutes before sleep",
];

const storageKey = () => `mm_intentions_${dayKey(new Date())}`;

const readDone = (): number[] => {
  try {
    const raw = localStorage.getItem(storageKey());
    return raw ? (JSON.parse(raw) as number[]) : [];
  } catch {
    return [];
  }
};

const DailyIntentions: React.FC = () => {
  const [done, setDone] = useState<number[]>(readDone);

  const toggle = (i: number) => {
    setDone((prev) => {
      const next = prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i];
      try {
        localStorage.setItem(storageKey(), JSON.stringify(next));
      } catch {
        /* non-essential */
      }
      return next;
    });
  };

  return (
    <Card>
      <CardHeader icon={<Target />} title="Today's intentions" description={`${done.length} of ${INTENTIONS.length} done · resets each day`} />
      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-surface-sunken">
        <div className="h-full rounded-full bg-brand-500 transition-[width] duration-300" style={{ width: `${(done.length / INTENTIONS.length) * 100}%` }} />
      </div>
      <ul className="space-y-2">
        {INTENTIONS.map((text, i) => {
          const checked = done.includes(i);
          return (
            <li key={text}>
              <button
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggle(i)}
                className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm transition-colors ${
                  checked ? "border-brand-200 bg-brand-50/70 text-ink-muted dark:border-brand-400/20 dark:bg-brand-400/5" : "border-line bg-surface text-ink hover:bg-surface-muted"
                }`}
              >
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${checked ? "border-brand-500 bg-brand-500 text-white" : "border-line-strong"}`}>
                  {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                </span>
                <span className={checked ? "line-through decoration-ink-subtle" : ""}>{text}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
};

// ---------- 5-4-3-2-1 grounding ----------
const GROUNDING = [
  { n: 5, icon: Eye, text: "things you can see" },
  { n: 4, icon: Hand, text: "things you can touch" },
  { n: 3, icon: Ear, text: "things you can hear" },
  { n: 2, icon: Flower2, text: "things you can smell" },
  { n: 1, icon: Utensils, text: "thing you can taste" },
];

export const CalmPage: React.FC = () => (
  <PageContainer wide>
    <PageHeader eyebrow="Calm space" title="Take a breather" description="Short, simple exercises to settle your nervous system between classes, before exams, or whenever things feel like a lot." />
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="lg:col-span-3">
        <BreathingExercise />
      </div>
      <div className="space-y-6 lg:col-span-2">
        <DailyIntentions />
        <Card>
          <CardHeader icon={<Flower2 />} title="5-4-3-2-1 grounding" description="When anxiety spikes, slowly name:" />
          <ol className="space-y-2.5">
            {GROUNDING.map(({ n, icon: Icon, text }) => (
              <li key={n} className="flex items-center gap-3 text-sm text-ink">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-muted font-semibold tabular-nums text-brand-700 dark:text-brand-300">{n}</span>
                <Icon className="h-4 w-4 text-ink-subtle" />
                {text}
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  </PageContainer>
);

export default CalmPage;
