"use client";

import Link from "next/link";

import {
  useState,
  type FormEvent,
} from "react";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  MailCheck,
  UserRound,
} from "lucide-react";

import AuthLayout from "../../components/auth/AuthLayout";

import {
  createClient,
} from "../../lib/supabase/client";

type AccountRole = "company" | "client";

const inputStyle =
  "w-full rounded-xl border border-white/10 bg-[#090C15] py-3.5 pl-11 pr-12 text-[15px] text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10";

function passwordScore(password: string) {
  let score = 0;

  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password))
    score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (password.length < 8) {
    return Math.min(score, 1);
  }

  return Math.min(score, 4);
}

function getErrorMessage(message: string) {
  const text = message.toLowerCase();

  if (text.includes("already registered")) {
    return "This email may already be registered. Try signing in.";
  }

  if (text.includes("rate limit")) {
    return "Too many attempts. Please wait a few minutes.";
  }

  if (
    text.includes("invalid email") ||
    text.includes("email address")
  ) {
    return "Please check your email address.";
  }

  if (text.includes("password")) {
    return "Please choose a stronger password.";
  }

  if (text.includes("database error")) {
    return "We could not create your profile. Please try again later.";
  }

  return "Unable to create your account. Please try again.";
}

export default function RegisterPage() {
  const [role, setRole] = useState<AccountRole>("company");

  const [name, setName] = useState("");

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmation, setShowConfirmation] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const [success, setSuccess] = useState(false);

  const [error, setError] = useState("");

  const score = passwordScore(password);

  const strengthLabels = [
    "Too short",
    "Weak",
    "Fair",
    "Good",
    "Strong",
  ];

  const strengthColors = [
    "bg-red-500",
    "bg-red-500",
    "bg-orange-400",
    "bg-yellow-400",
    "bg-emerald-400",
  ];

  async function handleRegister(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (password.length < 8) {
      setError(
        "Your password must contain at least 8 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { data, error: registrationError } =
        await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,

          options: {
            data: {
              full_name: name.trim(),
              role,
            },

            emailRedirectTo:
              `${window.location.origin}/auth/callback?role=${role}`,
          },
        });

      if (registrationError) {
        setError(
          getErrorMessage(registrationError.message)
        );

        return;
      }

      setPassword("");
      setConfirmPassword("");

      if (data.session) {
        window.location.assign(
          role === "client" ? "/client" : "/onboarding"
        );
        return;
      }

      setSuccess(true);
    } catch {
      setError(
        "Connection failed. Please check your internet connection."
      );
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <AuthLayout>
        <div className="py-5 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-violet-400/20 bg-violet-500/10 text-violet-400">
            <MailCheck size={38} />
          </div>

          <h1 className="mt-7 text-3xl font-bold tracking-tight">
            Check your inbox
          </h1>

          <p className="mt-4 text-sm leading-6 text-slate-400">
            If your account is eligible for registration,
            a confirmation link will be sent to
          </p>

          <p className="mt-3 break-all font-semibold text-violet-300">
            {email}
          </p>

          <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.025] p-5 text-left">
            <p className="text-sm font-medium text-white">
              What happens next?
            </p>

            <div className="mt-4 space-y-3">
              {[
                "Open your email inbox.",
                "Confirm your email address.",
                role === "client"
                  ? "Open your client orders workspace."
                  : "Set up your OrderPilot company profile.",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-3 text-sm text-slate-400"
                >
                  <Check
                    size={16}
                    className="mt-0.5 shrink-0 text-emerald-400"
                  />

                  {item}
                </div>
              ))}
            </div>
          </div>

          <p className="mt-6 text-xs leading-5 text-slate-500">
            Check your spam folder if you cannot find
            the email. Open the confirmation link in
            the same browser where you registered.
          </p>

          <Link
            href="/login"
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3.5 font-semibold transition hover:bg-violet-500"
          >
            Go to sign in
            <ArrowRight size={18} />
          </Link>

          <button
            type="button"
            onClick={() => {
              setSuccess(false);
              setError("");
            }}
            className="mt-5 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={15} />
            Use another email
          </button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div>
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-300">
          <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
          Start for free
        </div>

        <h1 className="text-3xl font-bold tracking-[-0.04em] sm:text-4xl">
          Create your account
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          Join OrderPilot and bring your ideas to life.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm leading-5 text-red-300"
          >
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0"
            />

            {error}
          </div>
        )}

        <form
          onSubmit={handleRegister}
          className="mt-7 space-y-5"
        >
          <div>
            <span className="mb-2 block text-sm font-medium text-slate-200">
              Account type
            </span>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={loading}
                onClick={() => setRole("company")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition ${
                  role === "company"
                    ? "border-violet-500 bg-violet-600/20 text-white"
                    : "border-white/10 bg-[#090C15] text-slate-400 hover:border-white/20 hover:text-white"
                }`}
              >
                <Building2 size={17} />
                Company
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => setRole("client")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition ${
                  role === "client"
                    ? "border-violet-500 bg-violet-600/20 text-white"
                    : "border-white/10 bg-[#090C15] text-slate-400 hover:border-white/20 hover:text-white"
                }`}
              >
                <UserRound size={17} />
                Client
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium text-slate-200"
            >
              Full name
            </label>

            <div className="relative">
              <UserRound
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                id="name"
                type="text"
                required
                minLength={2}
                maxLength={120}
                autoComplete="name"
                placeholder="Your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputStyle}
                disabled={loading}
              />
            </div>
          </div>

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
                onChange={(e) => setEmail(e.target.value)}
                className={inputStyle}
                disabled={loading}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-200"
            >
              Password
            </label>

            <div className="relative">
              <LockKeyhole
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Create a password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                className={inputStyle}
                disabled={loading}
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

            {password.length > 0 ? (
              <div className="mt-3">
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((level) => (
                    <div
                      key={level}
                      className={`h-1 rounded-full transition-all duration-300 ${
                        level <= score
                          ? strengthColors[score]
                          : "bg-white/10"
                      }`}
                    />
                  ))}
                </div>

                <div className="mt-2 flex items-center justify-between gap-3 text-xs">
                  <span className="text-slate-500">
                    At least 8 characters
                  </span>

                  <span className="font-medium text-slate-300">
                    {strengthLabels[score]}
                  </span>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-500">
                Use at least 8 characters.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="mb-2 block text-sm font-medium text-slate-200"
            >
              Confirm password
            </label>

            <div className="relative">
              <LockKeyhole
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                id="confirm-password"
                type={
                  showConfirmation ? "text" : "password"
                }
                required
                autoComplete="new-password"
                placeholder="Repeat your password"
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(e.target.value)
                }
                className={inputStyle}
                disabled={loading}
              />

              <button
                type="button"
                aria-label={
                  showConfirmation
                    ? "Hide confirmation password"
                    : "Show confirmation password"
                }
                onClick={() =>
                  setShowConfirmation(!showConfirmation)
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-white"
              >
                {showConfirmation ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            {confirmPassword.length > 0 && (
              <p
                className={`mt-2 flex items-center gap-1.5 text-xs ${
                  password === confirmPassword
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}
              >
                {password === confirmPassword ? (
                  <>
                    <Check size={14} />
                    Passwords match
                  </>
                ) : (
                  "Passwords do not match"
                )}
              </p>
            )}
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
                Creating account...
              </>
            ) : (
              <>
                Create account

                <ArrowRight
                  size={19}
                  className="transition-transform group-hover:translate-x-1"
                />
              </>
            )}
          </button>
        </form>

        <div className="mt-7 border-t border-white/[0.07] pt-6 text-center">
          <p className="text-sm text-slate-400">
            Already have an account?{" "}

            <Link
              href="/login"
              className="font-semibold text-violet-400 transition hover:text-violet-300"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
}
