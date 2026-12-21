"use client";

import { useState } from "react";
import Link from "next/link";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  CircleDollarSign,
  Clock3,
  Crown,
  Image as ImageIcon,
  Layers3,
  MapPin,
  Package,
  Plus,
  ReceiptText,
  ShoppingBag,
  Sparkles,
  Store,
  TrendingUp,
  TriangleAlert,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";

// ============================================================
// TYPES
// ============================================================

type DashboardStats = {
  totalOrderValue: number;
  totalReceived: number;
  totalExpenses: number;
  expectedContribution: number;
  cashBalance: number;
  outstandingPayments: number;
  marginPercent: number | null;
  averageOrderValue: number;

  totalOrders: number;
  activeOrders: number;
  completedOrders: number;
  overdueOrders: number;
  readyOrders: number;
  productionOrders: number;

  totalProducts: number;
  publishedProducts: number;
  totalCategories: number;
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

type SetupData = {
  companyCreated: boolean;
  logoUploaded: boolean;
  coverUploaded: boolean;
  storeConfigured: boolean;
  firstProductAdded: boolean;
  firstOrderCreated: boolean;
};

type DashboardOverviewProps = {
  firstName: string;
  companyName: string;
  companyCategory: string | null;
  city: string | null;
  currency: string;

  subscriptionLabel: string;
  trialDaysLeft: number;
  isTrialActive: boolean;

  stats: DashboardStats;

  monthlyData: MonthlyData[];
  pipeline: PipelineItem[];
  recentOrders: RecentOrder[];

  setup: SetupData;
  setupProgress: number;
  setupCompleted: number;
  setupTotal: number;

  availableRoutes: string[];
};

type MetricCardProps = {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  iconClass: string;
};

type SetupTask = {
  label: string;
  description: string;
  completed: boolean;
  href: string | null;
  icon: LucideIcon;
};

// ============================================================
// ORDER STATUS INFORMATION
// ============================================================

const orderStatuses: Record<
  string,
  {
    label: string;
    className: string;
  }
> = {
  draft: {
    label: "Draft",
    className:
      "bg-slate-500/10 text-slate-400 border-slate-500/20",
  },

  new: {
    label: "New order",
    className:
      "bg-blue-500/10 text-blue-400 border-blue-500/20",
  },

  confirmed: {
    label: "Confirmed",
    className:
      "bg-violet-500/10 text-violet-400 border-violet-500/20",
  },

  preparing: {
    label: "Preparing",
    className:
      "bg-amber-500/10 text-amber-400 border-amber-500/20",
  },

  in_production: {
    label: "In production",
    className:
      "bg-orange-500/10 text-orange-400 border-orange-500/20",
  },

  ready: {
    label: "Ready",
    className:
      "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  },

  delivery: {
    label: "Delivery",
    className:
      "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  },

  completed: {
    label: "Completed",
    className:
      "bg-green-500/10 text-green-400 border-green-500/20",
  },

  on_hold: {
    label: "On hold",
    className:
      "bg-slate-500/10 text-slate-400 border-slate-500/20",
  },

  cancelled: {
    label: "Cancelled",
    className:
      "bg-red-500/10 text-red-400 border-red-500/20",
  },
};

// ============================================================
// METRIC CARD
// ============================================================

function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  iconClass,
}: MetricCardProps) {
  return (
    <div className="group relative min-w-0 overflow-hidden rounded-[22px] border border-white/[0.065] bg-[#10131F] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-violet-500/25 hover:bg-[#121624]">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] font-medium text-slate-400">
          {title}
        </span>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-105 ${iconClass}`}
        >
          <Icon size={19} strokeWidth={1.8} />
        </div>
      </div>

      <p className="mt-4 break-words text-[clamp(21px,2vw,29px)] font-bold tracking-[-1px] text-white tabular-nums">
        {value}
      </p>

      <p className="mt-2 text-[12px] leading-5 text-slate-500">
        {description}
      </p>
    </div>
  );
}

// ============================================================
// DASHBOARD OVERVIEW
// ============================================================

export default function DashboardOverview({
  firstName,
  companyName,
  companyCategory,
  city,
  currency,

  subscriptionLabel,
  trialDaysLeft,
  isTrialActive,

  stats,
  monthlyData,
  pipeline,
  recentOrders,

  setup,
  setupProgress,
  setupCompleted,
  setupTotal,

  availableRoutes,
}: DashboardOverviewProps) {
  const [chartMode, setChartMode] = useState<
    "overview" | "balance"
  >("overview");

  const [setupVisible, setSetupVisible] =
    useState(true);

  const [setupExpanded, setSetupExpanded] =
    useState(false);

  // ==========================================================
  // FINANCIAL FORMATTING
  // ==========================================================

  const currencySymbols: Record<string, string> = {
    KZT: "₸",
    USD: "$",
    EUR: "€",
    RUB: "₽",
  };

  function formatMoney(value: number): string {
    const formatted = new Intl.NumberFormat(
      "en-US",
      {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }
    ).format(value);

    const symbol =
      currencySymbols[currency] ?? currency;

    if (currency === "USD" || currency === "EUR") {
      return `${symbol}${formatted}`;
    }

    return `${formatted} ${symbol}`;
  }

  function formatCompact(value: number): string {
    return new Intl.NumberFormat("en-US", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value);
  }

  function formatDate(value: string | null) {
    if (!value) {
      return "No deadline";
    }

    const date = new Date(`${value}T00:00:00Z`);

    if (!Number.isFinite(date.getTime())) {
      return "No deadline";
    }

    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }).format(date);
  }

  // ==========================================================
  // ROUTE AVAILABILITY
  // ==========================================================

  const ordersAvailable =
    availableRoutes.includes("/dashboard/orders");

  const productsAvailable =
    availableRoutes.includes("/dashboard/products");

  const storeAvailable =
    availableRoutes.includes("/dashboard/store");

  const financeAvailable =
    availableRoutes.includes("/dashboard/finance");

  // ==========================================================
  // SETUP TASKS
  // ==========================================================

  const setupTasks: SetupTask[] = [
    {
      label: "Create your company",
      description: "Your business profile is ready.",
      completed: setup.companyCreated,
      href: null,
      icon: Building2,
    },
    {
      label: "Upload your company logo",
      description: "Make your brand recognizable.",
      completed: setup.logoUploaded,
      href: "/dashboard/store",
      icon: ImageIcon,
    },
    {
      label: "Add a store cover",
      description: "Create a strong first impression.",
      completed: setup.coverUploaded,
      href: "/dashboard/store",
      icon: Layers3,
    },
    {
      label: "Configure your store",
      description: "Add contacts and delivery options.",
      completed: setup.storeConfigured,
      href: "/dashboard/store",
      icon: Store,
    },
    {
      label: "Add your first product",
      description: "Show customers what you offer.",
      completed: setup.firstProductAdded,
      href: "/dashboard/products",
      icon: Package,
    },
    {
      label: "Create your first order",
      description: "Start managing your workflow.",
      completed: setup.firstOrderCreated,
      href: "/dashboard/orders",
      icon: ShoppingBag,
    },
  ];

  // ==========================================================
  // CHART DATA
  // ==========================================================

  const hasFinancialActivity = monthlyData.some(
    (month) =>
      month.received !== 0 ||
      month.expenses !== 0
  );

  const pipelineData = pipeline.filter(
    (item) => item.count > 0
  );

  const sixMonthReceived = monthlyData.reduce(
    (sum, month) => sum + month.received,
    0
  );

  const sixMonthExpenses = monthlyData.reduce(
    (sum, month) => sum + month.expenses,
    0
  );

  const sixMonthBalance =
    sixMonthReceived - sixMonthExpenses;

  // ==========================================================
  // DASHBOARD
  // ==========================================================

  return (
    <div className="space-y-6">

      {/* ================================================== */}
      {/* WELCOME HEADER */}
      {/* ================================================== */}

      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 text-[12px] text-slate-400">
              <Building2
                size={14}
                className="text-violet-400"
              />

              <span>{companyName}</span>
            </div>

            {city && (
              <>
                <span className="text-slate-700">
                  •
                </span>

                <div className="flex items-center gap-1 text-[12px] text-slate-500">
                  <MapPin size={13} />

                  <span>{city}</span>
                </div>
              </>
            )}
          </div>

          <h2 className="break-words text-[27px] leading-tight font-bold tracking-[-1.2px] text-white sm:text-[32px]">
            Welcome back,{" "}
            <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
              {firstName}.
            </span>
          </h2>

          <p className="mt-2 text-[13px] leading-6 text-slate-400 sm:text-[14px]">
            Here&apos;s what&apos;s happening with
            your business.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-3">
          {ordersAvailable ? (
            <Link
              href="/dashboard/orders?new=1"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 text-[13px] font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:brightness-110"
            >
              <Plus size={18} />
              New order
            </Link>
          ) : (
            <button
              type="button"
              disabled
              title="Order management is coming soon"
              className="inline-flex h-11 cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-violet-500/20 bg-violet-500/10 px-5 text-[13px] font-medium text-violet-400"
            >
              <Plus size={18} />
              New order
              <span className="text-[10px] opacity-70">
                Soon
              </span>
            </button>
          )}
        </div>
      </section>

      {/* ================================================== */}
      {/* BUSINESS SETUP */}
      {/* ================================================== */}

      {setupProgress < 100 && setupVisible && (
        <section className="relative overflow-hidden rounded-[22px] border border-violet-500/20 bg-gradient-to-r from-[#17132B] via-[#131326] to-[#10131F] p-5 sm:p-6">
          <div className="pointer-events-none absolute -top-36 -right-20 h-80 w-80 rounded-full bg-purple-600/[0.07] blur-3xl" />

          <button
            type="button"
            onClick={() => setSetupVisible(false)}
            aria-label="Dismiss setup guide"
            className="absolute top-4 right-4 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-white/[0.05] hover:text-white"
          >
            <X size={17} />
          </button>

          <div className="relative flex flex-col gap-5 pr-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10 text-violet-400 sm:flex">
                <Sparkles size={23} />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-[17px] font-semibold tracking-[-0.4px] text-white">
                    Complete your business setup
                  </h3>

                  <span className="rounded-full border border-violet-500/20 bg-violet-500/10 px-2.5 py-1 text-[11px] font-medium text-violet-300">
                    {setupCompleted} of {setupTotal}
                  </span>
                </div>

                <p className="mt-1.5 text-[13px] leading-5 text-slate-400">
                  Customize your store and add your
                  first products.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5 lg:pr-5">
              <div className="min-w-[140px] flex-1 lg:w-[180px]">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="text-[12px] text-slate-400">
                    Setup progress
                  </span>

                  <span className="text-[12px] font-semibold text-violet-300">
                    {setupProgress}%
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-label="Business setup progress"
                  aria-valuenow={setupProgress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-2 overflow-hidden rounded-full bg-white/[0.07]"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-400 transition-all duration-500"
                    style={{
                      width: `${setupProgress}%`,
                    }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSetupExpanded(
                    (value) => !value
                  )
                }
                aria-expanded={setupExpanded}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-violet-500/25 bg-violet-500/10 px-4 text-[12px] font-semibold text-violet-300 transition hover:bg-violet-500/20"
              >
                {setupExpanded
                  ? "Hide steps"
                  : "View steps"}

                <ChevronRight
                  size={15}
                  className={`transition-transform ${
                    setupExpanded
                      ? "rotate-90"
                      : ""
                  }`}
                />
              </button>
            </div>
          </div>

          {setupExpanded && (
            <div className="relative mt-6 grid grid-cols-1 gap-3 border-t border-white/[0.06] pt-5 md:grid-cols-2 xl:grid-cols-3">
              {setupTasks.map((task) => {
                const Icon = task.icon;

                const available = Boolean(
                  task.href &&
                    availableRoutes.includes(
                      task.href
                    )
                );

                const content = (
                  <>
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        task.completed
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-violet-500/10 text-violet-400"
                      }`}
                    >
                      {task.completed ? (
                        <Check size={19} />
                      ) : (
                        <Icon size={19} />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-slate-200">
                        {task.label}
                      </p>

                      <p className="mt-1 text-[11px] leading-4 text-slate-500">
                        {task.description}
                      </p>
                    </div>

                    {task.completed ? (
                      <CheckCircle2
                        size={17}
                        className="shrink-0 text-emerald-400"
                      />
                    ) : available ? (
                      <ArrowRight
                        size={16}
                        className="shrink-0 text-violet-400"
                      />
                    ) : (
                      <Circle
                        size={16}
                        className="shrink-0 text-slate-600"
                      />
                    )}
                  </>
                );

                const classes =
                  "flex items-center gap-3 rounded-2xl border border-white/[0.055] bg-black/10 p-4";

                if (
                  available &&
                  task.href &&
                  !task.completed
                ) {
                  return (
                    <Link
                      key={task.label}
                      href={task.href}
                      className={`${classes} transition hover:border-violet-500/30 hover:bg-violet-500/[0.05]`}
                    >
                      {content}
                    </Link>
                  );
                }

                return (
                  <div
                    key={task.label}
                    className={classes}
                  >
                    {content}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ================================================== */}
      {/* FINANCIAL METRICS */}
      {/* ================================================== */}

      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-[16px] font-semibold tracking-[-0.4px] text-white">
            Business overview
          </h3>

          <div className="flex items-center gap-2 text-[12px] text-slate-500">
            <CalendarDays size={14} />
            All time · {currency}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            title="Total order value"
            value={formatMoney(
              stats.totalOrderValue
            )}
            description={`${stats.totalOrders} confirmed or open orders, excluding drafts and cancellations`}
            icon={ShoppingBag}
            iconClass="border-violet-500/20 bg-violet-500/10 text-violet-400"
          />

          <MetricCard
            title="Net payments"
            value={formatMoney(
              stats.totalReceived
            )}
            description={`${formatMoney(
              stats.outstandingPayments
            )} outstanding`}
            icon={ArrowDownLeft}
            iconClass="border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
          />

          <MetricCard
            title="Total expenses"
            value={formatMoney(
              stats.totalExpenses
            )}
            description="Recorded direct order costs"
            icon={ArrowUpRight}
            iconClass="border-orange-500/20 bg-orange-500/10 text-orange-400"
          />

          <MetricCard
            title="Expected contribution"
            value={formatMoney(
              stats.expectedContribution
            )}
            description={
              stats.marginPercent === null
                ? "Margin unavailable"
                : `${stats.marginPercent}% contribution margin`
            }
            icon={TrendingUp}
            iconClass="border-blue-500/20 bg-blue-500/10 text-blue-400"
          />
        </div>
      </section>

      {/* ================================================== */}
      {/* FINANCIAL CHART AND PIPELINE */}
      {/* ================================================== */}

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">

        {/* FINANCIAL CHART */}

        <div className="min-w-0 rounded-[22px] border border-white/[0.065] bg-[#10131F] p-5 sm:p-6 xl:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="text-[17px] font-semibold tracking-[-0.4px] text-white">
                Financial overview
              </h3>

              <p className="mt-1 text-[12px] text-slate-500">
                Last 6 months
              </p>
            </div>

            <div className="flex rounded-xl border border-white/[0.055] bg-[#0B0E18] p-1">
              <button
                type="button"
                aria-pressed={
                  chartMode === "overview"
                }
                onClick={() =>
                  setChartMode("overview")
                }
                className={`cursor-pointer rounded-lg px-3 py-2 text-[12px] font-medium transition ${
                  chartMode === "overview"
                    ? "bg-violet-500/15 text-violet-300"
                    : "text-slate-500 hover:text-white"
                }`}
              >
                Overview
              </button>

              <button
                type="button"
                aria-pressed={
                  chartMode === "balance"
                }
                onClick={() =>
                  setChartMode("balance")
                }
                className={`cursor-pointer rounded-lg px-3 py-2 text-[12px] font-medium transition ${
                  chartMode === "balance"
                    ? "bg-violet-500/15 text-violet-300"
                    : "text-slate-500 hover:text-white"
                }`}
              >
                Cash flow
              </button>
            </div>
          </div>

          {/* CHART LEGEND */}

          <div className="mt-6 flex flex-wrap gap-x-7 gap-y-4">
            {chartMode === "overview" ? (
              <>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-violet-400" />

                    <span className="text-[12px] text-slate-400">
                      Net payments
                    </span>
                  </div>

                  <p className="mt-1.5 text-[18px] font-semibold tracking-[-0.5px] text-white">
                    {formatMoney(
                      sixMonthReceived
                    )}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-orange-400" />

                    <span className="text-[12px] text-slate-400">
                      Expenses
                    </span>
                  </div>

                  <p className="mt-1.5 text-[18px] font-semibold tracking-[-0.5px] text-white">
                    {formatMoney(
                      sixMonthExpenses
                    )}
                  </p>
                </div>
              </>
            ) : (
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />

                  <span className="text-[12px] text-slate-400">
                    Net payments minus expenses
                  </span>
                </div>

                <p className="mt-1.5 text-[18px] font-semibold tracking-[-0.5px] text-white">
                  {formatMoney(sixMonthBalance)}
                </p>
              </div>
            )}
          </div>

          {/* INTERACTIVE GRAPH */}

          <div className="relative mt-7 h-[260px] min-w-0 w-full">
            <ResponsiveContainer
              width="100%"
              height="100%"
              minWidth={0}
            >
              <AreaChart
                data={monthlyData}
                margin={{
                  top: 10,
                  right: 12,
                  left: 0,
                  bottom: 0,
                }}
              >
                <defs>
                  <linearGradient
                    id="orderpilotReceived"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#8B5CF6"
                      stopOpacity={0.32}
                    />

                    <stop
                      offset="100%"
                      stopColor="#8B5CF6"
                      stopOpacity={0}
                    />
                  </linearGradient>

                  <linearGradient
                    id="orderpilotExpenses"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#FB923C"
                      stopOpacity={0.18}
                    />

                    <stop
                      offset="100%"
                      stopColor="#FB923C"
                      stopOpacity={0}
                    />
                  </linearGradient>

                  <linearGradient
                    id="orderpilotBalance"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#34D399"
                      stopOpacity={0.28}
                    />

                    <stop
                      offset="100%"
                      stopColor="#34D399"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke="#252938"
                  strokeDasharray="4 5"
                  vertical={false}
                />

                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "#64748B",
                    fontSize: 11,
                  }}
                  tickMargin={12}
                />

                <YAxis
                  width={48}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "#64748B",
                    fontSize: 11,
                  }}
                  tickFormatter={formatCompact}
                  domain={
                    hasFinancialActivity
                      ? ["auto", "auto"]
                      : [0, 100]
                  }
                  hide={!hasFinancialActivity}
                />

                {hasFinancialActivity && (
                  <Tooltip
                    formatter={(value) =>
                      formatMoney(
                        Number(value ?? 0)
                      )
                    }
                    contentStyle={{
                      backgroundColor: "#171B2A",
                      border:
                        "1px solid rgba(255,255,255,0.09)",
                      borderRadius: "14px",
                      fontSize: "12px",
                      padding: "12px 16px",
                      boxShadow:
                        "0 12px 32px rgba(0,0,0,.25)",
                    }}
                    labelStyle={{
                      color: "#FFFFFF",
                      marginBottom: "8px",
                    }}
                    cursor={{
                      stroke: "#475569",
                      strokeDasharray: "4 4",
                    }}
                  />
                )}

                {chartMode === "overview" && (
                  <Area
                    type="monotone"
                    dataKey="received"
                    name="Net payments"
                    stroke="#A78BFA"
                    strokeWidth={2.5}
                    fill="url(#orderpilotReceived)"
                    dot={false}
                    activeDot={{ r: 5 }}
                    isAnimationActive={
                      hasFinancialActivity
                    }
                  />
                )}

                {chartMode === "overview" && (
                  <Area
                    type="monotone"
                    dataKey="expenses"
                    name="Expenses"
                    stroke="#FB923C"
                    strokeWidth={2.2}
                    fill="url(#orderpilotExpenses)"
                    dot={false}
                    activeDot={{ r: 5 }}
                    isAnimationActive={
                      hasFinancialActivity
                    }
                  />
                )}

                {chartMode === "balance" && (
                  <Area
                    type="monotone"
                    dataKey="balance"
                    name="Cash flow"
                    stroke="#34D399"
                    strokeWidth={2.5}
                    fill="url(#orderpilotBalance)"
                    dot={false}
                    activeDot={{ r: 5 }}
                    isAnimationActive={
                      hasFinancialActivity
                    }
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>

            {!hasFinancialActivity && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.06] bg-[#151927] text-slate-500">
                  <TrendingUp size={23} />
                </div>

                <p className="mt-4 text-[14px] font-medium text-slate-300">
                  No financial activity yet
                </p>

                <p className="mt-1 max-w-[280px] text-[12px] leading-5 text-slate-500">
                  Your chart will appear once you
                  record payments and expenses.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ORDER PIPELINE */}

        <div className="min-w-0 rounded-[22px] border border-white/[0.065] bg-[#10131F] p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[17px] font-semibold tracking-[-0.4px] text-white">
                Order pipeline
              </h3>

              <p className="mt-1 text-[12px] text-slate-500">
                Active orders by stage
              </p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
              <Layers3 size={18} />
            </div>
          </div>

          <div className="relative mx-auto mt-3 h-[180px] w-full max-w-[240px]">
            <ResponsiveContainer
              width="100%"
              height="100%"
              minWidth={0}
            >
              <PieChart>
                <Pie
                  data={
                    pipelineData.length > 0
                      ? pipelineData
                      : [
                          {
                            label: "No orders",
                            count: 1,
                            color: "#202536",
                          },
                        ]
                  }
                  dataKey="count"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={76}
                  paddingAngle={
                    pipelineData.length > 1
                      ? 4
                      : 0
                  }
                  cornerRadius={5}
                  stroke="none"
                  isAnimationActive={
                    pipelineData.length > 0
                  }
                >
                  {pipelineData.length > 0 ? (
                    pipelineData.map((item) => (
                      <Cell
                        key={item.status}
                        fill={item.color}
                      />
                    ))
                  ) : (
                    <Cell fill="#202536" />
                  )}
                </Pie>

                {pipelineData.length > 0 && (
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#171B2A",
                      border:
                        "1px solid rgba(255,255,255,0.08)",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                    itemStyle={{
                      color: "#FFFFFF",
                    }}
                  />
                )}
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[32px] font-bold tracking-[-1.5px] text-white">
                {stats.activeOrders}
              </span>

              <span className="text-[11px] text-slate-500">
                Active orders
              </span>
            </div>
          </div>

          <div className="mt-3 space-y-3">
            {pipeline.map((item) => (
              <div
                key={item.status}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: item.color,
                    }}
                  />

                  <span className="text-[12px] text-slate-400">
                    {item.label}
                  </span>
                </div>

                <span className="text-[13px] font-semibold text-slate-200 tabular-nums">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================== */}
      {/* OPERATIONAL STATISTICS */}
      {/* ================================================== */}

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          {
            label: "Active orders",
            value: stats.activeOrders,
            icon: Clock3,
            color:
              "bg-violet-500/10 text-violet-400",
          },
          {
            label: "In production",
            value: stats.productionOrders,
            icon: Package,
            color:
              "bg-orange-500/10 text-orange-400",
          },
          {
            label: "Completed",
            value: stats.completedOrders,
            icon: BadgeCheck,
            color:
              "bg-emerald-500/10 text-emerald-400",
          },
          {
            label: "Overdue",
            value: stats.overdueOrders,
            icon: TriangleAlert,
            color:
              "bg-red-500/10 text-red-400",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex min-w-0 flex-col gap-3 rounded-2xl border border-white/[0.065] bg-[#10131F] p-4 transition hover:border-white/[0.12] sm:flex-row sm:items-center sm:gap-4 sm:p-5"
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.color}`}
              >
                <Icon size={20} />
              </div>

              <div className="min-w-0">
                <p className="text-[12px] text-slate-400">
                  {item.label}
                </p>

                <p className="mt-1 text-[23px] font-bold tracking-[-0.7px] text-white">
                  {item.value}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      {/* ================================================== */}
      {/* RECENT ORDERS */}
      {/* ================================================== */}

      <section className="overflow-hidden rounded-[22px] border border-white/[0.065] bg-[#10131F]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.055] p-5 sm:p-6">
          <div>
            <h3 className="text-[17px] font-semibold tracking-[-0.4px] text-white">
              Recent orders
            </h3>

            <p className="mt-1 text-[12px] text-slate-500">
              Your latest customer orders
            </p>
          </div>

          {ordersAvailable && (
            <Link
              href="/dashboard/orders"
              className="flex items-center gap-2 text-[13px] font-medium text-violet-400 transition hover:text-violet-300"
            >
              View all orders
              <ArrowRight size={15} />
            </Link>
          )}
        </div>

        {recentOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="relative flex h-[74px] w-[74px] items-center justify-center rounded-[24px] border border-violet-500/15 bg-violet-500/[0.07] text-violet-400">
              <ShoppingBag
                size={32}
                strokeWidth={1.5}
              />

              <div className="absolute -right-1 -bottom-1 flex h-7 w-7 items-center justify-center rounded-full border-4 border-[#10131F] bg-violet-600 text-white">
                <Plus size={13} />
              </div>
            </div>

            <h4 className="mt-5 text-[18px] font-semibold tracking-[-0.5px] text-white">
              No orders yet
            </h4>

            <p className="mt-2 max-w-[370px] text-[13px] leading-6 text-slate-500">
              Your customer orders will appear here.
              Track progress, payments and expenses
              in one place.
            </p>

            {ordersAvailable && (
              <Link
                href="/dashboard/orders?new=1"
                className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 text-[13px] font-semibold text-white transition hover:brightness-110"
              >
                <Plus size={17} />
                Create your first order
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-white/[0.05] bg-white/[0.012]">
                  {[
                    "Order",
                    "Status",
                    "Order value",
                    "Received",
                    "Deadline",
                  ].map((label) => (
                    <th
                      key={label}
                      className="px-6 py-4 text-[11px] font-medium tracking-wide text-slate-500"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {recentOrders.map((order) => {
                  const status =
                    orderStatuses[order.status] ??
                    orderStatuses.draft;

                  return (
                    <tr
                      key={order.id}
                      className="border-b border-white/[0.045] transition last:border-0 hover:bg-white/[0.025]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                            <ReceiptText
                              size={18}
                            />
                          </div>

                          <div className="min-w-0">
                            <p className="max-w-[220px] truncate text-[13px] font-medium text-white">
                              {order.title}
                            </p>

                            <p className="mt-1 text-[11px] text-slate-500">
                              #
                              {String(
                                order.orderNumber
                              ).padStart(4, "0")}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-[13px] font-medium text-white">
                        {formatMoney(order.amount)}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-[13px] font-medium text-emerald-400">
                        {formatMoney(order.received)}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-[12px] text-slate-400">
                        {formatDate(order.deadline)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ================================================== */}
      {/* STORE AND FINANCE SUMMARY */}
      {/* ================================================== */}

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        {/* STORE SUMMARY */}

        <div className="rounded-[22px] border border-white/[0.065] bg-[#10131F] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                <Store size={21} />
              </div>

              <div>
                <h3 className="text-[16px] font-semibold text-white">
                  My store
                </h3>

                <p className="mt-1 text-[12px] text-slate-500">
                  {companyCategory || "Business"}
                </p>
              </div>
            </div>

            {storeAvailable && (
              <Link
                href="/dashboard/store"
                className="text-[12px] font-medium text-violet-400 hover:text-violet-300"
              >
                Edit store
              </Link>
            )}
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3">
            {[
              {
                label: "Products",
                value: stats.totalProducts,
              },
              {
                label: "Published",
                value: stats.publishedProducts,
              },
              {
                label: "Categories",
                value: stats.totalCategories,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="min-w-0 rounded-2xl border border-white/[0.045] bg-white/[0.02] px-2 py-4 text-center"
              >
                <p className="text-[23px] font-bold tracking-[-0.8px] text-white">
                  {item.value}
                </p>

                <p className="mt-1 break-words text-[11px] text-slate-500">
                  {item.label}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.055] pt-5">
            <p className="text-[12px] leading-5 text-slate-500">
              {stats.totalProducts === 0
                ? "Build your product catalog."
                : "Manage your product catalog."}
            </p>

            {productsAvailable && (
              <Link
                href="/dashboard/products"
                className="inline-flex shrink-0 items-center gap-2 text-[12px] font-medium text-violet-400 hover:text-violet-300"
              >
                Products
                <ArrowRight size={14} />
              </Link>
            )}
          </div>
        </div>

        {/* FINANCE SUMMARY */}

        <div className="rounded-[22px] border border-white/[0.065] bg-[#10131F] p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                <Wallet size={21} />
              </div>

              <div>
                <h3 className="text-[16px] font-semibold text-white">
                  Financial summary
                </h3>

                <p className="mt-1 text-[12px] text-slate-500">
                  Recorded order activity
                </p>
              </div>
            </div>

            {financeAvailable && (
              <Link
                href="/dashboard/finance"
                className="text-[12px] font-medium text-violet-400 hover:text-violet-300"
              >
                View finance
              </Link>
            )}
          </div>

          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <CircleDollarSign
                  size={16}
                  className="text-emerald-400"
                />

                <span className="text-[13px] text-slate-400">
                  Order cash balance
                </span>
              </div>

              <span
                className={`text-right text-[14px] font-semibold ${
                  stats.cashBalance < 0
                    ? "text-red-400"
                    : "text-emerald-400"
                }`}
              >
                {formatMoney(stats.cashBalance)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Clock3
                  size={16}
                  className="text-amber-400"
                />

                <span className="text-[13px] text-slate-400">
                  Outstanding
                </span>
              </div>

              <span className="text-right text-[14px] font-semibold text-white">
                {formatMoney(
                  stats.outstandingPayments
                )}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag
                  size={16}
                  className="text-violet-400"
                />

                <span className="text-[13px] text-slate-400">
                  Average order value
                </span>
              </div>

              <span className="text-right text-[14px] font-semibold text-white">
                {formatMoney(
                  stats.averageOrderValue
                )}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-white/[0.055] pt-4">
              <div className="flex items-center gap-2.5">
                <TrendingUp
                  size={16}
                  className="text-blue-400"
                />

                <span className="text-[13px] text-slate-400">
                  Contribution margin
                </span>
              </div>

              <span className="text-[15px] font-semibold text-white">
                {stats.marginPercent === null
                  ? "—"
                  : `${stats.marginPercent}%`}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================== */}
      {/* FOOTER */}
      {/* ================================================== */}

      <footer className="flex flex-col justify-between gap-3 border-t border-white/[0.055] pt-5 pb-2 sm:flex-row sm:items-center">
        <div>
          <p className="text-[12px] text-slate-500">
            OrderPilot · Business workspace
          </p>

          <p className="mt-1 text-[11px] leading-5 text-slate-600">
            Contribution excludes unrecorded costs
            and overhead. Figures are shown in{" "}
            {currency}.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2 text-[12px] text-violet-400">
          <Crown size={14} />

          <span>
            {subscriptionLabel}

            {isTrialActive &&
              ` · ${trialDaysLeft} ${
                trialDaysLeft === 1
                  ? "day"
                  : "days"
              } left`}
          </span>
        </div>
      </footer>
    </div>
  );
}