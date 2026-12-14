import React, { memo, useState } from "react";
import { AlertTriangle, BookOpen, ChevronDown, RotateCcw, Star } from "lucide-react";
import type { UiMessage } from "../../types/chat";
import { formatTime } from "../../lib/dates";
import { sourceLabel } from "../../lib/sources";
import { LogoMark } from "../ui";
import { Avatar } from "../layout/Topbar";

const pct = (n?: number | null) => (typeof n === "number" ? `${Math.round(n * 100)}%` : null);
const cap = (s?: string | null) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : null);

interface MessageBubbleProps {
  message: UiMessage;
  username?: string;
  rating: number;
  onRate: (messageId: number, rating: number) => void;
  onRetry?: (message: UiMessage) => void;
}

const RatingControl: React.FC<{ messageId: number; rating: number; onRate: MessageBubbleProps["onRate"] }> = ({ messageId, rating, onRate }) => {
  const [hover, setHover] = useState(0);
  const shown = hover || rating;
  return (
    <div className="flex items-center gap-2">
      <span className="text-[11px] text-ink-subtle">{rating ? "Thanks for the feedback" : "Was this helpful?"}</span>
      <div className="flex" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Rate this response">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={rating === star}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
            disabled={rating > 0}
            onMouseEnter={() => !rating && setHover(star)}
            onClick={() => onRate(messageId, star)}
            className="p-0.5 text-ink-subtle transition-colors enabled:hover:text-amber-400 disabled:cursor-default"
          >
            <Star className={`h-3.5 w-3.5 ${shown >= star ? "fill-amber-400 text-amber-400" : ""}`} />
          </button>
        ))}
      </div>
    </div>
  );
};

const MessageBubbleBase: React.FC<MessageBubbleProps> = ({ message, username, rating, onRate, onRetry }) => {
  const [showDetails, setShowDetails] = useState(false);
  const isBot = message.sender === "bot";

  if (!isBot) {
    return (
      <div className="flex justify-end gap-3 animate-fade-in">
        <div className="flex max-w-[85%] flex-col items-end sm:max-w-[75%]">
          <div
            className={`whitespace-pre-wrap break-words rounded-2xl rounded-br-md px-4 py-2.5 text-[15px] leading-relaxed ${
              message.failed ? "border border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-400/30 dark:bg-rose-400/10 dark:text-rose-100" : "bg-brand-600 text-white dark:bg-brand-500"
            } ${message.pending ? "opacity-80" : ""}`}
          >
            {message.content}
          </div>
          <div className="mt-1 flex items-center gap-2 px-1 text-[11px] text-ink-subtle">
            {message.failed ? (
              <>
                <span className="font-medium text-rose-600 dark:text-rose-400">Not delivered</span>
                {onRetry && (
                  <button onClick={() => onRetry(message)} className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline dark:text-brand-300">
                    <RotateCcw className="h-3 w-3" /> Retry
                  </button>
                )}
              </>
            ) : (
              <time dateTime={message.timestamp}>{message.pending ? "Sending…" : formatTime(message.timestamp)}</time>
            )}
          </div>
        </div>
        <Avatar name={username} className="mt-0.5 hidden h-8 w-8 text-xs sm:flex" />
      </div>
    );
  }

  const source = sourceLabel(message.response_source);
  const details = [
    message.intent && { k: "Topic", v: `${message.intent}${pct(message.intent_confidence) ? ` · ${pct(message.intent_confidence)}` : ""}` },
    message.emotion && { k: "Emotion", v: `${cap(message.emotion)}${pct(message.emotion_confidence) ? ` · ${pct(message.emotion_confidence)}` : ""}` },
    message.sentiment && { k: "Sentiment", v: `${cap(message.sentiment)}${pct(message.sentiment_confidence) ? ` · ${pct(message.sentiment_confidence)}` : ""}` },
    source && { k: "Response", v: source },
  ].filter(Boolean) as { k: string; v: string }[];

  return (
    <div className="flex gap-3 animate-fade-in">
      <LogoMark className="mt-0.5 h-8 w-8" />
      <div className="min-w-0 max-w-[90%] flex-1 sm:max-w-[80%]">
        <div className="mb-1 flex items-center gap-2">
          <span className="text-sm font-semibold text-ink">MindMate</span>
          <time dateTime={message.timestamp} className="text-[11px] text-ink-subtle">
            {formatTime(message.timestamp)}
          </time>
        </div>

        <div
          className={`rounded-2xl rounded-tl-md border px-4 py-3 text-[15px] leading-relaxed text-ink ${
            message.is_crisis ? "border-rose-200 bg-rose-50/70 dark:border-rose-400/25 dark:bg-rose-400/[0.07]" : "border-line bg-surface shadow-soft"
          }`}
        >
          {message.is_crisis && (
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
              <AlertTriangle className="h-3.5 w-3.5" /> Your safety matters
            </div>
          )}
          <div className="whitespace-pre-wrap break-words">{message.content}</div>

          {message.citation && (
            <div className="mt-3 flex items-start gap-1.5 border-t border-line pt-2.5 text-xs text-ink-muted">
              <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500" />
              <span>
                <span className="font-semibold text-ink-muted">Source:</span> {message.citation}
              </span>
            </div>
          )}

          {message.is_crisis && (
            <p className="mt-3 border-t border-rose-200 pt-2.5 text-xs text-rose-800 dark:border-rose-400/20 dark:text-rose-200">
              If you are in immediate danger, please contact local emergency services or someone you trust right now.
            </p>
          )}
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 px-1">
          {!message.is_crisis && <RatingControl messageId={message.id} rating={rating} onRate={onRate} />}
          {details.length > 0 && (
            <button
              type="button"
              onClick={() => setShowDetails((s) => !s)}
              aria-expanded={showDetails}
              className="inline-flex items-center gap-0.5 text-[11px] font-medium text-ink-subtle hover:text-ink-muted"
            >
              Analysis <ChevronDown className={`h-3 w-3 transition-transform ${showDetails ? "rotate-180" : ""}`} />
            </button>
          )}
        </div>

        {showDetails && (
          <dl className="mt-2 grid grid-cols-2 gap-2 rounded-xl border border-line bg-surface-muted p-3 text-xs animate-fade-in sm:grid-cols-4">
            {details.map((d) => (
              <div key={d.k} className="min-w-0">
                <dt className="text-ink-subtle">{d.k}</dt>
                <dd className="mt-0.5 truncate font-medium text-ink" title={d.v}>
                  {d.v}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
};

export const MessageBubble = memo(MessageBubbleBase);

export const TypingIndicator: React.FC = () => (
  <div className="flex gap-3 animate-fade-in" aria-live="polite" aria-label="MindMate is typing">
    <LogoMark className="mt-0.5 h-8 w-8" />
    <div>
      <div className="mb-1 text-sm font-semibold text-ink">MindMate</div>
      <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-line bg-surface px-4 py-3.5 shadow-soft">
        {[0, 150, 300].map((d) => (
          <span key={d} className="h-1.5 w-1.5 rounded-full bg-brand-400 animate-typing-dot" style={{ animationDelay: `${d}ms` }} />
        ))}
      </div>
    </div>
  </div>
);

export const DaySeparator: React.FC<{ label: string }> = ({ label }) => (
  <div className="flex items-center gap-3 py-1" role="separator">
    <div className="h-px flex-1 bg-line" />
    <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">{label}</span>
    <div className="h-px flex-1 bg-line" />
  </div>
);
