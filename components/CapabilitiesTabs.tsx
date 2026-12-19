"use client";

import { useState } from "react";

type TabId = "orders" | "expenses" | "analytics" | "customers";

type TabItem = {
  id: TabId;
  num: string;
  label: string;
  badge: string;
  title: string;
  description: string;
  leftNote: string;
};

const TABS: TabItem[] = [
  {
    id: "orders",
    num: "01",
    label: "AI Chat Cards",
    badge: "01 // AI ORDER EXTRACTION",
    title: "AI Order Cards from Chat",
    description:
      "AI reads incoming client messages, extracts dimensions, materials, hardware, and deadlines, and builds structured order cards automatically.",
    leftNote:
      "Turns raw chat threads into ready order cards without manual re-typing.",
  },
  {
    id: "expenses",
    num: "02",
    label: "Expenses",
    badge: "02 // COST TRACKING",
    title: "Order & Workshop Expenses",
    description:
      "Track sheet materials, edge banding, fittings, workshop labor, and delivery per order so every tenge is accounted for.",
    leftNote:
      "Links material and delivery costs directly to active orders and stages.",
  },
  {
    id: "analytics",
    num: "03",
    label: "AI Analysis",
    badge: "03 // AI PROFIT INTELLIGENCE",
    title: "AI Margin & Profit Analysis",
    description:
      "AI analyzes revenue, direct costs, and net margin across every order, highlighting cost spikes and pricing gaps before profit drops.",
    leftNote:
      "Shows why margin changes on specific orders and where to adjust pricing.",
  },
  {
    id: "customers",
    num: "04",
    label: "Customers",
    badge: "04 // CLIENT CRM",
    title: "Client & Order History",
    description:
      "Keep customer contacts, approved specs, delivery dates, and past orders organized in one place for fast repeat quotes.",
    leftNote:
      "Full context on every client, order spec, and payment status.",
  },
];

export default function CapabilitiesTabs() {
  const [activeId, setActiveId] = useState<TabId>("orders");
  const activeTab = TABS.find((t) => t.id === activeId) ?? TABS[0];

  return (
    <section
      id="capabilities"
      className="scroll-mt-24 border-t border-white/10 px-6 py-24"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-400">
            AI &amp; Core Modules
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            AI chat order cards and real-time profit analysis.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            Switch between modules to see how AI creates order cards from chat
            and analyzes workshop expenses and net margin.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-4">
            {TABS.map((tab) => {
              const isActive = tab.id === activeId;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveId(tab.id)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm transition ${
                    isActive
                      ? "border-violet-500/40 bg-violet-500/15 font-semibold text-white"
                      : "border-white/10 bg-[#111421] text-zinc-400 hover:border-white/20 hover:text-white"
                  }`}
                >
                  <span>
                    <span className="mr-2.5 text-xs text-violet-400">
                      {tab.num}.
                    </span>
                    {tab.label}
                  </span>
                  {isActive && (
                    <span className="rounded bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-violet-300">
                      ACTIVE
                    </span>
                  )}
                </button>
              );
            })}

            <div className="mt-4 rounded-xl border border-white/10 bg-[#111421] p-4 text-xs leading-relaxed text-zinc-400">
              {activeTab.leftNote}
            </div>
          </div>

          <div className="rounded-3xl border border-violet-500/25 bg-[#111421] p-6 shadow-2xl shadow-violet-950/15 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-violet-400">
                  {activeTab.badge}
                </p>
                <h3 className="mt-1 text-2xl font-bold text-white">
                  {activeTab.title}
                </h3>
              </div>
              <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs text-violet-300">
                OrderPilot AI
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-zinc-400">
              {activeTab.description}
            </p>

            {activeId === "orders" && (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Incoming Chat Message
                  </p>
                  <p className="mt-2.5 rounded-lg bg-white/[0.03] p-3 text-xs leading-relaxed text-zinc-300">
                    &ldquo;Hi! Need a 3.2m kitchen in Egger cashmere, Blum
                    closers, delivery by Dec 25. Budget around 850k.&rdquo;
                  </p>
                </div>

                <div className="rounded-xl border border-violet-500/25 bg-violet-500/[0.06] p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-violet-300">
                      AI Order Card · #ORD-104
                    </span>
                    <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-300">
                      Ready
                    </span>
                  </div>
                  <div className="mt-2.5 space-y-1.5 text-xs text-zinc-200">
                    <p>Item: Custom Kitchen (3.2m)</p>
                    <p className="text-zinc-400">Material: Egger Cashmere · Blum</p>
                    <p className="text-zinc-400">Target: 850,000 ₸ · Due Dec 25</p>
                  </div>
                </div>
              </div>
            )}

            {activeId === "expenses" && (
              <div className="mt-6 space-y-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-200">
                    Monthly Cost Breakdown
                  </span>
                  <span className="text-zinc-400">Total: 1,800,000 ₸</span>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-zinc-300">Materials (LDSP, MDF, edge)</span>
                    <span className="text-violet-300">1,026,000 ₸ (57%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10">
                    <div className="h-2 w-[57%] rounded-full bg-violet-500" />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-zinc-300">Workshop labor &amp; assembly</span>
                    <span className="text-zinc-300">486,000 ₸ (27%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10">
                    <div className="h-2 w-[27%] rounded-full bg-violet-400/70" />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-zinc-300">Hardware, packaging &amp; delivery</span>
                    <span className="text-zinc-300">288,000 ₸ (16%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10">
                    <div className="h-2 w-[16%] rounded-full bg-fuchsia-400/70" />
                  </div>
                </div>
              </div>
            )}

            {activeId === "analytics" && (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                  <p className="text-xs text-zinc-400">Net Profit (Monthly)</p>
                  <p className="mt-1 text-2xl font-bold text-emerald-400">
                    600,000 ₸
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    25% net margin across active workshop orders
                  </p>
                </div>

                <div className="rounded-2xl border border-violet-500/25 bg-violet-500/[0.06] p-4">
                  <p className="text-xs font-semibold text-violet-300">
                    AI Profit Insight
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-200">
                    Custom kitchens average{" "}
                    <span className="font-semibold text-emerald-400">32%</span>{" "}
                    net margin, while standard wardrobes sit at{" "}
                    <span className="font-semibold text-amber-300">14%</span>{" "}
                    due to hardware &amp; delivery add-ons.
                  </p>
                </div>
              </div>
            )}

            {activeId === "customers" && (
              <div className="mt-6 divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[0.02]">
                {[
                  {
                    name: "Aliya Nurpeisova",
                    meta: "2 orders · Custom kitchen & pantry",
                    amount: "790,000 ₸",
                  },
                  {
                    name: "Daniyar K.",
                    meta: "1 order · Built-in closet",
                    amount: "320,000 ₸",
                  },
                  {
                    name: "Arman S.",
                    meta: "3 orders · Repeat workshop client",
                    amount: "1,140,000 ₸",
                  },
                ].map((client) => (
                  <div
                    key={client.name}
                    className="flex items-center justify-between px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-white">{client.name}</p>
                      <p className="text-zinc-400">{client.meta}</p>
                    </div>
                    <span className="font-semibold text-violet-300">
                      {client.amount}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}