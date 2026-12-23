import { Suspense } from "react";
import type { Metadata } from "next";

import DashboardOverview from "../../components/dashboard/DashboardOverview";

import { getBusinessContext } from "../../lib/dashboard/getBusinessContext";

import { createClient } from "../../lib/supabase/server";

// ============================================================
// ORDERPILOT — BUSINESS DASHBOARD
// ============================================================

export const metadata: Metadata = {
  title: "Dashboard",
};

// ============================================================
// TYPES
// ============================================================

type OrderStatus =
  | "draft"
  | "new"
  | "confirmed"
  | "preparing"
  | "in_production"
  | "ready"
  | "delivery"
  | "completed"
  | "on_hold"
  | "cancelled";

type FinancialOrder = {
  order_id: string;
  order_number: number;
  title: string;
  status: OrderStatus;
  currency: string;
  total_amount: number | string;
  net_received: number | string;
  total_expenses: number | string;
  outstanding_amount: number | string;
  expected_contribution: number | string;
  created_at: string;
  deadline: string | null;
  is_archived: boolean;
};

type PaymentRow = {
  id: string;
  payment_type: "payment" | "refund";
  amount: number | string;
  payment_date: string;
};

type ExpenseRow = {
  id: string;
  amount: number | string;
  expense_date: string;
};

type MonthlyData = {
  month: string;
  label: string;
  received: number;
  expenses: number;
  balance: number;
};

type PipelineItem = {
  status: string;
  label: string;
  count: number;
  color: string;
};

type RecentOrder = {
  id: string;
  orderNumber: number;
  title: string;
  status: string;
  amount: number;
  received: number;
  deadline: string | null;
  createdAt: string;
};

// ============================================================
// NUMBER CONVERSION
// ============================================================

function toNumber(
  value: number | string | null | undefined
): number {
  const number = Number(value ?? 0);

  return Number.isFinite(number) ? number : 0;
}

// ============================================================
// BUSINESS DATE
// ============================================================

function getBusinessDate(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Atyrau",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find(
    (part) => part.type === "year"
  )?.value;

  const month = parts.find(
    (part) => part.type === "month"
  )?.value;

  const day = parts.find(
    (part) => part.type === "day"
  )?.value;

  return `${year}-${month}-${day}`;
}

// ============================================================
// LAST SIX MONTHS
// ============================================================

function createMonthlyData(
  today: string
): MonthlyData[] {
  const result: MonthlyData[] = [];

  const year = Number(today.slice(0, 4));
  const month = Number(today.slice(5, 7));

  for (let index = 5; index >= 0; index--) {
    const date = new Date(
      Date.UTC(year, month - 1 - index, 1)
    );

    const monthKey = date
      .toISOString()
      .slice(0, 7);

    const monthLabel = date.toLocaleDateString(
      "en-US",
      {
        month: "short",
        timeZone: "UTC",
      }
    );

    result.push({
      month: monthKey,
      label: monthLabel,
      received: 0,
      expenses: 0,
      balance: 0,
    });
  }

  return result;
}

// ============================================================
// PAGINATED DATA LOADING
// ============================================================

async function loadAllRows<T>(
  loadPage: (
    from: number,
    to: number
  ) => PromiseLike<{
    data: unknown[] | null;
    error: { message: string } | null;
  }>,
  resourceName: string
): Promise<T[]> {
  const pageSize = 500;

  const rows: T[] = [];

  let from = 0;

  while (true) {
    const { data, error } = await loadPage(
      from,
      from + pageSize - 1
    );

    if (error) {
      console.error(
        `OrderPilot ${resourceName} error:`,
        error.message
      );

      throw new Error(
        `Unable to load ${resourceName}.`
      );
    }

    const currentPage = (data ?? []) as T[];

    rows.push(...currentPage);

    if (currentPage.length < pageSize) {
      break;
    }

    from += pageSize;
  }

  return rows;
}

// ============================================================
// DASHBOARD LOADING
// ============================================================

