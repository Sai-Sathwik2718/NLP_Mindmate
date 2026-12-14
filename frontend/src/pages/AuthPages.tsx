import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { ArrowLeft, Lock, Mail, MessageCircle, HeartPulse, ShieldCheck, User as UserIcon } from "lucide-react";
import { useApp } from "../context/AppContext";
import { getErrorMessage } from "../lib/errors";
import { Alert, Button, Logo, PasswordField, TextField } from "../components/ui";
import { ThemeToggle } from "../components/layout/Topbar";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// --- Shared split-screen layout ---
const AuthLayout: React.FC<{ title: string; subtitle: React.ReactNode; children: React.ReactNode; footer?: React.ReactNode }> = ({ title, subtitle, children, footer }) => (
  <div className="flex min-h-dvh bg-canvas">
    {/* Brand panel */}
    <aside className="relative hidden w-[44%] max-w-[620px] flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-[#2d2470] p-10 text-white lg:flex xl:p-14">
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-mist-400/20 blur-3xl" />
      <Link to="/" className="relative inline-flex items-center gap-2.5 self-start">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
            <path d="M12 20s-7-4.35-7-9.5A4 4 0 0 1 12 8a4 4 0 0 1 7 2.5C19 15.65 12 20 12 20Z" fill="currentColor" />
          </svg>
        </span>
        <span className="text-[15px] font-bold">MindMate AI</span>
      </Link>

      <div className="relative">
        <h2 className="max-w-md text-3xl font-bold leading-tight tracking-tight xl:text-4xl">A calmer way to check in with yourself.</h2>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/75">
          Talk things through, track how you feel day to day, and notice patterns — all in one private space built for student life.
        </p>
        <ul className="mt-10 space-y-4">
          {[
            { icon: MessageCircle, text: "Supportive chat that understands stress, exams and homesickness" },
            { icon: HeartPulse, text: "Daily mood check-ins with weekly and monthly trends" },
            { icon: ShieldCheck, text: "Passwords hashed with bcrypt, sessions secured with JWT" },
          ].map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-start gap-3 text-sm text-white/85">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                <Icon className="h-4 w-4" />
              </span>
              <span className="pt-1.5">{text}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="relative text-xs text-white/55">MindMate offers wellness support, not medical advice or emergency care.</p>
    </aside>

    {/* Form panel */}
    <main className="flex flex-1 flex-col">
      <div className="flex h-16 items-center justify-between px-5 sm:px-8">
        <div className="lg:hidden">
          <Logo />
        </div>
        <Link to="/" className="hidden items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink lg:inline-flex">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>
        <ThemeToggle />
      </div>
      <div className="flex flex-1 items-center justify-center px-5 pb-12 pt-4 sm:px-8">
        <div className="w-full max-w-[400px] animate-fade-in">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[28px]">{title}</h1>
          <p className="mt-2 text-sm text-ink-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 text-center text-sm text-ink-muted">{footer}</div>}
        </div>
      </div>
    </main>
  </div>
);

const linkCls = "font-semibold text-brand-600 hover:text-brand-700 hover:underline dark:text-brand-300";

// --- 1. Login Page ---
interface LoginForm {
  username: string;
  password: string;
}

export const LoginPage: React.FC = () => {
  const { login, api } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state ?? {}) as { registered?: boolean; username?: string };
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ defaultValues: { username: state.username ?? "", password: "" } });

  const onSubmit = async ({ username, password }: LoginForm) => {
    setError(null);
    try {
      // FastAPI OAuth2PasswordRequestForm expects URLSearchParams
      const params = new URLSearchParams();
      params.append("username", username.trim());
      params.append("password", password);

      const response = await api.post("/auth/login", params, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });

      const { access_token, username: returnedUser, role } = response.data;
      await login(access_token, returnedUser, role);

      // Route depending on user role
      navigate(role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, "Couldn't sign you in."));
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue your wellness journey."
      footer={
        <>
          New to MindMate?{" "}
          <Link to="/register" className={linkCls}>
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {state.registered && !error && <Alert tone="success">Account created. Sign in to get started.</Alert>}
        {error && (
          <Alert tone="error" onDismiss={() => setError(null)}>
            {error}
          </Alert>
        )}
        <TextField
          label="Username or email"
          icon={<UserIcon />}
          autoComplete="username"
          placeholder="you@university.edu"
          autoFocus={!state.username}
          error={errors.username?.message}
          {...register("username", { required: "Enter your username or email", validate: (v) => v.trim().length > 0 || "Enter your username or email" })}
        />
        <PasswordField
          label="Password"
          icon={<Lock />}
          autoComplete="current-password"
          placeholder="Your password"
          autoFocus={!!state.username}
          labelAction={
            <Link to="/forgot-password" className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-300">
              Forgot password?
            </Link>
          }
          error={errors.password?.message}
          {...register("password", { required: "Enter your password" })}
        />
        <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
          Sign in
        </Button>
      </form>
    </AuthLayout>
  );
};

