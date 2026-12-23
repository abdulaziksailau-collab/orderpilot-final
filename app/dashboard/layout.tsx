import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";

import DashboardShell from "../../components/dashboard/DashboardShell";

import { createClient } from "../../lib/supabase/server";
import { getCompanyImageUrl } from "../../lib/storage/companyImages";

import { getBusinessContext } from "../../lib/dashboard/getBusinessContext";

// ============================================================
// ORDERPILOT — DASHBOARD LAYOUT
// ============================================================

export const metadata: Metadata = {
  title: {
    default: "Dashboard | OrderPilot",
    template: "%s | OrderPilot",
  },

  description:
    "Manage your business, orders, products and finances with OrderPilot.",

  robots: {
    index: false,
    follow: false,
  },
};

// ============================================================
// AVAILABLE DASHBOARD PAGES
// ============================================================

const availableRoutes = [
  "/dashboard",
  "/dashboard/store", "/dashboard/products", "/dashboard/orders", "/dashboard/inventory", "/dashboard/business-analyst", "/dashboard/finance", "/dashboard/subscription", "/dashboard/settings",
];

// ============================================================
// LAYOUT TYPES
// ============================================================

type DashboardLayoutProps = {
  children: ReactNode;
};

// ============================================================
// LOADING SCREEN
// ============================================================

function DashboardLoading() {
  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#080A12] px-6 text-white">
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-[450px] w-[450px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/[0.08] blur-[120px]" />

      <div className="relative flex flex-col items-center">
        <div className="relative flex h-20 w-20 items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-violet-500/15" />

          <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-violet-500 border-r-purple-500" />

          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-violet-500/10">
            <svg
              width="30"
              height="30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-violet-400"
              aria-hidden="true"
            >
              <path d="M3 17L9 11L13 15L21 7" />
              <path d="M15 7H21V13" />
            </svg>
          </div>
        </div>

        <h1 className="mt-6 text-[24px] font-bold tracking-[-0.8px]">
          OrderPilot
        </h1>

        <p
          role="status"
          className="mt-2 text-[14px] text-slate-400"
        >
          Loading your workspace...
        </p>
      </div>
    </div>
  );
}

// ============================================================
// AUTHENTICATED WORKSPACE
// ============================================================

async function AuthenticatedDashboard({
  children,
}: DashboardLayoutProps) {
  const business = await getBusinessContext();

  const supabase = await createClient();

  const companyLogoUrl = await getCompanyImageUrl(
    supabase,
    business.company.id,
    "logo",
    business.company.logo_url
  );

  return (
    <DashboardShell
      companyName={business.company.name}
      companyCategory={business.company.category}
      displayName={business.displayName}
      initials={business.initials}
      email={business.email}
      subscriptionLabel={business.subscriptionLabel}
      trialDaysLeft={business.trialDaysLeft}
      isTrialActive={business.isTrialActive}
      hasPaidPlan={business.hasPaidPlan}
      availableRoutes={availableRoutes}
      logoUrl={companyLogoUrl}
    >
      {children}
    </DashboardShell>
  );
}

// ============================================================
// ROOT DASHBOARD LAYOUT
// ============================================================

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <AuthenticatedDashboard>
        {children}
      </AuthenticatedDashboard>
    </Suspense>
  );
}