function DashboardPageLoading() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="space-y-6"
    >
      <div className="animate-pulse">
        <div className="h-9 w-64 max-w-full rounded-xl bg-white/[0.06]" />

        <div className="mt-3 h-4 w-80 max-w-full rounded-lg bg-white/[0.035]" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-[155px] animate-pulse rounded-2xl border border-white/[0.055] bg-[#10131F]"
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="h-[360px] animate-pulse rounded-2xl border border-white/[0.055] bg-[#10131F] xl:col-span-2" />

        <div className="h-[360px] animate-pulse rounded-2xl border border-white/[0.055] bg-[#10131F]" />
      </div>

      <div className="h-[300px] animate-pulse rounded-2xl border border-white/[0.055] bg-[#10131F]" />

      <span className="sr-only">
        Loading your business data...
      </span>
    </div>
  );
}

// ============================================================
// DASHBOARD DATA
// ============================================================

async function BusinessDashboardContent() {
  // ----------------------------------------------------------
  // 1. AUTHENTICATION AND OWNERSHIP
  // ----------------------------------------------------------

  const business = await getBusinessContext();

  const supabase = await createClient();

  const companyId = business.company.id;

  const currency = business.company.currency;

  const today = getBusinessDate();

  const monthlyData = createMonthlyData(today);

  const chartStartDate =
    `${monthlyData[0].month}-01`;

  // ----------------------------------------------------------
  // 2. LOAD BUSINESS DATA
  // ----------------------------------------------------------

  const [
    financialOrders,
    payments,
    expenses,
    productsResult,
    publishedProductsResult,
    categoriesResult,
  ] = await Promise.all([
    // FINANCIAL ORDERS

    loadAllRows<FinancialOrder>(
      (from, to) =>
        supabase
          .from("order_financial_summary")
          .select(`
            order_id,
            order_number,
            title,
            status,
            currency,
            total_amount,
            net_received,
            total_expenses,
            outstanding_amount,
            expected_contribution,
            created_at,
            deadline,
            is_archived
          `)
          .eq("company_id", companyId)
          .eq("currency", currency)
          .order("created_at", {
            ascending: false,
          })
          .order("order_id", {
            ascending: false,
          })
          .range(from, to),

      "financial orders"
    ),

    // PAYMENT HISTORY FOR CHART

    loadAllRows<PaymentRow>(
      (from, to) =>
        supabase
          .from("order_payments")
          .select(`
            id,
            payment_type,
            amount,
            payment_date,
            orders!inner(currency)
          `)
          .eq("company_id", companyId)
          .eq("orders.currency", currency)
          .gte("payment_date", chartStartDate)
          .lte("payment_date", today)
          .order("payment_date", {
            ascending: true,
          })
          .order("id", {
            ascending: true,
          })
          .range(from, to),

      "payment history"
    ),

    // EXPENSE HISTORY FOR CHART

    loadAllRows<ExpenseRow>(
      (from, to) =>
        supabase
          .from("order_expenses")
          .select(`
            id,
            amount,
            expense_date,
            orders!inner(currency)
          `)
          .eq("company_id", companyId)
          .eq("orders.currency", currency)
          .gte("expense_date", chartStartDate)
          .lte("expense_date", today)
          .order("expense_date", {
            ascending: true,
          })
          .order("id", {
            ascending: true,
          })
          .range(from, to),

      "expense history"
    ),

    // TOTAL PRODUCTS

    supabase
      .from("products")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("company_id", companyId)
      .neq("status", "archived"),

    // PUBLISHED PRODUCTS

    supabase
      .from("products")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("company_id", companyId)
      .eq("status", "published"),

    // PRODUCT CATEGORIES

    supabase
      .from("product_categories")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("company_id", companyId),
  ]);

  // ----------------------------------------------------------
  // 3. HANDLE DATABASE ERRORS
  // ----------------------------------------------------------

  if (productsResult.error) {
    console.error(
      "OrderPilot products error:",
      productsResult.error.message
    );

    throw new Error(
      "Unable to load your products."
    );
  }

  if (publishedProductsResult.error) {
    console.error(
      "OrderPilot published products error:",
      publishedProductsResult.error.message
    );

    throw new Error(
      "Unable to load published products."
    );
  }

  if (categoriesResult.error) {
    console.error(
      "OrderPilot categories error:",
      categoriesResult.error.message
    );

    throw new Error(
      "Unable to load product categories."
    );
  }

  // ----------------------------------------------------------
  // 4. PRODUCT STATISTICS
  // ----------------------------------------------------------

  const totalProducts =
    productsResult.count ?? 0;

  const publishedProducts =
    publishedProductsResult.count ?? 0;

  const totalCategories =
    categoriesResult.count ?? 0;

  // ----------------------------------------------------------
  // 5. FILTER ORDERS
  // ----------------------------------------------------------

  const visibleOrders = financialOrders.filter(
    (order) => !order.is_archived
  );

  const validOrders = financialOrders.filter(
    (order) =>
      order.status !== "draft" &&
      order.status !== "cancelled"
  );

  const activeOrders = visibleOrders.filter(
    (order) =>
      order.status !== "draft" &&
      order.status !== "completed" &&
      order.status !== "cancelled"
  );

  const completedOrders = validOrders.filter(
    (order) => order.status === "completed"
  );

  const overdueOrders = activeOrders.filter(
    (order) =>
      order.deadline !== null &&
      order.deadline < today
  );

  const readyOrders = activeOrders.filter(
    (order) => order.status === "ready"
  );

  const productionOrders = activeOrders.filter(
    (order) =>
      order.status === "in_production"
  );

  // ----------------------------------------------------------
  // 6. FINANCIAL CALCULATIONS
  // ----------------------------------------------------------

  const totalOrderValue = validOrders.reduce(
    (sum, order) =>
      sum + toNumber(order.total_amount),
    0
  );

  // Include recorded transactions even for archived
  // and cancelled orders.

  const totalReceived = financialOrders.reduce(
    (sum, order) =>
      sum + toNumber(order.net_received),
    0
  );

  const totalExpenses = financialOrders.reduce(
    (sum, order) =>
      sum + toNumber(order.total_expenses),
    0
  );

  const outstandingPayments = validOrders.reduce(
    (sum, order) =>
      sum + toNumber(order.outstanding_amount),
    0
  );

  const expectedContribution = validOrders.reduce(
    (sum, order) =>
      sum +
      toNumber(order.expected_contribution),
    0
  );

  const cashBalance =
    totalReceived - totalExpenses;

  const marginPercent =
    totalOrderValue > 0
      ? Number(
          (
            (expectedContribution /
              totalOrderValue) *
            100
          ).toFixed(1)
        )
      : null;

  const averageOrderValue =
    validOrders.length > 0
      ? Number(
          (
            totalOrderValue /
            validOrders.length
          ).toFixed(2)
        )
      : 0;

  // ----------------------------------------------------------
  // 7. MONTHLY PAYMENT CHART
  // ----------------------------------------------------------

  for (const payment of payments) {
    const monthKey =
      payment.payment_date.slice(0, 7);

    const month = monthlyData.find(
      (item) => item.month === monthKey
    );

    if (!month) {
      continue;
    }

    const amount = toNumber(payment.amount);

    if (payment.payment_type === "refund") {
      month.received -= amount;
    } else {
      month.received += amount;
    }
  }

  // ----------------------------------------------------------
  // 8. MONTHLY EXPENSE CHART
  // ----------------------------------------------------------

  for (const expense of expenses) {
    const monthKey =
      expense.expense_date.slice(0, 7);

    const month = monthlyData.find(
      (item) => item.month === monthKey
    );

    if (!month) {
      continue;
    }

    month.expenses += toNumber(expense.amount);
  }

  for (const month of monthlyData) {
    month.received = Number(
      month.received.toFixed(2)
    );

    month.expenses = Number(
      month.expenses.toFixed(2)
    );

    month.balance = Number(
      (
        month.received - month.expenses
      ).toFixed(2)
    );
  }

  // ----------------------------------------------------------
  // 9. ORDER PIPELINE
  // ----------------------------------------------------------

  const pipeline: PipelineItem[] = [
    {
      status: "new",
      label: "New orders",
      count: activeOrders.filter(
        (order) => order.status === "new"
      ).length,
      color: "#60A5FA",
    },

    {
      status: "confirmed",
      label: "Confirmed",
      count: activeOrders.filter(
        (order) =>
          order.status === "confirmed"
      ).length,
      color: "#A78BFA",
    },

    {
      status: "preparing",
      label: "Preparing",
      count: activeOrders.filter(
        (order) =>
          order.status === "preparing"
      ).length,
      color: "#FBBF24",
    },

    {
      status: "in_production",
      label: "In production",
      count: productionOrders.length,
      color: "#FB923C",
    },

    {
      status: "ready",
      label: "Ready",
      count: readyOrders.length,
      color: "#34D399",
    },

    {
      status: "delivery",
      label: "Delivery",
      count: activeOrders.filter(
        (order) =>
          order.status === "delivery"
      ).length,
      color: "#22D3EE",
    },

    {
      status: "on_hold",
      label: "On hold",
      count: activeOrders.filter(
        (order) =>
          order.status === "on_hold"
      ).length,
      color: "#94A3B8",
    },
  ];

  // ----------------------------------------------------------
  // 10. RECENT ORDERS
  // ----------------------------------------------------------

  const recentOrders: RecentOrder[] =
    visibleOrders.slice(0, 5).map((order) => ({
      id: order.order_id,

      orderNumber: Number(order.order_number),

      title: order.title,

      status: order.status,

      amount: toNumber(order.total_amount),

      received: toNumber(order.net_received),

      deadline: order.deadline,

      createdAt: order.created_at,
    }));

  // ----------------------------------------------------------
  // 11. STORE SETUP PROGRESS
  // ----------------------------------------------------------

  const setup = {
    companyCreated: true,

    logoUploaded: Boolean(
      business.company.logo_url
    ),

    coverUploaded: Boolean(
      business.company.cover_url
    ),

    storeConfigured:
      business.company.store_setup_completed,

    firstProductAdded: totalProducts > 0,

    firstOrderCreated: validOrders.length > 0,
  };

  const setupValues = Object.values(setup);

  const setupCompleted =
    setupValues.filter(Boolean).length;

  const setupTotal = setupValues.length;

  const setupProgress = Math.round(
    (setupCompleted / setupTotal) * 100
  );

  // ----------------------------------------------------------
  // 12. RETURN DASHBOARD
  // ----------------------------------------------------------

  return (
    <DashboardOverview
      firstName={business.firstName}
      companyName={business.company.name}
      companyCategory={
        business.company.category
      }
      city={business.company.city}
      currency={currency}
      subscriptionLabel={
        business.subscriptionLabel
      }
      trialDaysLeft={
        business.trialDaysLeft
      }
      isTrialActive={
        business.isTrialActive
      }
      stats={{
        totalOrderValue,
        totalReceived,
        totalExpenses,
        expectedContribution,
        cashBalance,
        outstandingPayments,
        marginPercent,
        averageOrderValue,

        totalOrders: validOrders.length,

        activeOrders: activeOrders.length,

        completedOrders:
          completedOrders.length,

        overdueOrders: overdueOrders.length,

        readyOrders: readyOrders.length,

        productionOrders:
          productionOrders.length,

        totalProducts,
        publishedProducts,
        totalCategories,
      }}
      monthlyData={monthlyData}
      pipeline={pipeline}
      recentOrders={recentOrders}
      setup={setup}
      setupProgress={setupProgress}
      setupCompleted={setupCompleted}
      setupTotal={setupTotal}
      availableRoutes={["/dashboard", "/dashboard/store", "/dashboard/products", "/dashboard/orders", "/dashboard/inventory", "/dashboard/business-analyst", "/dashboard/finance", "/dashboard/subscription", "/dashboard/settings"]}
    />
  );
}

// ============================================================
// DASHBOARD PAGE
// ============================================================

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardPageLoading />}>
      <BusinessDashboardContent />
    </Suspense>
  );
}