// --- 2. Register Page ---
interface RegisterForm {
  username: string;
  email: string;
  password: string;
  confirm: string;
}

const passwordStrength = (pw: string): { score: 0 | 1 | 2 | 3; label: string } => {
  if (!pw) return { score: 0, label: "" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score++;
  if (pw.length < 6) return { score: 1, label: "Too short" };
  return { score: Math.max(score, 1) as 1 | 2 | 3, label: ["", "Weak", "Good", "Strong"][Math.max(score, 1)] };
};

export const RegisterPage: React.FC = () => {
  const { api } = useApp();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({ mode: "onTouched" });
  const pw = watch("password") ?? "";
  const strength = passwordStrength(pw);

  const onSubmit = async (values: RegisterForm) => {
    setError(null);
    try {
      await api.post("/auth/register", {
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password,
      });
      navigate("/login", { state: { registered: true, username: values.username.trim() } });
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, "Couldn't create your account."));
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It takes less than a minute. Your check-ins and chats stay private to you."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className={linkCls}>
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {error && (
          <Alert tone="error" onDismiss={() => setError(null)}>
            {error}
          </Alert>
        )}
        <TextField
          label="Username"
          icon={<UserIcon />}
          autoComplete="username"
          placeholder="e.g. priya_s"
          autoFocus
          error={errors.username?.message}
          {...register("username", {
            required: "Choose a username",
            validate: (v) => {
              const t = v.trim();
              if (t.length < 3) return "Use at least 3 characters";
              if (t.length > 50) return "Use 50 characters or fewer";
              return true;
            },
          })}
        />
        <TextField
          label="Email"
          type="email"
          icon={<Mail />}
          autoComplete="email"
          placeholder="you@university.edu"
          error={errors.email?.message}
          {...register("email", {
            required: "Enter your email",
            validate: (v) => EMAIL_PATTERN.test(v.trim()) || "Enter a valid email address",
          })}
        />
        <div>
          <PasswordField
            label="Password"
            icon={<Lock />}
            autoComplete="new-password"
            placeholder="At least 6 characters"
            error={errors.password?.message}
            {...register("password", { required: "Create a password", minLength: { value: 6, message: "Use at least 6 characters" } })}
          />
          {pw && !errors.password && (
            <div className="mt-2 flex items-center gap-3" aria-live="polite">
              <div className="flex flex-1 gap-1">
                {[1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      strength.score >= i ? (strength.score === 1 ? "bg-rose-400" : strength.score === 2 ? "bg-amber-400" : "bg-emerald-500") : "bg-surface-sunken"
                    }`}
                  />
                ))}
              </div>
              <span className="w-16 text-right text-xs font-medium text-ink-muted">{strength.label}</span>
            </div>
          )}
        </div>
        <PasswordField
          label="Confirm password"
          icon={<Lock />}
          autoComplete="new-password"
          placeholder="Repeat your password"
          error={errors.confirm?.message}
          {...register("confirm", { required: "Confirm your password", validate: (v) => v === pw || "Passwords don't match" })}
        />
        <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
          Create account
        </Button>
        <p className="text-center text-xs leading-relaxed text-ink-subtle">
          MindMate provides wellness support and is not a substitute for professional care.
        </p>
      </form>
    </AuthLayout>
  );
};

// --- 3. Forgot Password Page ---
export const ForgotPasswordPage: React.FC = () => {
  const { api } = useApp();
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<{ email: string }>();

  const onSubmit = async ({ email }: { email: string }) => {
    setMsg(null);
    try {
      await api.post("/auth/forgot-password", { email: email.trim() });
      setMsg({
        type: "success",
        text: "Reset request received. Email delivery is simulated in this version, so contact your campus administrator if you still can't sign in.",
      });
      reset();
    } catch (err) {
      console.error(err);
      setMsg({ type: "error", text: getErrorMessage(err, "We couldn't find that email address.") });
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter the email you registered with and we'll start the reset process."
      footer={
        <>
          Remembered it?{" "}
          <Link to="/login" className={linkCls}>
            Back to sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {msg && (
          <Alert tone={msg.type} onDismiss={() => setMsg(null)}>
            {msg.text}
          </Alert>
        )}
        <TextField
          label="Email"
          type="email"
          icon={<Mail />}
          autoComplete="email"
          placeholder="you@university.edu"
          autoFocus
          error={errors.email?.message}
          {...register("email", { required: "Enter your email", validate: (v) => EMAIL_PATTERN.test(v.trim()) || "Enter a valid email address" })}
        />
        <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
          Send reset link
        </Button>
      </form>
    </AuthLayout>
  );
};
