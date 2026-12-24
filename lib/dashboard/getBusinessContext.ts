import "server-only";

import { cache } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { createClient } from "../supabase/server";

// ============================================================
// ORDERPILOT — BUSINESS CONTEXT
// Server-side authentication and company information
// ============================================================

export type BusinessProfile = {
  id: string;
  full_name: string;
  avatar_url: string | null;
  phone: string | null;
  city: string | null;
  country: string | null;
  language: string;
  currency: string;
  theme: string;
};

export type BusinessCompany = {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  category: string | null;
  city: string | null;
  country: string;
  currency: string;
  logo_url: string | null;
  cover_url: string | null;
  phone: string | null;
  email: string | null;
  instagram: string | null;
  website: string | null;
  address: string | null;
  working_hours: string | null;
  whatsapp: string | null;
  delivery_available: boolean;
  delivery_description: string | null;
  pickup_available: boolean;
  accepts_custom_orders: boolean;
  store_setup_completed: boolean;
  is_published: boolean;
  is_verified: boolean;
  created_at: string;
};

export type BusinessSubscription = {
  plan: "free" | "pro" | "business";
  status: "trialing" | "active" | "expired" | "cancelled";
  trial_started_at: string | null;
  trial_ends_at: string | null;
  current_period_end: string | null;
};

export type BusinessContext = {
  userId: string;
  email: string;

  profile: BusinessProfile;
  company: BusinessCompany;

  subscription: BusinessSubscription | null;

  firstName: string;
  displayName: string;
  initials: string;

  trialDaysLeft: number;
  isTrialActive: boolean;
  hasPaidPlan: boolean;

  planLabel: string;
  subscriptionLabel: string;
};

// ============================================================
// USER INITIALS
// ============================================================

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return "OP";
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return (
    parts[0].charAt(0) +
    parts[parts.length - 1].charAt(0)
  ).toUpperCase();
}

// ============================================================
// TRIAL CALCULATION
// ============================================================

function calculateTrialDays(
  trialEnd: string | null
): number {
  if (!trialEnd) {
    return 0;
  }

  const expiration = new Date(trialEnd).getTime();

  if (!Number.isFinite(expiration)) {
    return 0;
  }

  const remaining = expiration - Date.now();

  const millisecondsPerDay = 1000 * 60 * 60 * 24;

  return Math.max(
    0,
    Math.ceil(remaining / millisecondsPerDay)
  );
}

// ============================================================
// PLAN INFORMATION
// ============================================================

function getPlanLabel(
  subscription: BusinessSubscription | null
): string {
  switch (subscription?.plan) {
    case "business":
      return "Business";

    case "pro":
      return "Pro";

    default:
      return "Free";
  }
}

// ============================================================
// SUBSCRIPTION INFORMATION
// ============================================================

function getSubscriptionLabel(
  subscription: BusinessSubscription | null,
  trialDaysLeft: number
): string {
  if (!subscription) {
    return "Free plan";
  }

  const plan = getPlanLabel(subscription);

  if (subscription.status === "trialing") {
    if (trialDaysLeft <= 0) {
      return "Trial expired";
    }

    return `${plan} trial`;
  }

  if (subscription.status === "active") {
    return `${plan} plan`;
  }

  if (subscription.status === "expired") {
    return "Subscription expired";
  }

  if (subscription.status === "cancelled") {
    return "Subscription cancelled";
  }

  return "Free plan";
}

// ============================================================
// BUSINESS CONTEXT
// ============================================================

