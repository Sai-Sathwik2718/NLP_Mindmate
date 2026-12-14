import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, BarChart3, BookOpen, Brain, ChevronDown, Download, HeartPulse, KeyRound, Lock, Mail, MapPin, Menu, MessageCircle, ShieldAlert, ShieldCheck, Sparkles, UserCheck, Wind, X,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { MOODS } from "../lib/mood";
import { ButtonLink, Logo, LogoMark } from "../components/ui";
import { ThemeToggle } from "../components/layout/Topbar";

const NAV_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#privacy", label: "Privacy" },
  { href: "#faq", label: "FAQ" },
];

const FEATURES = [
  { icon: MessageCircle, title: "Supportive AI chat", desc: "Talk through exam pressure, loneliness or sleep troubles. MindMate recognises what you're dealing with and responds with practical, caring guidance." },
  { icon: HeartPulse, title: "Daily mood tracking", desc: "Check in with a tap and an optional note. Weekly and monthly views show how you've really been feeling." },
  { icon: Wind, title: "Stress management", desc: "Guided 4-7-8 and box breathing, grounding exercises and daily intentions for the moments when everything feels like a lot." },
  { icon: BarChart3, title: "Personal insights", desc: "See your mood trends, the emotions that come up most, and how this week compares with the last — all from your own data." },
  { icon: BookOpen, title: "Context-aware guidance", desc: "Answers draw on a curated wellness knowledge base using semantic retrieval, with the source shown when one is used." },
  { icon: ShieldAlert, title: "Safety-first by design", desc: "Messages are checked for crisis language first. When it's detected, MindMate prioritises helpline and emergency guidance." },
];

const STEPS = [
  { n: "01", title: "Check in", desc: "Log how you feel in seconds. A quick note helps you remember what shaped your day." },
  { n: "02", title: "Talk it through", desc: "Share what's on your mind. MindMate listens for the topic and the feeling, then offers grounded next steps." },
  { n: "03", title: "Notice your patterns", desc: "Your dashboard turns check-ins and conversations into clear trends you can act on." },
];

const PIPELINE = [
  { icon: Brain, title: "Understand", desc: "Intent, sentiment and emotion are analysed with NLP models." },
  { icon: ShieldAlert, title: "Safety check", desc: "Crisis phrases are screened before anything else." },
  { icon: BookOpen, title: "Retrieve", desc: "Relevant guidance is found in the FAQ knowledge base." },
  { icon: MessageCircle, title: "Respond", desc: "A supportive reply is composed, with its source when available." },
];

const FAQS = [
  {
    q: "Is MindMate a replacement for therapy or professional help?",
    a: "No. MindMate is a wellness-support companion for students. It offers stress-management ideas, breathing exercises and a space to reflect, and points you to campus counselors and mentors. It does not diagnose or treat any condition, and it is not an emergency service.",
  },
  {
    q: "How does MindMate decide how to respond?",
    a: "Each message goes through a hybrid NLP pipeline: intent classification, sentiment and emotion analysis, and a crisis-phrase safety check. MindMate then looks for relevant guidance in a curated FAQ knowledge base using semantic search (Sentence-Transformers embeddings), falling back to supportive response templates when there's no close match.",
  },
  {
    q: "Who can see my conversations and mood logs?",
    a: "Your chats and check-ins are tied to your account and are only returned to you when you're signed in. Passwords are stored as bcrypt hashes and every request is authenticated with a JWT. Administrators see aggregate usage statistics in the admin console.",
  },
  {
    q: "Can I export or delete my conversations?",
    a: "Yes. Any conversation can be exported as a text transcript or permanently deleted from the chat screen.",
  },
];

