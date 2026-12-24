"use client";

import Link from "next/link";

import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import {
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";

import AuthLayout from "../../components/auth/AuthLayout";
import { createClient } from "../../lib/supabase/client";

const inputStyle =
  "w-full rounded-xl border border-white/10 bg-[#090C15] py-3.5 pl-11 pr-12 text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");

  const [confirmation, setConfirmation] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [checking, setChecking] = useState(true);

  const [authorized, setAuthorized] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function checkUser() {
      try {
        const supabase = createClient();

        const { data, error } =
          await supabase.auth.getUser();

        if (active) {
          setAuthorized(Boolean(data.user && !error));
        }
      } catch {
        if (active) {
          setError("Unable to verify your session.");
        }
      } finally {
        if (active) setChecking(false);
      }
    }

    void checkUser();

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading || !authorized) return;

    setError("");

    if (password.length < 8) {
      setError(
        "Your password must contain at least 8 characters."
      );

      return;
    }

    if (password !== confirmation) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { error: updateError } =
        await supabase.auth.updateUser({
          password,
        });

      if (updateError) {
        setError(
          "Unable to update your password. Choose a different password or request a new link."
        );

        return;
      }

      setPassword("");
      setConfirmation("");

      const { error: signOutError } =
        await supabase.auth.signOut({
          scope: "local",
        });

      if (signOutError) {
        setError(
          "Your password was updated, but sign-out failed. Please sign out manually."
        );

        return;
      }

      window.location.replace(
        "/login?password=updated"
      );
    } catch {
      setError(
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <AuthLayout>
        <div className="flex flex-col items-center py-12">
          <LoaderCircle
            size={34}
            className="animate-spin text-violet-400"
          />

          <p className="mt-5 text-sm text-slate-400">
            Verifying your session...
          </p>
        </div>
      </AuthLayout>
    );
  }

  if (!authorized) {
    return (
      <AuthLayout>
        <div className="py-5 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-400">
            <AlertCircle size={30} />
          </div>

          <h1 className="mt-6 text-3xl font-bold">
            Session unavailable
          </h1>

          <p className="mt-4 text-sm leading-6 text-slate-400">
            {error ||
              "Your recovery link may have expired. Please request a new one."}
          </p>

          <Link
            href="/forgot-password"
            className="mt-7 flex items-center justify-center gap-2 rounded-xl bg-violet-600 py-4 font-semibold transition hover:bg-violet-500"
          >
            Request a new link
            <ArrowRight size={18} />
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div>
        <div className="mb-7 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/10 text-violet-400">
          <ShieldCheck size={30} />
        </div>

        <h1 className="text-3xl font-bold tracking-tight">
          Create a new password
        </h1>

        <p className="mt-4 text-sm leading-6 text-slate-400">
          Choose a unique password to keep your
          OrderPilot account secure.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 flex gap-3 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-300"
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
          className="mt-7 space-y-5"
        >
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm text-slate-200"
            >
              New password
            </label>

            <div className="relative">
              <LockKeyhole
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                disabled={loading}
                placeholder="Enter a new password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                className={inputStyle}
              />

              <button
                type="button"
                aria-label="Toggle password visibility"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="confirmation"
              className="mb-2 block text-sm text-slate-200"
            >
              Confirm password
            </label>

            <div className="relative">
              <LockKeyhole
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                id="confirmation"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                disabled={loading}
                placeholder="Repeat your new password"
                value={confirmation}
                onChange={(e) =>
                  setConfirmation(e.target.value)
                }
                className={inputStyle}
              />
            </div>

            {confirmation.length > 0 && (
              <p
                className={`mt-2 flex items-center gap-2 text-xs ${
                  password === confirmation
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}
              >
                {password === confirmation && (
                  <Check size={14} />
                )}

                {password === confirmation
                  ? "Passwords match"
                  : "Passwords do not match"}
              </p>
            )}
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
                Updating password...
              </>
            ) : (
              <>
                Update password
                <ArrowRight size={19} />
              </>
            )}
          </button>
        </form>
      </div>
    </AuthLayout>
  );
}