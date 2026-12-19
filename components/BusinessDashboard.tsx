"use client";

interface DashboardOrder {
  id: string;
  title: string;
  priceKzt: number;
  stage: string;
}

interface DashboardProps {
  companyName: string;
  orders: DashboardOrder[];
  productsCount: number;
  stockCount: number;
  darkTheme: boolean;
  formatMoney: (value: number) => string;
  onOrders: () => void;
  onMessages: () => void;
  onAnalytics: () => void;
  onStore: () => void;
}

function Icon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    orders: "M5 4h14v16H5z M8 8h8 M8 12h8 M8 16h5",
    money: "M3 6h18v12H3z M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6",
    store: "M3 10l2-6h14l2 6 M5 10v10h14V10 M9 20v-6h6v6",
    stock: "M12 3L3 8v9l9 5 9-5V8L12 3z M3 8l9 5 9-5 M12 13v9",
    arrow: "M5 12h14 M13 6l6 6-6 6",
    chat: "M4 4h16v13H9l-5 4V4z M8 9h8 M8 13h5",
    chart: "M3 3v18h18 M7 15l5-5 3 3 6-7",
    sparkles: "M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2z",
    plus: "M12 5v14 M5 12h14",
  };

  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name] || paths.orders} />
    </svg>
  );
}

const stageLabels: Record<string, string> = {
  "Заявка принята": "New order",
  "Замер / ТЗ": "Specifications",
  "Закуп материалов": "Materials",
  "В работе": "In production",
  "Готово к выдаче": "Ready",
  "Оценка 1–5": "Review",
};

const stageColors: Record<string, string> = {
  "Заявка принята": "bg-blue-500/10 text-blue-400",
  "Замер / ТЗ": "bg-amber-500/10 text-amber-400",
  "Закуп материалов": "bg-orange-500/10 text-orange-400",
  "В работе": "bg-violet-500/10 text-violet-400",
  "Готово к выдаче": "bg-emerald-500/10 text-emerald-400",
  "Оценка 1–5": "bg-cyan-500/10 text-cyan-400",
};

