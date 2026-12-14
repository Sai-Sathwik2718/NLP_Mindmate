import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, AlertTriangle, BarChart3, BookOpen, Brain, Database, FileUp, MessageSquare, MessagesSquare, Plus, RefreshCw, ScrollText, Search, Smile, Star, Trash2, UserCheck, Users, UserX,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { getErrorMessage } from "../lib/errors";
import { parseServerDate } from "../lib/dates";
import { sourceLabel } from "../lib/sources";
import { RankedBars, SentimentBar } from "../components/charts/Breakdown";
import { PageContainer } from "../components/layout/AppShell";
import { Alert, Badge, Button, Card, CardHeader, ConfirmDialog, EmptyState, FullPageSpinner, PageHeader, SegmentedControl, TextArea, TextField } from "../components/ui";

interface AnalyticsData {
  summary: {
    total_users: number;
    total_chats: number;
    total_messages: number;
    dau: number;
    weekly_chats: number;
    monthly_chats: number;
    avg_mood: number;
    avg_rating: number;
    feedback_count: number;
    crisis_handled: number;
  };
  charts: {
    intents: Record<string, number>;
    sentiments: Record<string, number>;
    emotions: Record<string, number>;
    sources: Record<string, number>;
  };
  activity_feed: Array<{
    id: number;
    username: string;
    action: string;
    details: string;
    time: string;
  }>;
}

interface UserRecord {
  id: number;
  username: string;
  email: string;
  role: string;
  is_active: boolean;
  is_suspended: boolean;
  created_at: string;
}

interface FAQRecord {
  id: number;
  category: string;
  question: string;
  answer: string;
  keywords?: string;
  created_at: string;
}

type Tab = "analytics" | "users" | "faqs" | "logs";

