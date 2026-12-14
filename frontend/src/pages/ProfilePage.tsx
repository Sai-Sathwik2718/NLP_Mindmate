import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { KeyRound, LogOut, Monitor, Moon, Palette, ShieldCheck, Sun, UserRound } from "lucide-react";
import { useApp } from "../context/AppContext";
import { useMoodHistory } from "../hooks/useMood";
import { getErrorMessage } from "../lib/errors";
import { parseServerDate } from "../lib/dates";
import { Avatar } from "../components/layout/Topbar";
import { PageContainer } from "../components/layout/AppShell";
import { Alert, Badge, Button, Card, CardHeader, PageHeader, PasswordField, SegmentedControl } from "../components/ui";

interface PasswordForm {
  current: string;
  next: string;
  confirm: string;
}

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
    <dt className="text-sm text-ink-muted">{label}</dt>
    <dd className="text-sm font-medium text-ink">{children}</dd>
  </div>
);

const ChangePassword: React.FC = () => {
  const { api, user } = useApp();
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordForm>({ mode: "onTouched" });
  const next = watch("next") ?? "";

  const onSubmit = async (values: PasswordForm) => {
    if (!user) return;
    setMsg(null);
    // 1) Confirm the current password with the standard login endpoint
    try {
      const params = new URLSearchParams();
      params.append("username", user.username);
      params.append("password", values.current);
      await api.post("/auth/login", params, { headers: { "Content-Type": "application/x-www-form-urlencoded" } });
    } catch (err) {
      const status = (err as { response?: { status?: number } }).response?.status;
      setMsg({ type: "error", text: status === 401 ? "Your current password is incorrect." : getErrorMessage(err, "Couldn't verify your current password.") });
      return;
    }
    // 2) Apply the new password
    try {
      await api.post("/auth/reset-password", { email: user.email, new_password: values.next });
      setMsg({ type: "success", text: "Password updated. Use your new password next time you sign in." });
      reset();
    } catch (err) {
      setMsg({ type: "error", text: getErrorMessage(err, "Couldn't update your password.") });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {msg && (
        <Alert tone={msg.type} onDismiss={() => setMsg(null)}>
          {msg.text}
        </Alert>
      )}
      <PasswordField label="Current password" autoComplete="current-password" error={errors.current?.message} {...register("current", { required: "Enter your current password" })} />
      <div className="grid gap-4 sm:grid-cols-2">
        <PasswordField
          label="New password"
          autoComplete="new-password"
          hint="At least 6 characters"
          error={errors.next?.message}
          {...register("next", {
            required: "Enter a new password",
            minLength: { value: 6, message: "Use at least 6 characters" },
            validate: (v, f) => v !== f.current || "Choose a password different from your current one",
          })}
        />
        <PasswordField
          label="Confirm new password"
          autoComplete="new-password"
          error={errors.confirm?.message}
          {...register("confirm", { required: "Confirm your new password", validate: (v) => v === next || "Passwords don't match" })}
        />
      </div>
      <div className="flex justify-end">
        <Button type="submit" loading={isSubmitting}>
          Update password
        </Button>
      </div>
    </form>
  );
};

export const ProfilePage: React.FC = () => {
  const { user, chatSessions, darkMode, setDarkMode, logout } = useApp();
  const navigate = useNavigate();
  const { data: logs = [] } = useMoodHistory();

  const memberSince = user ? parseServerDate(user.created_at).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" }) : "—";

  const matchSystemTheme = () => {
    setDarkMode(window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false);
  };

  return (
    <PageContainer>
      <PageHeader eyebrow="Account" title="Profile & settings" description="Manage your account details, appearance and security." />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:self-start">
          <div className="flex flex-col items-center text-center">
            <Avatar name={user?.username} className="h-20 w-20 text-3xl" />
            <h2 className="mt-4 text-lg font-semibold capitalize text-ink">{user?.username}</h2>
            <p className="text-sm text-ink-muted">{user?.email}</p>
            <div className="mt-3 flex gap-2">
              <Badge tone={user?.role === "admin" ? "brand" : "neutral"}>{user?.role === "admin" ? "Administrator" : "Student"}</Badge>
              <Badge tone={user?.is_suspended ? "danger" : "success"}>{user?.is_suspended ? "Suspended" : "Active"}</Badge>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-line pt-5 text-center">
            <div>
              <p className="text-xl font-bold tabular-nums text-ink">{logs.length}</p>
              <p className="text-xs text-ink-muted">Mood check-ins</p>
            </div>
            <div>
              <p className="text-xl font-bold tabular-nums text-ink">{chatSessions.length}</p>
              <p className="text-xs text-ink-muted">Conversations</p>
            </div>
          </div>
          <Button
            variant="secondary"
            className="mt-6 w-full text-rose-600 dark:text-rose-400"
            leftIcon={<LogOut className="h-4 w-4" />}
            onClick={() => {
              logout();
              navigate("/");
            }}
          >
            Sign out
          </Button>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader icon={<UserRound />} title="Account information" description="Details associated with your MindMate account" />
            <dl className="divide-y divide-line">
              <Row label="Username">
                <span className="capitalize">{user?.username}</span>
              </Row>
              <Row label="Email">{user?.email}</Row>
              <Row label="Role">{user?.role === "admin" ? "Administrator" : "Student"}</Row>
              <Row label="Member since">{memberSince}</Row>
            </dl>
          </Card>

          <Card>
            <CardHeader
              icon={<Palette />}
              title="Appearance"
              description="Choose how MindMate looks on this device"
              action={
                <SegmentedControl<"light" | "dark">
                  label="Theme"
                  value={darkMode ? "dark" : "light"}
                  onChange={(v) => setDarkMode(v === "dark")}
                  options={[
                    { value: "light", label: "Light", icon: <Sun /> },
                    { value: "dark", label: "Dark", icon: <Moon /> },
                  ]}
                />
              }
            />
            <button onClick={matchSystemTheme} className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:underline dark:text-brand-300">
              <Monitor className="h-4 w-4" /> Match my system setting
            </button>
          </Card>

          <Card>
            <CardHeader icon={<KeyRound />} title="Change password" description="You'll need your current password to set a new one" />
            <ChangePassword />
          </Card>

          <Card>
            <CardHeader icon={<ShieldCheck />} title="Privacy & security" />
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />
                Your password is stored only as a bcrypt hash — never in plain text.
              </li>
              <li className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />
                Requests are authenticated with a signed JWT, and your chats and check-ins are only returned to your account.
              </li>
              <li className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />
                You can export or delete any conversation from the chat screen at any time.
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
};

export default ProfilePage;
