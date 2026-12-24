"use client";

import Image from "next/image";
import Link from "next/link";

import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Crown,
  LoaderCircle,
  LogOut,
  MapPin,
  ShoppingBag,
  Sparkles,
  Store,
  UserRound,
} from "lucide-react";

import { createClient } from "../../lib/supabase/client";

type Step =
  | "loading"
  | "choice"
  | "business"
  | "customer"
  | "company-ready"
  | "error";

type Company = {
  id: string;
  name: string;
  category: string | null;
  city: string | null;
};

type Subscription = {
  plan: string;
  status: string;
  trial_ends_at: string;
};

const categories = [
  "Furniture & Interior",
  "Bakery & Confectionery",
  "Fashion & Tailoring",
  "Flowers & Gifts",
  "Construction & Renovation",
  "Printing & Advertising",
  "Handmade & Crafts",
  "Photography & Design",
  "Beauty & Personal Care",
  "Automotive Services",
  "Events & Decoration",
  "Technology & Electronics",
  "Other",
];

const inputStyle =
  "w-full rounded-xl border border-white/10 bg-[#0B0E18] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10";

const primaryButton =
  "flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-6 py-4 font-semibold text-white transition hover:from-violet-500 hover:to-purple-500 disabled:cursor-not-allowed disabled:opacity-50";

