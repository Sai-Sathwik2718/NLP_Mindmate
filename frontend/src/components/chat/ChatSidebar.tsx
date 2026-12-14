import React, { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MessageSquare, Plus, Search, Trash2, X } from "lucide-react";
import { useApp, type ChatSession } from "../../context/AppContext";
import type { ChatMessage } from "../../types/chat";
import { addDays, formatRelativeDay, parseServerDate, startOfDay } from "../../lib/dates";
import { Button, Spinner } from "../ui";

interface ChatSidebarProps {
  sessions: ChatSession[];
  activeId: number | null;
  onSelect: (id: number) => void;
  onNew: () => void;
  onDelete: (id: number) => void;
  creating?: boolean;
  deletingId?: number | null;
  onClose?: () => void;
}

const groupSessions = (sessions: ChatSession[]) => {
  const today = startOfDay(new Date());
  const yesterday = addDays(today, -1);
  const weekAgo = addDays(today, -7);
  const groups: { label: string; items: ChatSession[] }[] = [
    { label: "Today", items: [] },
    { label: "Yesterday", items: [] },
    { label: "Previous 7 days", items: [] },
    { label: "Older", items: [] },
  ];
  for (const s of sessions) {
    const d = parseServerDate(s.created_at);
    if (d >= today) groups[0].items.push(s);
    else if (d >= yesterday) groups[1].items.push(s);
    else if (d >= weekAgo) groups[2].items.push(s);
    else groups[3].items.push(s);
  }
  return groups.filter((g) => g.items.length);
};

const useDebounced = <T,>(value: T, delay = 300) => {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
};

export const ChatSidebar: React.FC<ChatSidebarProps> = ({ sessions, activeId, onSelect, onNew, onDelete, creating, deletingId, onClose }) => {
  const { api } = useApp();
  const [query, setQuery] = useState("");
  const debounced = useDebounced(query.trim());

  const sorted = useMemo(() => [...sessions].sort((a, b) => parseServerDate(b.created_at).getTime() - parseServerDate(a.created_at).getTime()), [sessions]);
  const filtered = useMemo(() => (query.trim() ? sorted.filter((s) => s.title.toLowerCase().includes(query.trim().toLowerCase())) : sorted), [sorted, query]);
  const groups = useMemo(() => groupSessions(filtered), [filtered]);
  const titleById = useMemo(() => new Map(sessions.map((s) => [s.id, s.title])), [sessions]);

  // Full-text search across message content (GET /chat/search?q=)
  const messageSearch = useQuery({
    queryKey: ["chat-search", debounced],
    enabled: debounced.length >= 2,
    staleTime: 30_000,
    queryFn: async () => (await api.get<ChatMessage[]>("/chat/search", { params: { q: debounced } })).data,
  });
  const messageHits = (messageSearch.data ?? []).slice(0, 8);

  return (
    <div className="flex h-full flex-col">
      <div className="space-y-3 p-3">
        <div className="flex items-center gap-2">
          <Button onClick={onNew} loading={creating} leftIcon={<Plus className="h-4 w-4" />} className="flex-1">
            New conversation
          </Button>
          {onClose && (
            <button onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-muted hover:bg-surface-muted" aria-label="Close history">
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search conversations"
            aria-label="Search conversations"
            className="field-control h-9 pl-9 text-[13px]"
          />
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 pb-4 scrollbar-thin" aria-label="Conversation history">
        {sessions.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <MessageSquare className="mx-auto h-6 w-6 text-ink-subtle" />
            <p className="mt-2 text-sm font-medium text-ink">No conversations yet</p>
            <p className="mt-1 text-xs text-ink-subtle">Start one to see it here.</p>
          </div>
        ) : (
          <>
            {groups.map((group) => (
              <div key={group.label} className="mb-3">
                <p className="eyebrow px-3 pb-1.5 pt-2">{group.label}</p>
                <ul className="space-y-0.5">
                  {group.items.map((session) => {
                    const isActive = session.id === activeId;
                    return (
                      <li key={session.id} className="group relative">
                        <button
                          onClick={() => onSelect(session.id)}
                          aria-current={isActive ? "page" : undefined}
                          className={`flex w-full items-center gap-2.5 rounded-xl py-2 pl-3 pr-10 text-left text-sm transition-colors ${
                            isActive ? "bg-brand-50 font-medium text-brand-800 dark:bg-brand-400/10 dark:text-brand-100" : "text-ink-muted hover:bg-surface-muted hover:text-ink"
                          }`}
                        >
                          <span className="truncate">{session.title}</span>
                        </button>
                        <button
                          onClick={() => onDelete(session.id)}
                          disabled={deletingId === session.id}
                          className={`absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-ink-subtle transition-opacity hover:bg-rose-50 hover:text-rose-600 focus:opacity-100 dark:hover:bg-rose-400/10 dark:hover:text-rose-400 ${
                            isActive ? "opacity-100" : "opacity-100 md:opacity-0 md:group-hover:opacity-100"
                          }`}
                          aria-label={`Delete conversation “${session.title}”`}
                          title="Delete conversation"
                        >
                          {deletingId === session.id ? <Spinner size="sm" /> : <Trash2 className="h-3.5 w-3.5" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}

            {query.trim() && filtered.length === 0 && debounced.length < 2 && <p className="px-3 py-4 text-center text-xs text-ink-subtle">No titles match “{query.trim()}”.</p>}

            {debounced.length >= 2 && (
              <div className="mt-2 border-t border-line pt-3">
                <p className="eyebrow flex items-center gap-2 px-3 pb-1.5">
                  In messages {messageSearch.isFetching && <Spinner size="sm" />}
                </p>
                {messageSearch.isError ? (
                  <p className="px-3 py-2 text-xs text-ink-subtle">Search is unavailable right now.</p>
                ) : messageHits.length === 0 && !messageSearch.isFetching ? (
                  <p className="px-3 py-2 text-xs text-ink-subtle">No messages contain “{debounced}”.</p>
                ) : (
                  <ul className="space-y-0.5">
                    {messageHits.map((m) => (
                      <li key={m.id}>
                        <button onClick={() => onSelect(m.chat_id)} className="w-full rounded-xl px-3 py-2 text-left hover:bg-surface-muted">
                          <span className="block truncate text-xs font-medium text-ink">{titleById.get(m.chat_id) ?? "Conversation"}</span>
                          <span className="mt-0.5 line-clamp-2 block text-xs text-ink-muted">{m.content}</span>
                          <span className="mt-0.5 block text-[11px] text-ink-subtle">{formatRelativeDay(m.timestamp)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </>
        )}
      </nav>
    </div>
  );
};
