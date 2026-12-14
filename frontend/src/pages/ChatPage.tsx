import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BookHeart, Download, GraduationCap, History, Moon, Sparkles, Trash2, Wind } from "lucide-react";
import { useApp } from "../context/AppContext";
import type { ChatMessage, UiMessage } from "../types/chat";
import { getErrorMessage } from "../lib/errors";
import { dayKey, formatRelativeDay, greetingForNow, parseServerDate } from "../lib/dates";
import { ChatSidebar } from "../components/chat/ChatSidebar";
import { ChatComposer } from "../components/chat/ChatComposer";
import { DaySeparator, MessageBubble, TypingIndicator } from "../components/chat/MessageBubble";
import { Alert, ConfirmDialog, LogoMark, Spinner } from "../components/ui";

// Default title lets the backend auto-name the session from the first message
const DEFAULT_TITLE = "New Chat Session";

const SUGGESTIONS = [
  { icon: GraduationCap, title: "Exam pressure", prompt: "I'm really stressed about my upcoming exams" },
  { icon: Moon, title: "Better sleep", prompt: "I can't sleep well at night lately" },
  { icon: BookHeart, title: "Feeling homesick", prompt: "I've been feeling homesick and lonely on campus" },
  { icon: Wind, title: "Calm down quickly", prompt: "Can you guide me through a breathing exercise?" },
];

const quickRepliesFor = (last?: ChatMessage): string[] => {
  if (!last) return [];
  if (last.is_crisis) return ["I need help", "Helpline Info"];
  if (last.intent === "Exam Stress") return ["Let's do Pomodoro tips", "Beat test anxiety", "I have sleep issues"];
  if (last.intent === "Stress") return ["Give me a breathing exercise", "Study break ideas", "Journaling tips"];
  if (last.intent === "Anxiety") return ["Mindfulness grounding", "Calm my panic", "Need positive affirmations"];
  return ["I am stressed", "Let's do a breathing exercise", "Can't sleep tonight"];
};