export default function OnboardingPage() {
  const [step, setStep] = useState<Step>("loading");

  const [userId, setUserId] = useState("");

  const [fullName, setFullName] = useState("");

  const [email, setEmail] = useState("");

  const [city, setCity] = useState("");

  const [companyName, setCompanyName] = useState("");

  const [category, setCategory] = useState("");

  const [description, setDescription] = useState("");

  const [company, setCompany] =
    useState<Company | null>(null);

  const [subscription, setSubscription] =
    useState<Subscription | null>(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const supabase = createClient();

        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (!active) return;

        if (userError || !user) {
          window.location.replace(
            "/login?error=login_required"
          );

          return;
        }

        setUserId(user.id);
        setEmail(user.email || "");

        const { data: profile, error: profileError } =
          await supabase
            .from("profiles")
            .select("full_name, city")
            .eq("id", user.id)
            .single();

        if (profileError || !profile) {
          throw new Error("Profile unavailable");
        }

        if (!active) return;

        setFullName(profile.full_name || "");
        setCity(profile.city || "");

        const {
          data: existingCompany,
          error: companyError,
        } = await supabase
          .from("companies")
          .select("id, name, category, city")
          .eq("owner_id", user.id)
          .order("created_at", {
            ascending: true,
          })
          .limit(1)
          .maybeSingle();

        if (companyError) {
          throw new Error("Company unavailable");
        }

        if (!active) return;

        if (existingCompany) {
          setCompany(existingCompany);

          const { data: plan } = await supabase
            .from("subscriptions")
            .select("plan, status, trial_ends_at")
            .eq("company_id", existingCompany.id)
            .maybeSingle();

          if (!active) return;

          setSubscription(plan);
          setStep("company-ready");
        } else {
          setStep("choice");
        }
      } catch {
        if (!active) return;

        setError(
          "We could not load your account. Please try again."
        );

        setStep("error");
      }
    }

    void initialize();

    return () => {
      active = false;
    };
  }, []);

  async function signOut() {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const { error: signOutError } =
        await supabase.auth.signOut({
          scope: "local",
        });

      if (signOutError) {
        throw signOutError;
      }

      window.location.replace("/login");
    } catch {
      setError("Unable to sign out. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function saveProfile() {
    const supabase = createClient();

    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        full_name: fullName.trim(),
        city: city.trim(),
      })
      .eq("id", userId)
      .select("id")
      .single();

    if (profileError) {
      throw profileError;
    }
  }

  async function createCompany(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading || !userId) return;

    setError("");

    if (
      companyName.trim().length < 2 ||
      fullName.trim().length < 2 ||
      !category ||
      !city.trim()
    ) {
      setError(
        "Please complete all required fields."
      );

      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      await saveProfile();

      const { data: createdCompany, error: insertError } =
        await supabase
          .from("companies")
          .insert({
            owner_id: userId,
            name: companyName.trim(),
            category,
            city: city.trim(),
            country: "Kazakhstan",
            description: description.trim(),
            currency: "KZT",
          })
          .select("id, name, category, city")
          .single();

      if (insertError || !createdCompany) {
        setError(
          "Unable to create your company. Please check your information and try again."
        );

        return;
      }

      setCompany(createdCompany);
      setStep("company-ready");

      const { data: plan } = await supabase
        .from("subscriptions")
        .select("plan, status, trial_ends_at")
        .eq("company_id", createdCompany.id)
        .maybeSingle();

      setSubscription(plan);
    } catch {
      setError(
        "Could not complete setup. Reload the page to check your account before trying again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function continueAsCustomer(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading || !userId) return;

    if (
      fullName.trim().length < 2 ||
      !city.trim()
    ) {
      setError("Please enter your name and city.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await saveProfile();

      window.location.assign("/workspace");
    } catch {
      setError(
        "We could not save your profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const firstName =
    fullName.trim().split(" ")[0] || "there";

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#080A12] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-64 left-1/2 h-[700px] w-[700px] -translate-x-1/2 rounded-full bg-violet-700/15 blur-[160px]"
      />

      <header className="relative z-10 mx-auto flex max-w-[1400px] items-center justify-between px-5 py-6 sm:px-10">
        <Link
          href="/"
          className="flex items-center gap-3"
        >
          <Image
            src="/orderpilot.svg"
            alt="OrderPilot"
            width={42}
            height={42}
            priority
          />

          <span className="text-xl font-bold tracking-tight">
            OrderPilot
          </span>
        </Link>

        {userId && (
          <button
            onClick={signOut}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
          >
            <LogOut size={16} />
            Sign out
          </button>
        )}
      </header>

      <section className="relative z-10 mx-auto flex min-h-[calc(100svh-160px)] max-w-[1050px] flex-col items-center justify-center px-5 py-12">
        {step === "loading" && (
          <div className="flex flex-col items-center">
            <LoaderCircle
              size={42}
              className="animate-spin text-violet-400"
            />

            <p className="mt-6 text-sm text-slate-400">
              Preparing your account...
            </p>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-6 flex w-full max-w-xl items-start gap-3 rounded-2xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-300"
          >
            <AlertCircle
              size={19}
              className="shrink-0"
            />

            {error}
          </div>
        )}

        {step === "error" && (
          <button
            onClick={() => window.location.reload()}
            className={primaryButton}
          >
            Try again
          </button>
        )}

        {step === "choice" && (
          <div className="w-full">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-sm text-violet-300">
                <Sparkles size={16} />
                Welcome to OrderPilot
              </div>

              <h1 className="mt-7 text-4xl font-bold tracking-[-0.05em] sm:text-6xl">
                Hello,{" "}
                <span className="text-violet-400">
                  {firstName}.
                </span>
              </h1>

              <p className="mt-5 text-lg text-slate-400">
                How would you like to use OrderPilot?
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              <button
                onClick={() => {
                  setError("");
                  setStep("customer");
                }}
                className="group rounded-[28px] border border-white/10 bg-[#111421] p-7 text-left transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/50 hover:bg-[#151829] sm:p-9"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/10 text-blue-400">
                  <ShoppingBag size={30} />
                </div>

                <h2 className="mt-7 text-2xl font-bold">
                  Customer
                </h2>

                <p className="mt-3 min-h-14 text-sm leading-6 text-slate-400">
                  Discover businesses and find people
                  who can bring your ideas to life.
                </p>

                <div className="mt-7 space-y-4">
                  {[
                    "Explore local businesses",
                    "Discover custom products",
                    "Find inspiration for your projects",
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 text-sm text-slate-300"
                    >
                      <Check
                        size={17}
                        className="text-blue-400"
                      />

                      {item}
                    </div>
                  ))}
                </div>

                <div className="mt-9 flex items-center justify-between border-t border-white/10 pt-6 font-semibold">
                  Continue as customer

                  <ArrowRight
                    size={20}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </div>
              </button>

              <button
                onClick={() => {
                  setError("");
                  setStep("business");
                }}
                className="group relative rounded-[28px] border border-violet-400/30 bg-gradient-to-br from-violet-500/10 to-[#111421] p-7 text-left transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/70 sm:p-9"
              >
                <div className="absolute right-6 top-7 flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-300">
                  <Crown size={14} />
                  30-day Pro trial
                </div>

                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/15 text-violet-400">
                  <BriefcaseBusiness size={30} />
                </div>

                <h2 className="mt-7 text-2xl font-bold">
                  Business
                </h2>

                <p className="mt-3 min-h-14 text-sm leading-6 text-slate-400">
                  Create your company profile and
                  prepare your business workspace.
                </p>

                <div className="mt-7 space-y-4">
                  {[
                    "Create your company profile",
                    "Set up your business account",
                    "Start your free Pro trial",
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 text-sm text-slate-300"
                    >
                      <Check
                        size={17}
                        className="text-violet-400"
                      />

                      {item}
                    </div>
                  ))}
                </div>

                <div className="mt-9 flex items-center justify-between border-t border-violet-400/15 pt-6 font-semibold text-violet-300">
                  Create a business

                  <ArrowRight
                    size={20}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </div>
              </button>
            </div>

            <p className="mt-8 text-center text-sm text-slate-500">
              Signed in as {email}
            </p>
          </div>
        )}

        {step === "business" && (
          <div className="w-full max-w-[620px] rounded-[28px] border border-white/10 bg-[#10131F] p-6 shadow-2xl sm:p-10">
            <button
              onClick={() => {
                setError("");
                setStep("choice");
              }}
              disabled={loading}
              className="mb-7 flex items-center gap-2 text-sm text-slate-400 hover:text-white"
            >
              <ArrowLeft size={16} />
              Back
            </button>

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400">
              <Store size={27} />
            </div>

            <h1 className="mt-6 text-3xl font-bold tracking-tight">
              Set up your business
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              Tell us a little about your company.
            </p>

            <form
              onSubmit={createCompany}
              className="mt-8 space-y-5"
            >
              <div>
                <label
                  htmlFor="owner-name"
                  className="mb-2 block text-sm text-slate-300"
                >
                  Your full name
                </label>

                <input
                  id="owner-name"
                  className={inputStyle}
                  required
                  minLength={2}
                  maxLength={120}
                  value={fullName}
                  onChange={(e) =>
                    setFullName(e.target.value)
                  }
                  placeholder="Your full name"
                />
              </div>

              <div>
                <label
                  htmlFor="company-name"
                  className="mb-2 block text-sm text-slate-300"
                >
                  Company name
                </label>

                <input
                  id="company-name"
                  className={inputStyle}
                  required
                  minLength={2}
                  maxLength={120}
                  value={companyName}
                  onChange={(e) =>
                    setCompanyName(e.target.value)
                  }
                  placeholder="e.g. Forma Furniture"
                />
              </div>

              <div>
                <label
                  htmlFor="category"
                  className="mb-2 block text-sm text-slate-300"
                >
                  Business category
                </label>

                <select
                  id="category"
                  className={inputStyle}
                  required
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value)
                  }
                >
                  <option value="">
                    Select a category
                  </option>

                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="business-city"
                  className="mb-2 block text-sm text-slate-300"
                >
                  City
                </label>

                <input
                  id="business-city"
                  required
                  maxLength={100}
                  className={inputStyle}
                  value={city}
                  onChange={(e) =>
                    setCity(e.target.value)
                  }
                  placeholder="e.g. Atyrau"
                />
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm text-slate-300"
                >
                  Business description
                  <span className="ml-2 text-slate-500">
                    Optional
                  </span>
                </label>

                <textarea
                  id="description"
                  rows={4}
                  maxLength={1500}
                  className={`${inputStyle} resize-none`}
                  value={description}
                  onChange={(e) =>
                    setDescription(e.target.value)
                  }
                  placeholder="Describe your products and services..."
                />
              </div>

              <div className="flex items-start gap-4 rounded-2xl border border-violet-400/20 bg-violet-500/[0.07] p-5">
                <Crown
                  size={23}
                  className="shrink-0 text-violet-400"
                />

                <div>
                  <p className="font-semibold text-violet-300">
                    30-day Pro trial
                  </p>

                  <p className="mt-1 text-sm leading-6 text-slate-400">
                    No credit card required.
                    No automatic charges.
                  </p>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`${primaryButton} w-full`}
              >
                {loading ? (
                  <>
                    <LoaderCircle
                      size={19}
                      className="animate-spin"
                    />

                    Creating your business...
                  </>
                ) : (
                  <>
                    Create business
                    <ArrowRight size={19} />
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {step === "customer" && (
          <div className="w-full max-w-[520px] rounded-[28px] border border-white/10 bg-[#10131F] p-7 sm:p-10">
            <button
              onClick={() => {
                setError("");
                setStep("choice");
              }}
              disabled={loading}
              className="mb-7 flex items-center gap-2 text-sm text-slate-400 hover:text-white"
            >
              <ArrowLeft size={16} />
              Back
            </button>

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400">
              <UserRound size={27} />
            </div>

            <h1 className="mt-6 text-3xl font-bold">
              Complete your profile
            </h1>

            <form
              onSubmit={continueAsCustomer}
              className="mt-7 space-y-5"
            >
              <div>
                <label
                  htmlFor="customer-name"
                  className="mb-2 block text-sm text-slate-300"
                >
                  Full name
                </label>

                <input
                  id="customer-name"
                  required
                  minLength={2}
                  maxLength={120}
                  className={inputStyle}
                  value={fullName}
                  onChange={(e) =>
                    setFullName(e.target.value)
                  }
                />
              </div>

              <div>
                <label
                  htmlFor="customer-city"
                  className="mb-2 block text-sm text-slate-300"
                >
                  City
                </label>

                <input
                  id="customer-city"
                  required
                  maxLength={100}
                  className={inputStyle}
                  value={city}
                  onChange={(e) =>
                    setCity(e.target.value)
                  }
                  placeholder="e.g. Atyrau"
                />
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-6 text-slate-400">
                Your profile will be saved. The marketplace
                currently uses demonstration data.
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`${primaryButton} w-full`}
              >
                {loading ? (
                  <LoaderCircle
                    size={20}
                    className="animate-spin"
                  />
                ) : (
                  <>
                    Save and explore demo
                    <ArrowRight size={19} />
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {step === "company-ready" && company && (
          <div className="w-full max-w-[600px] rounded-[28px] border border-white/10 bg-[#10131F] p-7 text-center shadow-2xl sm:p-10">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-emerald-400/20 bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 size={40} />
            </div>

            <h1 className="mt-7 text-3xl font-bold tracking-tight">
              Your business account is ready
            </h1>

            <p className="mt-4 text-sm leading-6 text-slate-400">
              Your company profile is saved in OrderPilot.
            </p>

            <div className="mt-8 space-y-4 rounded-2xl border border-white/10 bg-[#0A0D16] p-6 text-left">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
                  <Building2 size={24} />
                </div>

                <div>
                  <p className="break-words text-lg font-bold">
                    {company.name}
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    {company.category}
                  </p>
                </div>
              </div>

              <div className="h-px bg-white/10" />

              <div className="flex items-center gap-3 text-sm text-slate-300">
                <MapPin
                  size={18}
                  className="text-slate-500"
                />

                {company.city}, Kazakhstan
              </div>

              <div className="flex items-center gap-3 text-sm text-slate-300">
                <UserRound
                  size={18}
                  className="text-slate-500"
                />

                {fullName}
              </div>

              {subscription && (
                <>
                  <div className="flex items-center gap-3 text-sm text-violet-300">
                    <Crown size={18} />

                    {subscription.plan.toUpperCase()}
                    {" · "}
                    {subscription.status}
                  </div>

                  <div className="flex items-center gap-3 text-sm text-slate-300">
                    <CalendarDays
                      size={18}
                      className="text-slate-500"
                    />

                    Trial end date:{" "}
                    {new Date(
                      subscription.trial_ends_at
                    ).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </div>
                </>
              )}
            </div>

            <div className="mt-6 rounded-2xl border border-violet-400/15 bg-violet-500/[0.06] p-5 text-left">
              <div className="flex items-center gap-2 font-medium text-violet-300">
                <Sparkles size={18} />
                Workspace preview
              </div>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                Your company profile is saved.
                The interactive workspace currently
                uses sample orders and finances.
              </p>
            </div>

            <Link
              href="/workspace"
              className={`${primaryButton} mt-7 w-full`}
            >
              Explore demo workspace
              <ChevronRight size={19} />
            </Link>

            <button
              onClick={signOut}
              disabled={loading}
              className="mt-6 text-sm text-slate-400 transition hover:text-white"
            >
              Sign out
            </button>
          </div>
        )}
      </section>
    </main>
  );
}