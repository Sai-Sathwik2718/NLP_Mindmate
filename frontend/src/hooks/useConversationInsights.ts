import { useQuery } from "@tanstack/react-query";
import { useApp } from "../context/AppContext";
import type { ChatMessage } from "../types/chat";

/** How many of the most recent sessions are analysed (keeps request count bounded). */
export const INSIGHT_SESSION_LIMIT = 30;

/**
 * Collects the NLP metadata the backend already stores on each user message
 * (sentiment, emotion, intent) by reading the user's own chat sessions.
 * No new endpoints are required.
 */
export const useConversationInsights = () => {
  const { api, token, chatSessions } = useApp();
  const sessionIds = [...chatSessions]
    .sort((a, b) => b.id - a.id)
    .slice(0, INSIGHT_SESSION_LIMIT)
    .map((s) => s.id);

  return useQuery({
    queryKey: ["chat-insights", sessionIds],
    enabled: !!token,
    staleTime: 60_000,
    queryFn: async () => {
      const results = await Promise.allSettled(sessionIds.map((id) => api.get<ChatMessage[]>(`/chat/${id}/messages`)));
      const messages = results.flatMap((r) => (r.status === "fulfilled" ? r.value.data : []));
      return {
        userMessages: messages.filter((m) => m.sender === "user"),
        botMessages: messages.filter((m) => m.sender === "bot"),
        sessionsAnalysed: sessionIds.length,
        failed: results.filter((r) => r.status === "rejected").length,
      };
    },
  });
};

/** Count occurrences of a string field, ignoring empty values. */
export const countBy = <T,>(items: T[], pick: (item: T) => string | null | undefined): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const item of items) {
    const raw = pick(item);
    if (!raw) continue;
    const key = raw.trim().toLowerCase();
    if (!key) continue;
    out[key] = (out[key] ?? 0) + 1;
  }
  return out;
};
