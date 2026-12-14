import React, { useEffect, useState } from "react";
import { useLogMood } from "../hooks/useMood";
import { getErrorMessage } from "../lib/errors";
import { MOODS } from "../lib/mood";
import { Alert, Button, TextArea } from "./ui";

interface MoodSelectorProps {
  onLoggedSuccess?: () => void;
  /** Smaller layout for dashboard cards */
  compact?: boolean;
}

const NOTE_LIMIT = 500;

export const MoodSelector: React.FC<MoodSelectorProps> = ({ onLoggedSuccess, compact = false }) => {
  const logMood = useLogMood();
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (status?.type !== "success") return;
    const t = setTimeout(() => setStatus(null), 3500);
    return () => clearTimeout(t);
  }, [status]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMood) {
      setStatus({ type: "error", text: "Choose how you're feeling first." });
      return;
    }
    setStatus(null);
    logMood.mutate(
      { mood_score: selectedMood, notes: notes.trim() || undefined },
      {
        onSuccess: () => {
          const label = MOODS.find((m) => m.score === selectedMood)?.label.toLowerCase();
          setStatus({ type: "success", text: `Check-in saved — feeling ${label}. Your trends are updated.` });
          setNotes("");
          setSelectedMood(null);
          onLoggedSuccess?.();
        },
        onError: (err) => setStatus({ type: "error", text: getErrorMessage(err, "Couldn't save your check-in.") }),
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <fieldset>
        <legend className="mb-3 text-sm font-medium text-ink">How are you feeling right now?</legend>
        <div className="grid grid-cols-5 gap-2" role="radiogroup">
          {MOODS.map((m) => {
            const isSelected = selectedMood === m.score;
            const Icon = m.icon;
            return (
              <button
                key={m.score}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={`${m.label} — ${m.description}`}
                onClick={() => setSelectedMood(m.score)}
                className={`group flex flex-col items-center justify-center gap-1.5 rounded-2xl border transition-all duration-150 ${compact ? "px-1 py-3" : "px-2 py-4"} ${
                  isSelected ? `${m.chip} shadow-soft` : "border-line bg-surface text-ink-subtle hover:border-line-strong hover:bg-surface-muted hover:text-ink-muted"
                }`}
              >
                <Icon className={`${compact ? "h-6 w-6" : "h-7 w-7"} transition-transform duration-150 ${isSelected ? "scale-110" : "group-hover:scale-105"}`} strokeWidth={1.75} />
                <span className="text-[11px] font-semibold sm:text-xs">{m.label}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <TextArea
        label={
          <>
            Add a note <span className="font-normal text-ink-subtle">(optional)</span>
          </>
        }
        rows={compact ? 2 : 3}
        maxLength={NOTE_LIMIT}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="What's on your mind? e.g. a tough lab, a good chat with a friend…"
        hint={notes.length > NOTE_LIMIT * 0.8 ? `${NOTE_LIMIT - notes.length} characters left` : "Notes are private to your account."}
      />

      {status && (
        <Alert tone={status.type} onDismiss={() => setStatus(null)}>
          {status.text}
        </Alert>
      )}

      <Button type="submit" loading={logMood.isPending} disabled={!selectedMood} className="w-full">
        Save check-in
      </Button>
    </form>
  );
};

export default MoodSelector;