/** Static, illustrative preview of the product UI (not real data). */
const ProductPreview: React.FC = () => (
  <div className="relative mx-auto w-full max-w-5xl text-left" aria-hidden>
    <div className="absolute -inset-x-10 -top-10 bottom-0 -z-10 rounded-[3rem] bg-gradient-to-b from-brand-200/50 to-transparent blur-3xl dark:from-brand-500/15" />
    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-lift">
      <div className="flex items-center gap-1.5 border-b border-line bg-surface-muted px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        <span className="ml-3 hidden rounded-md bg-surface px-3 py-0.5 text-[11px] text-ink-subtle sm:block">mindmate.app/chat</span>
      </div>
      <div className="grid md:grid-cols-[200px_1fr_240px]">
        {/* mini sidebar */}
        <div className="hidden border-r border-line p-4 md:block">
          <div className="mb-4 flex h-8 items-center justify-center rounded-lg bg-brand-600 text-[11px] font-semibold text-white dark:bg-brand-500">+ New conversation</div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">Today</p>
          <div className="space-y-1.5">
            <div className="rounded-lg bg-brand-50 px-2.5 py-2 text-[11px] font-medium text-brand-800 dark:bg-brand-400/10 dark:text-brand-200">Exam week nerves</div>
            <div className="px-2.5 py-2 text-[11px] text-ink-muted">Trouble sleeping</div>
          </div>
          <p className="mb-2 mt-4 text-[10px] font-semibold uppercase tracking-wider text-ink-subtle">Previous 7 days</p>
          <div className="space-y-1.5">
            <div className="px-2.5 py-2 text-[11px] text-ink-muted">Missing home</div>
            <div className="px-2.5 py-2 text-[11px] text-ink-muted">Placement prep</div>
          </div>
        </div>
        {/* chat */}
        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex justify-end">
            <div className="max-w-[80%] rounded-2xl rounded-br-md bg-brand-600 px-4 py-2.5 text-[13px] leading-relaxed text-white dark:bg-brand-500">
              I have three exams next week and I can't focus at all. I keep panicking.
            </div>
          </div>
          <div className="flex gap-2.5">
            <LogoMark className="h-7 w-7" />
            <div className="max-w-[85%] rounded-2xl rounded-tl-md border border-line bg-surface px-4 py-3 text-[13px] leading-relaxed text-ink shadow-soft">
              That sounds really overwhelming — and it makes sense to feel that way with so much at once. Let's make it smaller: pick one subject for a 25-minute focus block, then take a 5-minute break.
              <div className="mt-2.5 flex items-center gap-1.5 border-t border-line pt-2 text-[11px] text-ink-muted">
                <BookOpen className="h-3 w-3 text-brand-500" /> Source: Exam stress guide
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pl-9">
            {["Beat test anxiety", "Pomodoro tips"].map((t) => (
              <span key={t} className="rounded-full border border-line bg-surface px-3 py-1 text-[11px] font-medium text-ink-muted">
                {t}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-line bg-surface p-1.5 pl-3.5 shadow-soft">
            <span className="flex-1 text-[12px] text-ink-subtle">Share what's on your mind…</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600 text-white dark:bg-brand-500">
              <ArrowRight className="h-3.5 w-3.5 -rotate-90" />
            </span>
          </div>
        </div>
        {/* mood panel */}
        <div className="hidden border-l border-line p-5 md:block">
          <p className="text-[11px] font-semibold text-ink">This week</p>
          <div className="mt-3 grid grid-cols-7 items-end gap-1.5">
            {[60, 45, 70, 55, 80, 0, 75].map((h, i) => (
              <div key={i} className="flex h-20 items-end rounded-md bg-surface-muted p-0.5">
                {h > 0 && <div className="w-full rounded bg-[#6a4ce2] dark:bg-[#9887ef]" style={{ height: `${h}%` }} />}
              </div>
            ))}
          </div>
          <div className="mt-1.5 grid grid-cols-7 text-center text-[9px] text-ink-subtle">
            {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
              <span key={i}>{d}</span>
            ))}
          </div>
          <p className="mb-2 mt-5 text-[11px] font-semibold text-ink">How are you feeling?</p>
          <div className="grid grid-cols-5 gap-1">
            {MOODS.map(({ score, icon: Icon }) => (
              <span
                key={score}
                className={`flex h-8 items-center justify-center rounded-lg border ${score === 4 ? "border-brand-300 bg-brand-50 text-brand-600 dark:border-brand-400/40 dark:bg-brand-400/10 dark:text-brand-300" : "border-line text-ink-subtle"}`}
              >
                <Icon className="h-4 w-4" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
);

const SectionHeading: React.FC<{ eyebrow: string; title: string; desc?: string }> = ({ eyebrow, title, desc }) => (
  <div className="mx-auto mb-12 max-w-2xl text-center sm:mb-16">
    <p className="eyebrow text-brand-600 dark:text-brand-300">{eyebrow}</p>
    <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{title}</h2>
    {desc && <p className="mt-4 text-base leading-relaxed text-ink-muted sm:text-lg">{desc}</p>}
  </div>
);

export const LandingPage: React.FC = () => {
  const { token } = useApp();
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const primaryTo = token ? "/dashboard" : "/register";

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-line/70 bg-canvas/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo />
          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href} className="text-sm font-medium text-ink-muted transition-colors hover:text-ink">
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-1 sm:gap-2">
            <ThemeToggle />
            {token ? (
              <ButtonLink to="/dashboard" size="sm" className="hidden sm:inline-flex">
                Open dashboard <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            ) : (
              <>
                <Link to="/login" className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-ink-muted hover:text-ink sm:block">
                  Sign in
                </Link>
                <ButtonLink to="/register" size="sm" className="hidden sm:inline-flex">
                  Get started
                </ButtonLink>
              </>
            )}
            <button className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-muted hover:bg-surface-muted md:hidden" onClick={() => setMenuOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={menuOpen}>
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="border-t border-line bg-surface px-4 pb-4 pt-2 animate-fade-in md:hidden">
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-ink-muted hover:bg-surface-muted hover:text-ink">
                {l.label}
              </a>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3">
              {token ? (
                <ButtonLink to="/dashboard" className="col-span-2">
                  Open dashboard
                </ButtonLink>
              ) : (
                <>
                  <ButtonLink to="/login" variant="secondary">
                    Sign in
                  </ButtonLink>
                  <ButtonLink to="/register">Get started</ButtonLink>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Hero */}
        <section className="hero-wash relative overflow-hidden">
          <div className="mx-auto max-w-6xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24 lg:px-8">
            <div className="animate-fade-in">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-surface/70 px-3.5 py-1.5 text-xs font-semibold text-brand-700 shadow-soft dark:border-brand-400/25 dark:text-brand-200">
                <Sparkles className="h-3.5 w-3.5" /> Wellness support built for student life
              </span>
              <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-6xl">
                A calmer mind, <span className="bg-gradient-to-r from-brand-600 to-mist-500 bg-clip-text text-transparent dark:from-brand-300 dark:to-mist-300">one conversation</span> at a time.
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
                MindMate AI is a private space to talk through stress, track your mood and understand your patterns — with supportive, AI-assisted guidance whenever you need it.
              </p>
              <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                <ButtonLink to={primaryTo} size="lg">
                  {token ? "Go to your dashboard" : "Start your journey"} <ArrowRight className="h-4 w-4" />
                </ButtonLink>
                <a href="#features" className="inline-flex h-12 items-center justify-center rounded-xl border border-line bg-surface px-6 text-[15px] font-semibold text-ink shadow-soft transition-colors hover:bg-surface-muted">
                  Explore features
                </a>
              </div>
              <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-ink-muted">
                {[
                  { icon: Lock, t: "Private to your account" },
                  { icon: ShieldCheck, t: "Safety-first responses" },
                  { icon: HeartPulse, t: "Free for students" },
                ].map(({ icon: Icon, t }) => (
                  <li key={t} className="inline-flex items-center gap-1.5">
                    <Icon className="h-4 w-4 text-brand-500" /> {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-16 sm:mt-20">
              <ProductPreview />
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-20 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="Features" title="Everything you need to look after your mind" desc="Thoughtful tools that fit into a busy semester — no setup, no pressure." />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="rounded-2xl border border-line bg-surface p-6 shadow-soft transition-[box-shadow,transform] hover:-translate-y-0.5 hover:shadow-card">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-400/10 dark:text-brand-300">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-base font-semibold text-ink">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 border-y border-line bg-surface py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="How it works" title="Simple to start. Easy to keep up." />
            <ol className="grid gap-8 md:grid-cols-3">
              {STEPS.map((s) => (
                <li key={s.n} className="relative">
                  <span className="text-sm font-bold tabular-nums text-brand-600 dark:text-brand-300">{s.n}</span>
                  <div className="mt-3 h-px w-full bg-gradient-to-r from-brand-300 to-transparent dark:from-brand-400/40" />
                  <h3 className="mt-5 text-lg font-semibold text-ink">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{s.desc}</p>
                </li>
              ))}
            </ol>

            <div className="mt-16 rounded-2xl border border-line bg-surface-muted p-6 sm:p-8">
              <p className="eyebrow">Under the hood</p>
              <h3 className="mt-2 text-lg font-semibold text-ink">What happens when you send a message</h3>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {PIPELINE.map(({ icon: Icon, title, desc }, i) => (
                  <div key={title} className="relative rounded-xl border border-line bg-surface p-4">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-400/10 dark:text-brand-300">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="text-sm font-semibold text-ink">
                        {i + 1}. {title}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-ink-muted">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Privacy */}
        <section id="privacy" className="scroll-mt-20 py-20 sm:py-28">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div>
              <p className="eyebrow text-brand-600 dark:text-brand-300">Privacy & security</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">Your thoughts stay yours.</h2>
              <p className="mt-4 text-base leading-relaxed text-ink-muted sm:text-lg">
                Opening up takes trust. MindMate is built so your reflections are tied to your account alone, and you stay in control of what you keep.
              </p>
              <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200">
                MindMate is a wellness companion, not a medical or emergency service. If you are in crisis, contact local emergency services or someone you trust immediately.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { icon: KeyRound, t: "Hashed passwords", d: "Passwords are stored only as bcrypt hashes." },
                { icon: Lock, t: "Authenticated access", d: "Every request is verified with a signed JWT." },
                { icon: UserCheck, t: "Account-scoped data", d: "Chats and check-ins are only returned to their owner." },
                { icon: Download, t: "Export or delete", d: "Download a transcript or remove a conversation anytime." },
              ].map(({ icon: Icon, t, d }) => (
                <div key={t} className="rounded-2xl border border-line bg-surface p-5 shadow-soft">
                  <Icon className="h-5 w-5 text-brand-600 dark:text-brand-300" />
                  <p className="mt-4 text-sm font-semibold text-ink">{t}</p>
                  <p className="mt-1 text-sm text-ink-muted">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 border-t border-line bg-surface py-20 sm:py-28">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="FAQ" title="Questions, answered" />
            <div className="divide-y divide-line rounded-2xl border border-line bg-canvas">
              {FAQS.map((f, idx) => {
                const isOpen = activeFaq === idx;
                return (
                  <div key={f.q}>
                    <button
                      onClick={() => setActiveFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-${idx}`}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6"
                    >
                      <span className="text-[15px] font-semibold text-ink">{f.q}</span>
                      <ChevronDown className={`h-5 w-5 shrink-0 text-ink-subtle transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                    <div id={`faq-${idx}`} hidden={!isOpen} className="px-5 pb-5 text-sm leading-relaxed text-ink-muted sm:px-6">
                      {f.a}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-[#2d2470] px-6 py-14 text-center text-white sm:px-12">
              <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
              <h2 className="relative text-3xl font-bold tracking-tight sm:text-4xl">Start with a two-minute check-in.</h2>
              <p className="relative mx-auto mt-4 max-w-xl text-base text-white/75">Small, regular moments of reflection add up. Create your free account and see how you're really doing.</p>
              <div className="relative mt-8 flex justify-center">
                <Link to={primaryTo} className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-[15px] font-semibold text-brand-700 shadow-lift transition-transform hover:-translate-y-0.5">
                  {token ? "Go to your dashboard" : "Start your journey"} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-line bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-muted">
              A student wellness companion combining supportive chat, mood tracking and personal insights. Built for B V Raju Institute of Technology (BVRIT), Narsapur.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">Product</p>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-muted">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="hover:text-ink">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">Campus support</p>
            <ul className="mt-4 space-y-3 text-sm text-ink-muted">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ink-subtle" />
                Student Counseling Cell, BVRIT Campus, Narsapur, Medak District, Telangana - 502313
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-ink-subtle" />
                <a href="mailto:wellness@bvrit.ac.in" className="hover:text-ink">
                  wellness@bvrit.ac.in
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-ink-subtle sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>© {new Date().getFullYear()} MindMate AI · BVRIT Narsapur</p>
            <p>Not a substitute for professional care. In an emergency, contact local emergency services.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
