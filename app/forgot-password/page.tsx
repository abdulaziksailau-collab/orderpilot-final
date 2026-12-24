"use client";

import Link from "next/link";

import {
  useState,
  type FormEvent,
} from "react";

import {
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  KeyRound,
  LoaderCircle,
  Mail,
  MailCheck,
} from "lucide-react";

import AuthLayout from "../../components/auth/AuthLayout";
import { createClient } from "../../lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const { error: resetError } =
        await supabase.auth.resetPasswordForEmail(
          email.trim().toLowerCase(),
          {
            redirectTo:
              `${window.location.origin}/auth/callback?next=/reset-password`,
          }
        );

      if (resetError) {
        if (resetError.status === 429) {
          setError(
            "Too many requests. Please wait before trying again."
          );
        } else {
          setError(
            "Unable to send the recovery email. Please try again later."
          );
        }

        return;
      }

      setSent(true);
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
      {sent ? (
        <div className="py-4 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-emerald-400/20 bg-emerald-500/10 text-emerald-400">
            <MailCheck size={38} />
          </div>

          <h1 className="mt-7 text-3xl font-bold tracking-tight">
            Check your inbox
          </h1>

          <p className="mt-4 text-sm leading-6 text-slate-400">
            If an account exists for this email,
            you will receive a password reset link.
          </p>

          <p className="mt-4 break-all font-medium text-violet-300">
            {email}
          </p>

          <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-sm leading-6 text-slate-400">
              Open the link in the same browser
              to create your new password.
              Check your spam folder if needed.
            </p>
          </div>

          <Link
            href="/login"
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-4 font-semibold transition hover:bg-violet-500"
          >
            Back to sign in
            <ArrowRight size={18} />
          </Link>

          <button
            type="button"
            onClick={() => setSent(false)}
            className="mt-5 text-sm text-slate-400 transition hover:text-white"
          >
            Use another email
          </button>
        </div>
      ) : (
        <div>
          <div className="mb-7 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/10 text-violet-400">
            <KeyRound size={30} />
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            Forgot password?
          </h1>

          <p className="mt-4 text-sm leading-6 text-slate-400">
            Enter your email address and we will
            send you instructions to reset your password.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-300"
            >
              <AlertCircle
                size={18}
                className="shrink-0"
              />

              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="mt-7 space-y-6"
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
                  disabled={loading}
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/10 bg-[#090C15] py-3.5 pl-11 pr-4 text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 py-4 font-semibold transition hover:from-violet-500 hover:to-purple-500 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle
                    size={19}
                    className="animate-spin"
                  />
                  Sending...
                </>
              ) : (
                <>
                  Send reset link
                  <ArrowRight size={19} />
                </>
              )}
            </button>
          </form>

          <Link
            href="/login"
            className="mt-7 flex items-center justify-center gap-2 text-sm text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to sign in
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}