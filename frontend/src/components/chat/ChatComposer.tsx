import React, { useEffect, useRef } from "react";
import { ArrowUp } from "lucide-react";

interface ChatComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: (text: string) => void;
  disabled?: boolean;
  placeholder?: string;
  autoFocus?: boolean;
}

const MAX_HEIGHT = 200;

/** Auto-growing message box. Enter sends, Shift+Enter adds a new line. */
export const ChatComposer: React.FC<ChatComposerProps> = ({ value, onChange, onSend, disabled = false, placeholder = "Share what's on your mind…", autoFocus = false }) => {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT)}px`;
  }, [value]);

  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);

  const canSend = value.trim().length > 0 && !disabled;

  const submit = () => {
    if (!canSend) return;
    onSend(value);
    requestAnimationFrame(() => ref.current?.focus());
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="rounded-2xl border border-line bg-surface p-2 shadow-card transition-[border-color,box-shadow] focus-within:border-brand-300 focus-within:shadow-focus dark:focus-within:border-brand-400/50"
    >
      <div className="flex items-end gap-2">
        <label htmlFor="chat-input" className="sr-only">
          Message MindMate
        </label>
        <textarea
          id="chat-input"
          ref={ref}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder={placeholder}
          className="max-h-[200px] min-h-[40px] flex-1 resize-none bg-transparent px-2.5 py-2 text-[15px] leading-relaxed text-ink placeholder:text-ink-subtle focus:outline-none"
        />
        <button
          type="submit"
          disabled={!canSend}
          aria-label="Send message"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white transition-[background-color,opacity,transform] hover:bg-brand-700 active:scale-95 disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-ink-subtle dark:bg-brand-500"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      </div>
    </form>
  );
};