export default function BusinessDashboard({
  companyName,
  orders,
  productsCount,
  stockCount,
  darkTheme,
  formatMoney,
  onOrders,
  onMessages,
  onAnalytics,
  onStore,
}: DashboardProps) {
  const totalValue = orders.reduce(
    (sum, order) => sum + (Number(order.priceKzt) || 0),
    0
  );

  const activeOrders = orders.filter(
    (order) =>
      order.stage !== "Готово к выдаче" &&
      order.stage !== "Оценка 1–5"
  ).length;

  const readyOrders = orders.filter(
    (order) => order.stage === "Готово к выдаче"
  ).length;

  const pricedOrders = orders.filter(
    (order) => order.priceKzt > 0
  );

  const averageValue = pricedOrders.length
    ? Math.round(totalValue / pricedOrders.length)
    : 0;

  const card = darkTheme
    ? "border-white/[0.08] bg-[#111421]"
    : "border-zinc-200 bg-white";

  const muted = darkTheme
    ? "text-zinc-400"
    : "text-zinc-600";

  const border = darkTheme
    ? "border-white/[0.07]"
    : "border-zinc-200";

  const hover = darkTheme
    ? "hover:bg-white/[0.035]"
    : "hover:bg-zinc-50";

  const metrics = [
    {
      title: "Order value",
      value: formatMoney(totalValue),
      note: "Including draft amounts",
      icon: "money",
      style: "bg-violet-500/15 text-violet-400",
    },
    {
      title: "Active orders",
      value: activeOrders.toString(),
      note: `${readyOrders} ready for delivery`,
      icon: "orders",
      style: "bg-blue-500/15 text-blue-400",
    },
    {
      title: "Products",
      value: productsCount.toString(),
      note: "Published catalog items",
      icon: "store",
      style: "bg-emerald-500/15 text-emerald-400",
    },
    {
      title: "Out of stock",
      value: stockCount.toString(),
      note: "Materials and colors",
      icon: "stock",
      style: "bg-orange-500/15 text-orange-400",
    },
  ];

  const stageData = Object.entries(stageLabels).map(
    ([stage, label]) => ({
      stage,
      label,
      count: orders.filter((order) => order.stage === stage)
        .length,
    })
  );

  const chartColors = [
    "bg-violet-500",
    "bg-indigo-500",
    "bg-blue-500",
    "bg-fuchsia-500",
    "bg-emerald-500",
    "bg-cyan-500",
  ];

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-7">
      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />

            <span className="text-xs font-medium text-emerald-500">
              Demo workspace
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            Business overview
          </h1>

          <p className={`mt-2 text-sm ${muted}`}>
            Welcome back, {companyName}. Here is your
            business at a glance.
          </p>
        </div>

        <button
          type="button"
          onClick={onMessages}
          className="flex cursor-pointer items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/15 transition hover:-translate-y-0.5 hover:bg-violet-500"
        >
          <Icon name="plus" />
          Order from chat
        </button>
      </div>

      {/* METRIC CARDS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <div
            key={metric.title}
            className={`rounded-2xl border p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-500/40 ${card}`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className={`text-sm font-medium ${muted}`}>
                {metric.title}
              </p>

              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${metric.style}`}
              >
                <Icon name={metric.icon} />
              </div>
            </div>

            <div className="mt-5 break-words text-2xl font-bold tracking-tight">
              {metric.value}
            </div>

            <p className={`mt-2 text-xs ${muted}`}>
              {metric.note}
            </p>
          </div>
        ))}
      </div>

      {/* ORDER PIPELINE AND INSIGHTS */}

      <div className="grid gap-5 xl:grid-cols-3">
        <div
          className={`rounded-2xl border p-6 xl:col-span-2 ${card}`}
        >
          <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">
                Order pipeline
              </h2>

              <p className={`mt-1 text-xs ${muted}`}>
                Current distribution by production stage
              </p>
            </div>

            <div className="rounded-lg bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-400">
              {orders.length} total orders
            </div>
          </div>

          <div className="space-y-5">
            {stageData.map((item, index) => {
              const percent = orders.length
                ? (item.count / orders.length) * 100
                : 0;

              return (
                <div key={item.stage}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className={muted}>
                      {item.label}
                    </span>

                    <span className="font-semibold">
                      {item.count}
                    </span>
                  </div>

                  <div
                    className={`h-2.5 w-full overflow-hidden rounded-full ${
                      darkTheme
                        ? "bg-white/[0.06]"
                        : "bg-zinc-100"
                    }`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${chartColors[index]}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className={`mt-7 flex flex-wrap items-center justify-between gap-4 border-t pt-5 ${border}`}
          >
            <div>
              <p className={`text-xs ${muted}`}>
                Average priced order
              </p>

              <p className="mt-1 text-xl font-bold">
                {formatMoney(averageValue)}
              </p>
            </div>

            <button
              type="button"
              onClick={onOrders}
              className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-violet-400 transition hover:text-violet-500"
            >
              View all orders
              <Icon name="arrow" />
            </button>
          </div>
        </div>

        {/* BUSINESS INSIGHTS */}

        <div
          className={`relative overflow-hidden rounded-2xl border p-6 ${
            darkTheme
              ? "border-violet-500/25 bg-[#121326]"
              : "border-violet-200 bg-violet-50"
          }`}
        >
          <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-violet-500/15 blur-3xl" />

          <div className="relative">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
                <Icon name="sparkles" />
              </div>

              <div>
                <h2 className="font-semibold">
                  Pilot Insights
                </h2>

                <p className={`mt-1 text-xs ${muted}`}>
                  Rule-based business insights
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div
                className={`rounded-xl border p-4 ${
                  darkTheme
                    ? "border-white/5 bg-white/[0.03]"
                    : "border-violet-100 bg-white"
                }`}
              >
                <p className="text-sm font-semibold">
                  Production status
                </p>

                <p className={`mt-2 text-xs leading-5 ${muted}`}>
                  {activeOrders > 0
                    ? `You currently have ${activeOrders} active orders. Review their progress and delivery requirements.`
                    : "No active orders. Explore customer conversations to create a new order."}
                </p>
              </div>

              <div
                className={`rounded-xl border p-4 ${
                  darkTheme
                    ? "border-white/5 bg-white/[0.03]"
                    : "border-violet-100 bg-white"
                }`}
              >
                <p className="text-sm font-semibold">
                  Inventory check
                </p>

                <p className={`mt-2 text-xs leading-5 ${muted}`}>
                  {stockCount > 0
                    ? `${stockCount} inventory items are marked as unavailable. Review stock before confirming orders.`
                    : "No inventory items are currently marked as unavailable."}
                </p>
              </div>

              <div
                className={`rounded-xl border p-4 ${
                  darkTheme
                    ? "border-white/5 bg-white/[0.03]"
                    : "border-violet-100 bg-white"
                }`}
              >
                <p className="text-sm font-semibold">
                  Financial accuracy
                </p>

                <p className={`mt-2 text-xs leading-5 ${muted}`}>
                  Order value is not collected revenue.
                  Payment and expense records are required
                  to calculate actual profit.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onAnalytics}
              className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
            >
              <Icon name="sparkles" />
              Open business analyst
            </button>
          </div>
        </div>
      </div>

      {/* RECENT ORDERS */}

      <div className={`overflow-hidden rounded-2xl border ${card}`}>
        <div
          className={`flex flex-wrap items-center justify-between gap-3 border-b px-6 py-5 ${border}`}
        >
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              Recent orders
            </h2>

            <p className={`mt-1 text-xs ${muted}`}>
              Your latest customer requests
            </p>
          </div>

          <button
            type="button"
            onClick={onOrders}
            className="flex cursor-pointer items-center gap-2 text-sm font-medium text-violet-400 hover:text-violet-500"
          >
            View all
            <Icon name="arrow" />
          </button>
        </div>

        {orders.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400">
              <Icon name="orders" />
            </div>

            <h3 className="font-semibold">
              No orders yet
            </h3>

            <p className={`mt-2 text-sm ${muted}`}>
              Create your first order from a customer conversation.
            </p>

            <button
              type="button"
              onClick={onMessages}
              className="mt-5 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
            >
              Open messages
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead>
                <tr
                  className={`border-b text-xs ${border} ${muted}`}
                >
                  <th className="px-6 py-4 font-medium">
                    Order ID
                  </th>

                  <th className="px-6 py-4 font-medium">
                    Product
                  </th>

                  <th className="px-6 py-4 font-medium">
                    Amount
                  </th>

                  <th className="px-6 py-4 font-medium">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {orders.slice(0, 5).map((order) => (
                  <tr
                    key={order.id}
                    className={`border-b text-sm transition last:border-0 ${border} ${hover}`}
                  >
                    <td className="whitespace-nowrap px-6 py-5 font-medium text-violet-400">
                      {order.id}
                    </td>

                    <td className="max-w-[260px] truncate px-6 py-5 font-medium">
                      {order.title}
                    </td>

                    <td className="whitespace-nowrap px-6 py-5 font-semibold">
                      {order.priceKzt > 0
                        ? formatMoney(order.priceKzt)
                        : "Not specified"}
                    </td>

                    <td className="whitespace-nowrap px-6 py-5">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                          stageColors[order.stage] ||
                          "bg-zinc-500/10 text-zinc-400"
                        }`}
                      >
                        {stageLabels[order.stage] || order.stage}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* QUICK ACTIONS */}

      <div>
        <h2 className="mb-4 text-lg font-semibold tracking-tight">
          Quick actions
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              title: "Messages",
              text: "Talk to customers",
              icon: "chat",
              action: onMessages,
            },
            {
              title: "Manage store",
              text: "Update products and stock",
              icon: "store",
              action: onStore,
            },
            {
              title: "Business analysis",
              text: "Explore business insights",
              icon: "chart",
              action: onAnalytics,
            },
          ].map((action) => (
            <button
              key={action.title}
              type="button"
              onClick={action.action}
              className={`group flex cursor-pointer items-center gap-4 rounded-2xl border p-5 text-left transition duration-300 hover:-translate-y-1 hover:border-violet-500/40 ${card}`}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                <Icon name={action.icon} />
              </div>

              <div className="flex-1">
                <p className="text-sm font-semibold">
                  {action.title}
                </p>

                <p className={`mt-1 text-xs ${muted}`}>
                  {action.text}
                </p>
              </div>

              <span className="text-violet-400 transition group-hover:translate-x-1">
                <Icon name="arrow" />
              </span>
            </button>
          ))}
        </div>
      </div>

      <p className={`pb-4 text-center text-xs ${muted}`}>
        OrderPilot Business · Interactive prototype · Sample data
      </p>
    </div>
  );
}