const Kpi: React.FC<{ label: string; value: React.ReactNode; hint?: string; icon: React.ReactNode }> = ({ label, value, hint, icon }) => (
  <Card className="!p-5">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-ink-muted">{label}</p>
      <span className="text-ink-subtle [&>svg]:h-4 [&>svg]:w-4">{icon}</span>
    </div>
    <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-ink">{value}</p>
    {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
  </Card>
);

type PendingConfirm = { kind: "user" | "faq"; id: number; label: string } | null;

export const AdminPanel: React.FC = () => {
  const { api, user } = useApp();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [faqs, setFaqs] = useState<FAQRecord[]>([]);

  const [activeTab, setActiveTab] = useState<Tab>("analytics");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [confirm, setConfirm] = useState<PendingConfirm>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const [userQuery, setUserQuery] = useState("");
  const [faqQuery, setFaqQuery] = useState("");

  // FAQ Form State
  const [faqCategory, setFaqCategory] = useState("");
  const [faqQuestion, setFaqQuestion] = useState("");
  const [faqAnswer, setFaqAnswer] = useState("");
  const [faqKeywords, setFaqKeywords] = useState("");
  const [submittingFaq, setSubmittingFaq] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [analyticsRes, usersRes, faqsRes] = await Promise.all([api.get("/admin/analytics"), api.get("/admin/users"), api.get("/admin/dataset/faqs")]);
      setAnalytics(analyticsRes.data);
      setUsers(usersRes.data);
      setFaqs(faqsRes.data);
    } catch (err) {
      console.error("Failed to load admin dataset:", err);
      setLoadError(getErrorMessage(err, "Couldn't load admin data."));
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!actionMsg) return;
    const t = setTimeout(() => setActionMsg(null), 4000);
    return () => clearTimeout(t);
  }, [actionMsg]);

  const triggerMsg = (type: "success" | "error", text: string) => setActionMsg({ type, text });

  // User Actions
  const handleToggleSuspend = async (userId: number, currentStatus: boolean) => {
    setBusy(`suspend-${userId}`);
    try {
      await api.put(`/admin/users/${userId}/status`, { is_suspended: !currentStatus });
      triggerMsg("success", `Account ${currentStatus ? "reactivated" : "suspended"}.`);
      await loadData();
    } catch (err) {
      triggerMsg("error", getErrorMessage(err, "Failed to update user status."));
    } finally {
      setBusy(null);
    }
  };

  const handleConfirm = async () => {
    if (!confirm) return;
    setBusy(`${confirm.kind}-${confirm.id}`);
    try {
      if (confirm.kind === "user") {
        await api.delete(`/admin/users/${confirm.id}`);
        triggerMsg("success", "User account deleted.");
      } else {
        await api.delete(`/admin/dataset/faqs/${confirm.id}`);
        triggerMsg("success", "FAQ deleted and retrieval index updated.");
      }
      setConfirm(null);
      await loadData();
    } catch (err) {
      triggerMsg("error", getErrorMessage(err, confirm.kind === "user" ? "Failed to delete user." : "Failed to delete FAQ."));
      setConfirm(null);
    } finally {
      setBusy(null);
    }
  };

  // FAQ Actions
  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingFaq(true);
    try {
      await api.post("/admin/dataset/faqs", {
        category: faqCategory.trim(),
        question: faqQuestion.trim(),
        answer: faqAnswer.trim(),
        keywords: faqKeywords.trim() || undefined,
      });
      triggerMsg("success", "FAQ added and retrieval index updated.");
      setFaqCategory("");
      setFaqQuestion("");
      setFaqAnswer("");
      setFaqKeywords("");
      await loadData();
    } catch (err) {
      triggerMsg("error", getErrorMessage(err, "Failed to add FAQ."));
    } finally {
      setSubmittingFaq(false);
    }
  };

  const handleRetrainRAG = async () => {
    setBusy("retrain");
    try {
      await api.post("/admin/dataset/retrain");
      triggerMsg("success", "Retrieval index rebuild triggered.");
      await loadData();
    } catch (err) {
      triggerMsg("error", getErrorMessage(err, "Failed to trigger retraining."));
    } finally {
      setBusy(null);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    setBusy("upload");
    try {
      await api.post("/admin/dataset/upload", formData, { headers: { "Content-Type": "multipart/form-data" } });
      triggerMsg("success", `“${file.name}” uploaded and index rebuilt.`);
      await loadData();
    } catch (err) {
      triggerMsg("error", getErrorMessage(err, "Bulk upload failed."));
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const filteredUsers = useMemo(() => {
    const q = userQuery.trim().toLowerCase();
    return q ? users.filter((u) => `${u.username} ${u.email} ${u.role}`.toLowerCase().includes(q)) : users;
  }, [users, userQuery]);

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    return q ? faqs.filter((f) => `${f.category} ${f.question} ${f.answer} ${f.keywords ?? ""}`.toLowerCase().includes(q)) : faqs;
  }, [faqs, faqQuery]);

  const sourceData = useMemo(() => {
    const out: Record<string, number> = {};
    // Several backend sources share a label (e.g. faq / faq_dataset), so sum them
    for (const [k, v] of Object.entries(analytics?.charts.sources ?? {})) {
      const label = sourceLabel(k) ?? k;
      out[label] = (out[label] ?? 0) + v;
    }
    return out;
  }, [analytics]);

  if (loading && !analytics && !loadError) return <FullPageSpinner />;

  const s = analytics?.summary;

  return (
    <PageContainer wide>
      <PageHeader
        eyebrow="Administration"
        title="Admin console"
        description="Monitor usage and NLP behaviour, manage accounts, and curate the knowledge base used for retrieval."
        actions={
          <Button variant="secondary" onClick={loadData} loading={loading} leftIcon={<RefreshCw className="h-4 w-4" />}>
            Refresh
          </Button>
        }
      />

      <SegmentedControl<Tab>
        size="md"
        label="Admin sections"
        value={activeTab}
        onChange={setActiveTab}
        className="mb-6"
        options={[
          { value: "analytics", label: "Analytics", icon: <BarChart3 /> },
          { value: "users", label: `Users (${users.length})`, icon: <Users /> },
          { value: "faqs", label: `Knowledge base (${faqs.length})`, icon: <BookOpen /> },
          { value: "logs", label: "Activity log", icon: <ScrollText /> },
        ]}
      />

      {loadError && (
        <Alert tone="error" className="mb-6" title="Couldn't load admin data">
          {loadError}
        </Alert>
      )}
      {actionMsg && (
        <div className="fixed bottom-5 right-5 z-[60] w-[min(26rem,calc(100vw-2.5rem))] shadow-lift">
          <Alert tone={actionMsg.type} onDismiss={() => setActionMsg(null)}>
            {actionMsg.text}
          </Alert>
        </div>
      )}

      {/* ANALYTICS */}
      {activeTab === "analytics" && analytics && s && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <Kpi label="Registered users" value={s.total_users} hint={`${s.dau} active today`} icon={<Users />} />
            <Kpi label="Conversations" value={s.total_chats} hint={`${s.weekly_chats} this week · ${s.monthly_chats} this month`} icon={<MessagesSquare />} />
            <Kpi label="Avg. satisfaction" value={`${s.avg_rating} / 5`} hint={`${s.feedback_count} rating${s.feedback_count === 1 ? "" : "s"}`} icon={<Star />} />
            <Kpi label="Crisis responses" value={s.crisis_handled} hint="Safety override triggered" icon={<AlertTriangle />} />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <Kpi label="Messages" value={s.total_messages} icon={<MessageSquare />} />
            <Kpi label="Daily active users" value={s.dau} icon={<Activity />} />
            <Kpi label="Avg. mood (all users)" value={`${s.avg_mood} / 5`} icon={<Smile />} />
            <Kpi label="Knowledge base" value={faqs.length} hint="FAQ articles indexed" icon={<Database />} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader icon={<Brain />} title="Sentiment distribution" description="Across all analysed messages" />
              <SentimentBar data={analytics.charts.sentiments} />
            </Card>
            <Card>
              <CardHeader icon={<Smile />} title="Detected emotions" description="Frequency of each emotion label" />
              <RankedBars data={analytics.charts.emotions} emptyText="No emotion data recorded yet." />
            </Card>
            <Card>
              <CardHeader icon={<BookOpen />} title="Top intents" description="Most common conversation topics" />
              <RankedBars data={analytics.charts.intents} formatLabel={(k) => k} limit={8} emptyText="No intent entries recorded." />
            </Card>
            <Card>
              <CardHeader icon={<Database />} title="Response routing" description="Which strategy produced each bot reply" />
              <RankedBars data={sourceData} formatLabel={(k) => k} emptyText="No responses recorded yet." />
            </Card>
          </div>
        </div>
      )}

      {/* USERS */}
      {activeTab === "users" && (
        <Card padded={false} className="animate-fade-in">
          <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h2 className="text-[15px] font-semibold text-ink">Accounts</h2>
              <p className="text-sm text-ink-muted">Suspend, reactivate or remove user accounts.</p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
              <input type="search" value={userQuery} onChange={(e) => setUserQuery(e.target.value)} placeholder="Search users" aria-label="Search users" className="field-control h-9 pl-9 text-[13px]" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-y border-line bg-surface-muted text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                  <th scope="col" className="px-6 py-3">User</th>
                  <th scope="col" className="px-4 py-3">Role</th>
                  <th scope="col" className="px-4 py-3">Joined</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-surface-muted/60">
                    <td className="px-6 py-3">
                      <p className="font-medium capitalize text-ink">{u.username}</p>
                      <p className="text-xs text-ink-subtle">{u.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={u.role === "admin" ? "brand" : "neutral"}>{u.role}</Badge>
                    </td>
                    <td className="px-4 py-3 text-ink-muted">{parseServerDate(u.created_at).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <Badge tone={u.is_suspended ? "danger" : "success"}>{u.is_suspended ? "Suspended" : "Active"}</Badge>
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex justify-end gap-1.5">
                        {u.id !== user?.id ? (
                          <>
                            <Button
                              size="sm"
                              variant="secondary"
                              loading={busy === `suspend-${u.id}`}
                              onClick={() => handleToggleSuspend(u.id, u.is_suspended)}
                              leftIcon={u.is_suspended ? <UserCheck className="h-3.5 w-3.5" /> : <UserX className="h-3.5 w-3.5" />}
                            >
                              {u.is_suspended ? "Reactivate" : "Suspend"}
                            </Button>
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              className="hover:!bg-rose-50 hover:!text-rose-600 dark:hover:!bg-rose-400/10 dark:hover:!text-rose-400"
                              onClick={() => setConfirm({ kind: "user", id: u.id, label: u.username })}
                              aria-label={`Delete ${u.username}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </>
                        ) : (
                          <span className="text-xs text-ink-subtle">You</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredUsers.length === 0 && <p className="px-6 py-10 text-center text-sm text-ink-subtle">No users match “{userQuery}”.</p>}
          </div>
        </Card>
      )}

      {/* KNOWLEDGE BASE */}
      {activeTab === "faqs" && (
        <div className="grid gap-6 animate-fade-in lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-1">
            <Card>
              <CardHeader icon={<Plus />} title="Add an FAQ" description="New entries are indexed for retrieval immediately" />
              <form onSubmit={handleAddFaq} className="space-y-4">
                <TextField label="Category" required minLength={2} maxLength={50} value={faqCategory} onChange={(e) => setFaqCategory(e.target.value)} placeholder="Stress, Sleep, Career…" />
                <TextField label="Question" required minLength={5} maxLength={255} value={faqQuestion} onChange={(e) => setFaqQuestion(e.target.value)} placeholder="How do I manage exam stress?" />
                <TextArea label="Answer" required minLength={5} rows={5} value={faqAnswer} onChange={(e) => setFaqAnswer(e.target.value)} placeholder="Break study time into focused blocks…" />
                <TextField label="Keywords" hint="Comma separated, optional" value={faqKeywords} onChange={(e) => setFaqKeywords(e.target.value)} placeholder="exam, studies, midterms" />
                <Button type="submit" loading={submittingFaq} className="w-full" leftIcon={<Plus className="h-4 w-4" />}>
                  Add FAQ
                </Button>
              </form>
            </Card>
            <Card>
              <CardHeader icon={<Database />} title="Dataset tools" />
              <div className="space-y-2">
                <input ref={fileRef} type="file" accept=".csv,.json" onChange={handleFileUpload} className="sr-only" id="faq-upload" />
                <Button variant="secondary" className="w-full" loading={busy === "upload"} leftIcon={<FileUp className="h-4 w-4" />} onClick={() => fileRef.current?.click()}>
                  Bulk upload CSV / JSON
                </Button>
                <Button variant="secondary" className="w-full" loading={busy === "retrain"} leftIcon={<RefreshCw className="h-4 w-4" />} onClick={handleRetrainRAG}>
                  Rebuild retrieval index
                </Button>
              </div>
            </Card>
          </div>

          <Card className="lg:col-span-2" padded={false}>
            <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h2 className="text-[15px] font-semibold text-ink">FAQ catalog</h2>
                <p className="text-sm text-ink-muted">
                  {filteredFaqs.length} of {faqs.length} articles
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
                <input type="search" value={faqQuery} onChange={(e) => setFaqQuery(e.target.value)} placeholder="Search FAQs" aria-label="Search FAQs" className="field-control h-9 pl-9 text-[13px]" />
              </div>
            </div>
            {filteredFaqs.length === 0 ? (
              <EmptyState compact icon={<BookOpen />} title={faqs.length ? "No FAQs match your search" : "The knowledge base is empty"} description={faqs.length ? undefined : "Add an FAQ or upload a dataset to get started."} />
            ) : (
              <ul className="max-h-[40rem] divide-y divide-line overflow-y-auto border-t border-line scrollbar-thin">
                {filteredFaqs.map((faq) => (
                  <li key={faq.id} className="flex gap-4 px-5 py-4 sm:px-6">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="brand">{faq.category}</Badge>
                        {faq.keywords && <span className="truncate text-xs text-ink-subtle">{faq.keywords}</span>}
                      </div>
                      <p className="mt-2 text-sm font-semibold text-ink">{faq.question}</p>
                      <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink-muted">{faq.answer}</p>
                    </div>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      className="shrink-0 hover:!bg-rose-50 hover:!text-rose-600 dark:hover:!bg-rose-400/10 dark:hover:!text-rose-400"
                      onClick={() => setConfirm({ kind: "faq", id: faq.id, label: faq.question })}
                      aria-label="Delete FAQ"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}

      {/* ACTIVITY LOG */}
      {activeTab === "logs" && analytics && (
        <Card padded={false} className="animate-fade-in">
          <div className="p-5 sm:p-6">
            <h2 className="text-[15px] font-semibold text-ink">Activity log</h2>
            <p className="text-sm text-ink-muted">Recent account and system events</p>
          </div>
          {analytics.activity_feed.length === 0 ? (
            <EmptyState compact icon={<ScrollText />} title="No activity recorded yet" />
          ) : (
            <ul className="max-h-[36rem] divide-y divide-line overflow-y-auto border-t border-line scrollbar-thin">
              {analytics.activity_feed.map((log) => (
                <li key={log.id} className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
                  <span className="shrink-0 font-mono text-xs text-ink-subtle sm:w-40">{log.time}</span>
                  <span className="shrink-0 text-sm font-medium capitalize text-ink sm:w-32">{log.username}</span>
                  <Badge className="w-fit shrink-0 font-mono uppercase">{log.action}</Badge>
                  <span className="min-w-0 text-sm text-ink-muted">{log.details}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      <ConfirmDialog
        open={confirm !== null}
        title={confirm?.kind === "user" ? `Delete ${confirm.label}'s account?` : "Delete this FAQ?"}
        description={
          confirm?.kind === "user"
            ? "This permanently deletes the account and all of its conversations. This can't be undone."
            : "The article will be removed and the retrieval index rebuilt."
        }
        confirmLabel={confirm?.kind === "user" ? "Delete account" : "Delete FAQ"}
        loading={busy !== null && busy.startsWith(confirm?.kind ?? "__")}
        onConfirm={handleConfirm}
        onCancel={() => setConfirm(null)}
      />
    </PageContainer>
  );
};

export default AdminPanel;
