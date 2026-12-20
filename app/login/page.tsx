"use client";

import Link from "next/link";

import {
  Suspense,
  useState,
  type FormEvent,
} from "react";

import { useSearchParams } from "next/navigation";

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";

import AuthLayout from "../../components/auth/AuthLayout";

import {
  createClient,
} from "../../lib/supabase/client";

const inputStyle =
  "w-full rounded-xl border border-white/10 bg-[#090C15] py-3.5 pl-11 pr-12 text-[15px] text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10";

function getLoginError(message: string) {
  const text = message.toLowerCase();

  if (text.includes("invalid login credentials")) {
    return "Incorrect email or password. Please try again.";
  }

  if (text.includes("email not confirmed")) {
    return "Please confirm your email address before signing in.";
  }

  if (text.includes("rate limit")) {
    return "Too many attempts. Please wait a few minutes.";
  }

  return "Unable to sign in. Please try again.";
}

function LoginForm() {
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const callbackError = searchParams.get("error");

  const passwordUpdated =
    searchParams.get("password") === "updated";

  const callbackMessages: Record<string, string> = {
    invalid_link:
      "This link is invalid or has expired. Please request a new one.",

    confirmation_failed:
      "We could not confirm your email. Open the link in the browser where you registered.",

    auth_failed:
      "Authentication failed. Please try again.",

    login_required:
      "Please sign in to access your account.",
  };

  const redirectError = callbackError
    ? callbackMessages[callbackError] ||
      "Authentication failed. Please try again."
    : "";

  async function handleLogin(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

      if (loginError) {
        setError(getLoginError(loginError.message));
        return;
      }

      if (!data.user || !data.session) {
        setError(
          "Unable to start your session. Please try again."
        );

        return;
      }

      window.location.assign("/onboarding");
    } catch {
      setError(
        "Connection failed. Please check your internet connection."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div>
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-500/[0.07] px-3 py-1.5 text-xs font-medium text-emerald-400">
          <ShieldCheck size={14} />
          Account access
        </div>

        <h1 className="text-3xl font-bold tracking-[-0.04em] sm:text-4xl">
          Welcome back
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          Sign in to your OrderPilot workspace.
        </p>

        {passwordUpdated && (
          <div
            role="status"
            className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-300"
          >
            <CheckCircle2
              size={18}
              className="shrink-0"
            />

            Your password has been updated.
            Sign in with your new password.
          </div>
        )}

        {(error || redirectError) && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm leading-5 text-red-300"
          >
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0"
            />

            {error || redirectError}
          </div>
        )}

        <form
          onSubmit={handleLogin}
          className="mt-8 space-y-6"
        >
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-200"
            >
              Email address
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                disabled={loading}
                className={inputStyle}
              />
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <label
                htmlFor="password"
                className="text-sm font-medium text-slate-200"
              >
                Password
              </label>

              <Link
                href="/forgot-password"
                className="text-xs font-medium text-violet-400 transition hover:text-violet-300"
              >
                Forgot password?
              </Link>
            </div>

            <div className="relative">
              <LockKeyhole
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                disabled={loading}
                className={inputStyle}
              />

              <button
                type="button"
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-white"
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 py-4 font-semibold text-white shadow-lg shadow-violet-900/25 transition-all hover:from-violet-500 hover:to-purple-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <LoaderCircle
                  size={19}
                  className="animate-spin"
                />

                Signing in...
              </>
            ) : (
              <>
                Sign in

                <ArrowRight
                  size={19}
                  className="transition-transform group-hover:translate-x-1"
                />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 border-t border-white/[0.07] pt-6 text-center">
          <p className="text-sm text-slate-400">
            Don't have an account?{" "}

            <Link
              href="/register"
              className="font-semibold text-violet-400 transition hover:text-violet-300"
            >
              Create account
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#080A12]">
          <LoaderCircle
            size={34}
            className="animate-spin text-violet-400"
          />
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}