export const ChatPage: React.FC = () => {
  const { api, user, chatSessions, activeChatId, setActiveChatId, refreshSessions } = useApp();

  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [pendingChatId, setPendingChatId] = useState<number | null>(null);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [ratedMessages, setRatedMessages] = useState<Record<number, number>>({});
  const [historyOpen, setHistoryOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const activeIdRef = useRef<number | null>(activeChatId);
  const skipFetchRef = useRef<number | null>(null);
  const firstPaintRef = useRef(true);

  activeIdRef.current = activeChatId;

  // Fetch messages when activeChatId changes
  useEffect(() => {
    let cancelled = false;
    setLoadError(null);
    firstPaintRef.current = true;
    if (!activeChatId) {
      setMessages([]);
      return;
    }
    if (skipFetchRef.current === activeChatId) {
      // Session was just created locally — its messages are already in state
      skipFetchRef.current = null;
      return;
    }
    setLoadingMessages(true);
    api
      .get<ChatMessage[]>(`/chat/${activeChatId}/messages`)
      .then((res) => !cancelled && setMessages(res.data))
      .catch((err) => {
        console.error("Failed to load messages:", err);
        if (!cancelled) {
          setMessages([]);
          setLoadError(getErrorMessage(err, "Couldn't load this conversation."));
        }
      })
      .finally(() => !cancelled && setLoadingMessages(false));
    return () => {
      cancelled = true;
    };
  }, [activeChatId, api]);

  const isTyping = pendingChatId !== null && pendingChatId === activeChatId;

  // Auto scroll to the latest message
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || loadingMessages) return;
    if (messages.length === 0 && !isTyping) {
      // Welcome screen: keep the greeting in view rather than jumping to the bottom
      el.scrollTo({ top: 0 });
      return;
    }
    el.scrollTo({ top: el.scrollHeight, behavior: firstPaintRef.current ? "auto" : "smooth" });
    if (messages.length) firstPaintRef.current = false;
  }, [messages, isTyping, loadingMessages]);

  const createSession = useCallback(async (): Promise<number | null> => {
    setCreating(true);
    try {
      const res = await api.post("/chat/sessions", { title: DEFAULT_TITLE });
      return res.data.id as number;
    } catch (err) {
      console.error("Failed to create chat session:", err);
      setActionError(getErrorMessage(err, "Couldn't start a new conversation."));
      return null;
    } finally {
      setCreating(false);
    }
  }, [api]);

  const handleCreateChat = async () => {
    setActionError(null);
    const id = await createSession();
    if (id) {
      skipFetchRef.current = id;
      setMessages([]);
      setActiveChatId(id);
      setHistoryOpen(false);
      await refreshSessions();
    }
  };

  const handleSelectChat = (id: number) => {
    setActionError(null);
    setActiveChatId(id);
    setHistoryOpen(false);
  };

  const handleDeleteChat = async () => {
    const id = confirmDeleteId;
    if (!id) return;
    setDeletingId(id);
    try {
      await api.delete(`/chat/sessions/${id}`);
      if (activeIdRef.current === id) setActiveChatId(null);
      await refreshSessions();
      setConfirmDeleteId(null);
    } catch (err) {
      console.error("Failed to delete chat session:", err);
      setActionError(getErrorMessage(err, "Couldn't delete the conversation."));
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  const handleSendMessage = async (rawText: string, retryOf?: UiMessage) => {
    const text = rawText.trim();
    if (!text || pendingChatId !== null) return;
    setActionError(null);

    let chatId = activeChatId;
    if (!chatId) {
      const id = await createSession();
      if (!id) return;
      skipFetchRef.current = id;
      setMessages([]);
      setActiveChatId(id);
      activeIdRef.current = id;
      chatId = id;
    }

    // Add user message to UI immediately
    const tempId = -Date.now();
    const tempUserMsg: UiMessage = {
      id: tempId,
      chat_id: chatId,
      sender: "user",
      content: text,
      timestamp: new Date().toISOString(),
      is_crisis: false,
      pending: true,
    };
    setMessages((prev) => [...prev.filter((m) => m.id !== retryOf?.id), tempUserMsg]);
    if (!retryOf) setInputText("");
    setPendingChatId(chatId);

    try {
      const res = await api.post<ChatMessage>(`/chat/${chatId}/messages`, { content: text });
      // Only render the reply if the user is still looking at this conversation
      if (activeIdRef.current === chatId) {
        setMessages((prev) => [...prev.map((m) => (m.id === tempId ? { ...m, pending: false } : m)), res.data]);
      }
      // Update session title in sidebar if it changed from default
      refreshSessions();
    } catch (err) {
      console.error("Failed to send message:", err);
      if (activeIdRef.current === chatId) {
        setMessages((prev) => prev.map((m) => (m.id === tempId ? { ...m, pending: false, failed: true } : m)));
        setActionError(getErrorMessage(err, "Your message wasn't delivered."));
      }
    } finally {
      setPendingChatId(null);
    }
  };

  const handleFeedback = useCallback(
    async (messageId: number, rating: number) => {
      setRatedMessages((prev) => ({ ...prev, [messageId]: rating }));
      try {
        await api.post("/feedback", { message_id: messageId, rating, comment: "Rated via quick stars UI" });
      } catch (err) {
        console.error("Failed to submit feedback:", err);
        setRatedMessages((prev) => {
          const next = { ...prev };
          delete next[messageId];
          return next;
        });
        setActionError(getErrorMessage(err, "Couldn't save your rating."));
      }
    },
    [api]
  );

  // Stable callback for memoised bubbles that always calls the latest send handler
  const sendRef = useRef(handleSendMessage);
  sendRef.current = handleSendMessage;
  const handleRetry = useCallback((m: UiMessage) => sendRef.current(m.content, m), []);

  // Download transcript through the authenticated API client (Bearer header)
  const handleExport = async () => {
    if (!activeChatId) return;
    setExporting(true);
    try {
      const res = await api.get(`/chat/${activeChatId}/export`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data as Blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `mindmate_chat_${activeChatId}.txt`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to export transcript:", err);
      setActionError("Couldn't export the transcript. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  const activeSession = chatSessions.find((s) => s.id === activeChatId);
  const lastBotMessage = useMemo(() => [...messages].reverse().find((m) => m.sender === "bot"), [messages]);
  const quickReplies = quickRepliesFor(lastBotMessage);
  const showWelcome = !loadingMessages && !loadError && messages.length === 0 && !isTyping;

  // Group messages by calendar day for separators
  const rendered = useMemo(() => {
    const out: React.ReactNode[] = [];
    let lastDay = "";
    for (const msg of messages) {
      const key = dayKey(parseServerDate(msg.timestamp));
      if (key !== lastDay) {
        out.push(<DaySeparator key={`day-${key}`} label={formatRelativeDay(msg.timestamp)} />);
        lastDay = key;
      }
      out.push(
        <MessageBubble key={msg.id} message={msg} username={user?.username} rating={ratedMessages[msg.id] || 0} onRate={handleFeedback} onRetry={handleRetry} />
      );
    }
    return out;
  }, [messages, user?.username, ratedMessages, handleFeedback, handleRetry]);

  const sidebarProps = {
    sessions: chatSessions,
    activeId: activeChatId,
    onSelect: handleSelectChat,
    onNew: handleCreateChat,
    onDelete: (id: number) => setConfirmDeleteId(id),
    creating,
    deletingId,
  };

  return (
    <div className="flex min-h-0 flex-1">
      {/* Conversation history */}
      <aside className="hidden w-72 shrink-0 border-r border-line bg-surface md:block">
        <ChatSidebar {...sidebarProps} />
      </aside>

      {historyOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Conversation history">
          <div className="absolute inset-0 bg-ink/30 backdrop-blur-[2px] animate-fade-in" onClick={() => setHistoryOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[300px] max-w-[85vw] bg-surface shadow-lift animate-slide-in-left">
            <ChatSidebar {...sidebarProps} onClose={() => setHistoryOpen(false)} />
          </div>
        </div>
      )}

      {/* Chat window */}
      <section className="flex min-w-0 flex-1 flex-col" aria-label="Conversation">
        <div className="flex h-14 shrink-0 items-center gap-2 border-b border-line bg-surface/60 px-3 backdrop-blur sm:px-5">
          <button
            onClick={() => setHistoryOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink md:hidden"
            aria-label="Open conversation history"
          >
            <History className="h-[18px] w-[18px]" />
          </button>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-sm font-semibold text-ink">{activeSession?.title ?? "New conversation"}</h2>
            <p className="truncate text-xs text-ink-subtle">Wellness support · answers draw on a curated guidance library</p>
          </div>
          {activeChatId && (
            <div className="flex items-center gap-1">
              <button
                onClick={handleExport}
                disabled={exporting || messages.length === 0}
                className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink disabled:opacity-50"
                title="Export transcript"
              >
                {exporting ? <Spinner size="sm" /> : <Download className="h-4 w-4" />}
                <span className="hidden sm:inline">Export</span>
              </button>
              <button
                onClick={() => setConfirmDeleteId(activeChatId)}
                className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-ink-muted transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-400/10 dark:hover:text-rose-400"
                title="Delete conversation"
              >
                <Trash2 className="h-4 w-4" />
                <span className="hidden sm:inline">Delete</span>
              </button>
            </div>
          )}
        </div>

        {/* Message feed */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin" aria-live="polite" aria-busy={loadingMessages}>
          <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6">
            {loadingMessages ? (
              <div className="flex h-64 items-center justify-center">
                <Spinner size="lg" />
              </div>
            ) : loadError ? (
              <Alert tone="error" title="Couldn't open this conversation">
                {loadError}
              </Alert>
            ) : showWelcome ? (
              <div className="flex flex-col items-center pt-6 text-center sm:pt-12">
                <LogoMark className="h-12 w-12" />
                <h1 className="mt-5 text-2xl font-bold tracking-tight text-ink sm:text-[28px]">
                  {greetingForNow()}
                  {user?.username ? <span className="capitalize">, {user.username}</span> : null}
                </h1>
                <p className="mt-2 max-w-md text-[15px] text-ink-muted">How are you feeling today? Share anything on your mind, or start with one of these.</p>
                <div className="mt-8 grid w-full gap-3 sm:grid-cols-2">
                  {SUGGESTIONS.map(({ icon: Icon, title, prompt }) => (
                    <button
                      key={title}
                      onClick={() => handleSendMessage(prompt)}
                      disabled={pendingChatId !== null || creating}
                      className="group flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 text-left shadow-soft transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card disabled:opacity-60 dark:hover:border-brand-400/30"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-400/10 dark:text-brand-300">
                        <Icon className="h-[18px] w-[18px]" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-ink">{title}</span>
                        <span className="mt-0.5 block text-sm text-ink-muted">“{prompt}”</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              rendered
            )}
            {isTyping && <TypingIndicator />}
          </div>
        </div>

        {/* Composer */}
        <div className="shrink-0 bg-gradient-to-t from-canvas via-canvas to-canvas/0 pt-2">
          <div className="mx-auto w-full max-w-3xl px-4 pb-4 sm:px-6">
            {actionError && (
              <Alert tone="error" onDismiss={() => setActionError(null)} className="mb-3">
                {actionError}
              </Alert>
            )}
            {messages.length > 0 && !isTyping && quickReplies.length > 0 && (
              <div className="mb-3 flex gap-2 overflow-x-auto pb-1 scrollbar-thin" aria-label="Suggested replies">
                <Sparkles className="mt-2 h-4 w-4 shrink-0 text-brand-400" aria-hidden />
                {quickReplies.map((reply) => (
                  <button
                    key={reply}
                    onClick={() => handleSendMessage(reply)}
                    disabled={pendingChatId !== null}
                    className="shrink-0 rounded-full border border-line bg-surface px-3.5 py-1.5 text-[13px] font-medium text-ink-muted transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 disabled:opacity-50 dark:hover:border-brand-400/30 dark:hover:bg-brand-400/10 dark:hover:text-brand-200"
                  >
                    {reply}
                  </button>
                ))}
              </div>
            )}
            <ChatComposer
              value={inputText}
              onChange={setInputText}
              onSend={(t) => handleSendMessage(t)}
              disabled={pendingChatId !== null || creating}
              autoFocus
            />
            <p className="mt-2 text-center text-[11px] text-ink-subtle">
              MindMate offers wellness support, not medical advice. In an emergency, contact local emergency services.
            </p>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={confirmDeleteId !== null}
        title="Delete this conversation?"
        description="All messages in this conversation will be permanently removed. This can't be undone."
        confirmLabel="Delete conversation"
        loading={deletingId !== null}
        onConfirm={handleDeleteChat}
        onCancel={() => setConfirmDeleteId(null)}
      />
    </div>
  );
};

export default ChatPage;
