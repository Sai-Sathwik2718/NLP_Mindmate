import React, { useMemo, useState } from "react";
import { Bookmark, BookmarkCheck, Calendar, Clock, LifeBuoy, Mail, MapPin, Search, Users } from "lucide-react";
import { BVRIT_CLUBS, BVRIT_EVENTS, BVRIT_FACULTY_SUPPORT, BVRIT_WELLNESS_RESOURCES, COUNSELING_OFFICE } from "../data/campus";
import { startOfDay } from "../lib/dates";
import { PageContainer } from "../components/layout/AppShell";
import { Alert, Badge, Card, CardHeader, EmptyState, PageHeader, SegmentedControl } from "../components/ui";

type Tab = "support" | "clubs" | "events";
const SAVED_KEY = "mm_campus_saved";

/** Bookmarks are a personal convenience kept on this device only. */
const useSaved = () => {
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
    } catch {
      return [];
    }
  });
  const toggle = (id: string) =>
    setSaved((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      } catch {
        /* non-essential */
      }
      return next;
    });
  return { saved, toggle };
};

const SaveButton: React.FC<{ active: boolean; onClick: () => void; label: string }> = ({ active, onClick, label }) => (
  <button
    onClick={onClick}
    aria-pressed={active}
    aria-label={active ? `Remove ${label} from saved` : `Save ${label}`}
    className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors ${
      active ? "bg-brand-50 text-brand-700 dark:bg-brand-400/10 dark:text-brand-300" : "text-ink-muted hover:bg-surface-muted hover:text-ink"
    }`}
  >
    {active ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
    {active ? "Saved" : "Save"}
  </button>
);

export const CampusPage: React.FC = () => {
  const [tab, setTab] = useState<Tab>("support");
  const [query, setQuery] = useState("");
  const { saved, toggle } = useSaved();

  const clubs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? BVRIT_CLUBS.filter((c) => `${c.name} ${c.category} ${c.description}`.toLowerCase().includes(q)) : BVRIT_CLUBS;
  }, [query]);

  const events = useMemo(() => {
    const today = startOfDay(new Date());
    return BVRIT_EVENTS.map((e) => ({ ...e, when: new Date(`${e.date}T00:00:00`) }))
      .map((e) => ({ ...e, past: e.when < today }))
      .sort((a, b) => Number(a.past) - Number(b.past) || a.when.getTime() - b.when.getTime());
  }, []);

  return (
    <PageContainer wide>
      <PageHeader
        eyebrow="Campus life · BVRIT Narsapur"
        title="Support & community on campus"
        description="People to talk to, communities to join, and events to look forward to — connection is one of the best buffers against stress."
        actions={
          <SegmentedControl<Tab>
            size="md"
            label="Campus sections"
            value={tab}
            onChange={setTab}
            options={[
              { value: "support", label: "Support", icon: <LifeBuoy /> },
              { value: "clubs", label: "Clubs", icon: <Users /> },
              { value: "events", label: "Events", icon: <Calendar /> },
            ]}
          />
        }
      />

      {tab === "support" && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid gap-4 md:grid-cols-3">
            {BVRIT_FACULTY_SUPPORT.map((f) => (
              <Card key={f.name}>
                <div className="flex items-center gap-2 text-brand-700 dark:text-brand-300">
                  <f.icon className="h-4 w-4" />
                  <span className="eyebrow text-brand-700 dark:text-brand-300">{f.role}</span>
                </div>
                <p className="mt-3 text-base font-semibold text-ink">{f.name}</p>
                <p className="mt-0.5 text-sm text-ink-muted">{f.dept}</p>
                <a href={`mailto:${f.email}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300">
                  <Mail className="h-4 w-4" /> {f.email}
                </a>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader icon={<LifeBuoy />} title="Wellness resources" description="Dedicated support channels available across campus" />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {BVRIT_WELLNESS_RESOURCES.map((r) => (
                <div key={r.title} className="rounded-xl border border-line bg-surface-muted/60 p-4">
                  <div className="flex items-center gap-2">
                    <r.icon className="h-4 w-4 text-brand-600 dark:text-brand-300" />
                    <p className="text-sm font-semibold text-ink">{r.title}</p>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{r.desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 grid gap-4 border-t border-line pt-5 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ink-subtle" />
                <div>
                  <p className="font-semibold text-ink">Office location</p>
                  <p className="text-ink-muted">{COUNSELING_OFFICE.location}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-ink-subtle" />
                <div>
                  <p className="font-semibold text-ink">Office hours</p>
                  <p className="text-ink-muted">{COUNSELING_OFFICE.hours}</p>
                </div>
              </div>
            </div>
          </Card>

          <Alert tone="warning" title="In an emergency">
            If you are experiencing a mental health emergency, please contact your nearest healthcare provider, a trusted family member, a faculty mentor, or local emergency services immediately.
          </Alert>
        </div>
      )}

      {tab === "clubs" && (
        <div className="animate-fade-in">
          <div className="relative mb-5 max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search clubs and chapters" aria-label="Search clubs" className="field-control h-10 pl-10" />
          </div>
          {clubs.length === 0 ? (
            <Card>
              <EmptyState compact icon={<Search />} title={`No clubs match “${query}”`} description="Try a different keyword, like “technical” or “sports”." />
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {clubs.map((club) => (
                <Card key={club.id} interactive className="flex flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-400/10 dark:text-brand-300">
                      <club.icon className="h-5 w-5" />
                    </span>
                    <Badge>{club.category}</Badge>
                  </div>
                  <p className="mt-4 text-[15px] font-semibold text-ink">{club.name}</p>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-ink-muted">{club.description}</p>
                  <div className="mt-4 flex justify-end border-t border-line pt-3">
                    <SaveButton active={saved.includes(`club-${club.id}`)} onClick={() => toggle(`club-${club.id}`)} label={club.name} />
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "events" && (
        <div className="grid gap-4 animate-fade-in md:grid-cols-2">
          {events.map((ev) => (
            <Card key={ev.id} className={`flex flex-col ${ev.past ? "opacity-75" : ""}`}>
              <div className="flex items-center justify-between gap-3">
                <Badge tone={ev.past ? "neutral" : "brand"}>{ev.category}</Badge>
                {ev.past ? <Badge>Past event</Badge> : null}
              </div>
              <p className="mt-3 text-[15px] font-semibold text-ink">{ev.title}</p>
              <dl className="mt-3 flex-1 space-y-1.5 text-sm text-ink-muted">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 shrink-0 text-ink-subtle" />
                  <dd>{ev.when.toLocaleDateString(undefined, { weekday: "short", month: "long", day: "numeric", year: "numeric" })}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0 text-ink-subtle" />
                  <dd>{ev.location}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 shrink-0 text-ink-subtle" />
                  <dd>{ev.organizer}</dd>
                </div>
              </dl>
              {!ev.past && (
                <div className="mt-4 flex justify-end border-t border-line pt-3">
                  <SaveButton active={saved.includes(`event-${ev.id}`)} onClick={() => toggle(`event-${ev.id}`)} label={ev.title} />
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </PageContainer>
  );
};

export default CampusPage;
