import React, { useCallback, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bell, ChevronDown, LogOut, Menu, Moon, Settings, Sun } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useDismiss } from "../../hooks/useDismiss";
import { useMarkNotificationRead, useNotifications } from "../../hooks/useNotifications";
import { formatRelativeDay } from "../../lib/dates";
import { LogoMark } from "../ui";
import { titleForPath } from "./navigation";

const iconBtn =
  "relative flex h-10 w-10 items-center justify-center rounded-xl text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink focus-visible:shadow-focus";

export const Avatar: React.FC<{ name?: string; className?: string }> = ({ name, className = "h-9 w-9 text-sm" }) => (
  <span className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-200 to-mist-200 font-semibold uppercase text-brand-800 dark:from-brand-500/40 dark:to-mist-500/30 dark:text-brand-100 ${className}`} aria-hidden>
    {name?.charAt(0) || "?"}
  </span>
);

const NotificationMenu: React.FC = () => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);
  const { data: notifications = [], isLoading, isError } = useNotifications();
  const markRead = useMarkNotificationRead();
  const unread = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="relative" ref={ref}>
      <button className={iconBtn} onClick={() => setOpen((o) => !o)} aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} aria-expanded={open}>
        <Bell className="h-[18px] w-[18px]" />
        {unread > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand-500 ring-2 ring-surface" />}
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-surface shadow-lift animate-fade-in">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="text-sm font-semibold text-ink">Notifications</p>
            {unread > 0 && <span className="text-xs text-ink-subtle">{unread} unread</span>}
          </div>
          <div className="max-h-80 overflow-y-auto scrollbar-thin">
            {isLoading ? (
              <p className="px-4 py-6 text-center text-sm text-ink-subtle">Loading…</p>
            ) : isError ? (
              <p className="px-4 py-6 text-center text-sm text-ink-subtle">Couldn't load notifications.</p>
            ) : notifications.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <p className="text-sm font-medium text-ink">You're all caught up</p>
                <p className="mt-1 text-xs text-ink-subtle">Messages from your campus team will appear here.</p>
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {notifications.map((n) => (
                  <li key={n.id}>
                    <button
                      onClick={() => !n.is_read && markRead.mutate(n.id)}
                      className={`flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-muted ${n.is_read ? "" : "bg-brand-50/50 dark:bg-brand-400/5"}`}
                    >
                      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.is_read ? "bg-transparent" : "bg-brand-500"}`} />
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-ink">{n.title}</span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">{n.content}</span>
                        <span className="mt-1 block text-[11px] text-ink-subtle">{formatRelativeDay(n.created_at)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const UserMenu: React.FC = () => {
  const { user, logout } = useApp();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-xl py-1 pl-1 pr-2 transition-colors hover:bg-surface-muted"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
      >
        <Avatar name={user?.username} className="h-8 w-8 text-sm" />
        <span className="hidden max-w-[120px] truncate text-sm font-medium capitalize text-ink md:block">{user?.username}</span>
        <ChevronDown className="hidden h-4 w-4 text-ink-subtle md:block" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-40 mt-2 w-60 overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-lift animate-fade-in">
          <div className="px-3 py-2.5">
            <p className="truncate text-sm font-semibold capitalize text-ink">{user?.username}</p>
            <p className="truncate text-xs text-ink-subtle">{user?.email}</p>
          </div>
          <div className="my-1 h-px bg-line" />
          <Link role="menuitem" to="/profile" onClick={close} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-muted hover:bg-surface-muted hover:text-ink">
            <Settings className="h-4 w-4" /> Profile & settings
          </Link>
          <button
            role="menuitem"
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-400/10"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
};

export const ThemeToggle: React.FC<{ className?: string }> = ({ className = "" }) => {
  const { darkMode, toggleDarkMode } = useApp();
  return (
    <button onClick={toggleDarkMode} className={`${iconBtn} ${className}`} aria-label={darkMode ? "Switch to light theme" : "Switch to dark theme"} title="Toggle theme">
      {darkMode ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </button>
  );
};

export const Topbar: React.FC<{ onOpenMenu: () => void }> = ({ onOpenMenu }) => {
  const { pathname } = useLocation();
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-line bg-surface/80 px-4 backdrop-blur-md sm:px-6">
      <button className={`${iconBtn} -ml-2 lg:hidden`} onClick={onOpenMenu} aria-label="Open navigation">
        <Menu className="h-5 w-5" />
      </button>
      <Link to="/dashboard" className="lg:hidden" aria-label="Dashboard">
        <LogoMark className="h-8 w-8" />
      </Link>
      <p className="truncate text-[15px] font-semibold text-ink">{titleForPath(pathname)}</p>
      <div className="ml-auto flex items-center gap-1">
        <ThemeToggle />
        <NotificationMenu />
        <div className="mx-1 h-6 w-px bg-line" />
        <UserMenu />
      </div>
    </header>
  );
};