export const getBusinessContext = cache(
  async (): Promise<BusinessContext> => {
    await connection();

    const supabase = await createClient();

    // --------------------------------------------------------
    // 1. VERIFY AUTHENTICATED USER
    // --------------------------------------------------------

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) {
      const invalidSession =
        authError.name === "AuthSessionMissingError" ||
        authError.status === 401 ||
        authError.status === 403 ||
        authError.code === "refresh_token_not_found" ||
        authError.code === "session_not_found" ||
        authError.code === "bad_jwt";

      if (invalidSession) {
        redirect("/login?error=login_required");
      }

      console.error(
        "OrderPilot authentication error:",
        authError.message
      );

      throw new Error(
        "Unable to verify your session."
      );
    }

    if (!user) {
      redirect("/login?error=login_required");
    }

    // --------------------------------------------------------
    // 2. LOAD PROFILE AND COMPANY
    // --------------------------------------------------------

    const [profileResult, companyResult] =
      await Promise.all([
        supabase
          .from("profiles")
          .select(`
            id,
            full_name,
            avatar_url,
            phone,
            city,
            country,
            language,
            currency,
            theme
          `)
          .eq("id", user.id)
          .maybeSingle(),

        supabase
          .from("companies")
          .select(`
            id,
            owner_id,
            name,
            description,
            category,
            city,
            country,
            currency,
            logo_url,
            cover_url,
            phone,
            email,
            instagram,
            website,
            address,
            working_hours,
            whatsapp,
            delivery_available,
            delivery_description,
            pickup_available,
            accepts_custom_orders,
            store_setup_completed,
            is_published,
            is_verified,
            created_at
          `)
          .eq("owner_id", user.id)
          .order("created_at", {
            ascending: true,
          })
          .order("id", {
            ascending: true,
          })
          .limit(1)
          .maybeSingle(),
      ]);

    // --------------------------------------------------------
    // 3. HANDLE PROFILE ERRORS
    // --------------------------------------------------------

    if (profileResult.error) {
      console.error(
        "OrderPilot profile error:",
        profileResult.error.message
      );

      throw new Error(
        "Unable to load your profile."
      );
    }

    if (!profileResult.data) {
      throw new Error(
        "Your account profile could not be found."
      );
    }

    const profile =
      profileResult.data as BusinessProfile;

    // --------------------------------------------------------
    // 4. HANDLE COMPANY ERRORS
    // --------------------------------------------------------

    if (companyResult.error) {
      console.error(
        "OrderPilot company error:",
        companyResult.error.message
      );

      throw new Error(
        "Unable to load your company."
      );
    }

    if (!companyResult.data) {
      redirect("/onboarding");
    }

    const company =
      companyResult.data as BusinessCompany;

    // --------------------------------------------------------
    // 5. VERIFY COMPANY OWNERSHIP
    // --------------------------------------------------------

    if (company.owner_id !== user.id) {
      throw new Error(
        "You do not have access to this company."
      );
    }

    // --------------------------------------------------------
    // 6. LOAD SUBSCRIPTION
    // --------------------------------------------------------

    const {
      data: subscriptionData,
      error: subscriptionError,
    } = await supabase
      .from("subscriptions")
      .select(`
        plan,
        status,
        trial_started_at,
        trial_ends_at,
        current_period_end
      `)
      .eq("company_id", company.id)
      .maybeSingle();

    if (subscriptionError) {
      console.error(
        "OrderPilot subscription error:",
        subscriptionError.message
      );

      throw new Error(
        "Unable to load your subscription."
      );
    }

    const subscription =
      subscriptionData as BusinessSubscription | null;

    // --------------------------------------------------------
    // 7. CALCULATE ACCOUNT INFORMATION
    // --------------------------------------------------------

    const displayName =
      profile.full_name?.trim() ||
      user.email?.split("@")[0] ||
      "Business owner";

    const firstName =
      displayName.split(/\s+/)[0] || "Owner";

    const initials = getInitials(displayName);

    // --------------------------------------------------------
    // 8. CALCULATE SUBSCRIPTION INFORMATION
    // --------------------------------------------------------

    const trialDaysLeft =
      subscription?.status === "trialing"
        ? calculateTrialDays(
            subscription.trial_ends_at
          )
        : 0;

    const isTrialActive =
      subscription?.status === "trialing" &&
      trialDaysLeft > 0;

    const hasPaidPlan =
      subscription?.status === "active" &&
      subscription.plan !== "free" &&
      Boolean(
        subscription.current_period_end &&
          new Date(
            subscription.current_period_end
          ).getTime() > Date.now()
      );

    const planLabel =
      getPlanLabel(subscription);

    const subscriptionLabel =
      getSubscriptionLabel(
        subscription,
        trialDaysLeft
      );

    // --------------------------------------------------------
    // 9. RETURN BUSINESS CONTEXT
    // --------------------------------------------------------

    return {
      userId: user.id,

      email: user.email ?? "",

      profile,
      company,
      subscription,

      firstName,
      displayName,
      initials,

      trialDaysLeft,
      isTrialActive,
      hasPaidPlan,

      planLabel,
      subscriptionLabel,
    };
  }
);