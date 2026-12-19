import WorkspaceModal from "../components/WorkspaceModal";
import CapabilitiesTabs from "../components/CapabilitiesTabs";
import Image from "next/image";
import OrderDemo from "../components/OrderDemo";

export default function Home() {
  const features = [
    {
      icon: "✦",
      title: "AI Order Capture",
      description:
        "Turn customer conversations into structured order drafts.",
    },
    {
      icon: "↗",
      title: "Financial Analytics",
      description:
        "Track revenue, expenses and profit for every order.",
    },
    {
      icon: "◎",
      title: "Customer Management",
      description:
        "Keep customers, conversations and orders in one workspace.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#080a12] text-white font-sans">

{/* NAVIGATION */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#080a12]/90 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
          <a href="#" className="flex shrink-0 items-center gap-3">
            <Image
              src="/orderpilot.svg"
              alt="OrderPilot logo"
              width={40}
              height={40}
            />
            <span className="text-xl font-bold tracking-tight">
              OrderPilot
            </span>
          </a>

          <div className="hidden items-center gap-6 text-sm text-zinc-400 lg:flex">
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#capabilities" className="transition hover:text-white">
              Capabilities
            </a>
            <a href="#how-it-works" className="transition hover:text-white">
              How it works
            </a>
            <a href="#ai-analysis" className="transition hover:text-white">
              AI Intelligence
            </a>
            <a href="#about" className="transition hover:text-white">
              About
            </a>
            <a href="#roadmap" className="transition hover:text-white">
              Roadmap
            </a>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <WorkspaceModal />
            <a
              href="#how-it-works"
              className="hidden rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black transition hover:bg-violet-200 sm:inline-block"
            >
              Explore
            </a>
          </div>
        </nav>
      </header>

      <main>

{/* HERO SECTION */}
        <section className="relative overflow-hidden px-6 pb-20 pt-20 md:pt-24">
          <div className="pointer-events-none absolute left-1/2 top-0 h-[450px] w-[750px] -translate-x-1/2 rounded-full bg-violet-600/15 blur-[120px]" />

          <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
            {/* LEFT SIDE */}
            <div className="text-center lg:text-left">
              <div className="mb-6 inline-flex rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-sm text-violet-300">
                ✦ The intelligent business workspace
              </div>

              <h1 className="text-5xl font-bold leading-tight tracking-tight md:text-6xl">
                Every conversation.
                <br />
                <span className="text-violet-400">An opportunity.</span>
              </h1>

              <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-zinc-400 lg:mx-0">
                Turn customer conversations into organized orders, automate your
                workflow and understand your real profit. All in one intelligent
                workspace.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-4 lg:justify-start">
<WorkspaceModal
  buttonLabel="Launch demo →"
  buttonClassName="cursor-pointer rounded-xl bg-violet-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-violet-600/20 transition duration-300 hover:-translate-y-1 hover:bg-violet-500 hover:shadow-violet-600/30"
/>

                <a
                  href="#how-it-works"
                  className="rounded-xl border border-white/15 px-7 py-3.5 font-semibold transition hover:bg-white/5"
                >
                  See how it works
                </a>
              </div>

              <p className="mt-4 text-xs text-zinc-500">
                Free interactive demo · No registration required
              </p>
            </div>

            {/* RIGHT SIDE: DASHBOARD PREVIEW */}
            <div className="rounded-3xl border border-violet-500/25 bg-[#111421] p-5 shadow-2xl shadow-violet-950/20 sm:p-6">
              <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="ml-2 text-xs text-zinc-400">
                    orderpilot / workspace
                  </span>
                </div>
                <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-0.5 text-[11px] text-violet-300">
                  Sample data
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                  <p className="text-[11px] text-zinc-400">Revenue</p>
                  <p className="mt-1 text-base font-bold text-white sm:text-lg">
                    2.4M ₸
                  </p>
                  <p className="mt-0.5 text-[11px] text-emerald-400">+18.4%</p>
                </div>

                <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                  <p className="text-[11px] text-zinc-400">Net Profit</p>
                  <p className="mt-1 text-base font-bold text-violet-300 sm:text-lg">
                    600K ₸
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-400">25% margin</p>
                </div>

                <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                  <p className="text-[11px] text-zinc-400">Active Orders</p>
                  <p className="mt-1 text-base font-bold text-white sm:text-lg">
                    14
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-400">In progress</p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                <div className="mb-3 flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-300">
                    Profit &amp; Margin Trend
                  </span>
                  <span className="text-zinc-500">Last 6 weeks</span>
                </div>
                <svg
                  viewBox="0 0 320 76"
                  className="h-20 w-full overflow-visible"
                  aria-hidden="true"
                >
                  <line
                    x1="0"
                    y1="62"
                    x2="320"
                    y2="62"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="1"
                  />
                  <polyline
                    fill="none"
                    stroke="rgba(167,139,250,0.45)"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    points="0,54 64,46 128,49 192,34 256,30 320,22"
                  />
                  <polyline
                    fill="none"
                    stroke="#a78bfa"
                    strokeWidth="2.5"
                    points="0,58 64,40 128,43 192,24 256,19 320,10"
                  />
                </svg>
              </div>

              <div className="mt-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.03] px-3.5 py-2.5">
                  <div>
                    <p className="font-medium text-zinc-200">
                      Order #104 · Custom Kitchen
                    </p>
                    <p className="text-[11px] text-zinc-500">Agreed in chat</p>
                  </div>
                  <span className="font-semibold text-emerald-400">
                    +450,000 ₸
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.03] px-3.5 py-2.5">
                  <div>
                    <p className="font-medium text-zinc-200">
                      Materials · Egger &amp; Blum
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      Tracked on order
                    </p>
                  </div>
                  <span className="font-semibold text-orange-300">
                    -145,000 ₸
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <OrderDemo />

{/* PROBLEM & SOLUTION */}
        <section
          id="problem-solution"
          className="scroll-mt-24 border-t border-white/10 px-6 py-24"
        >
          <div className="mx-auto max-w-6xl">
            <div className="mb-12 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-400">
                Problem &amp; Solution
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
                Small business operations are fractured by default.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                When orders live in chats, expenses sit in notebooks, and
                margins are guessed manually, real profit stays hidden until
                month-end.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* LEFT: THE PROBLEM */}
              <div className="rounded-2xl border border-white/10 bg-[#111421] p-7">
                <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                  The Problem
                </p>

                <div className="mt-6 space-y-5 text-sm">
                  <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                    <p className="font-semibold text-white">
                      Disconnected tools
                    </p>
                    <p className="mt-1 leading-relaxed text-zinc-400">
                      Orders arrive through chats, specs sit in notes, and
                      customer agreements get lost across threads.
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                    <p className="font-semibold text-white">
                      Notebooks &amp; manual ledgers
                    </p>
                    <p className="mt-1 leading-relaxed text-zinc-400">
                      Handwritten records and separate tables delay cost
                      visibility and slow down order tracking.
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                    <p className="font-semibold text-white">
                      Unclear order profitability
                    </p>
                    <p className="mt-1 leading-relaxed text-zinc-400">
                      Materials, labor, and delivery are counted separately,
                      making real profit per order hard to see.
                    </p>
                  </div>
                </div>
              </div>

              {/* RIGHT: THE SOLUTION */}
              <div className="rounded-2xl border border-violet-500/25 bg-[#111421] p-7">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">
                    The Solution · OrderPilot Core
                  </p>
                  <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-0.5 text-[11px] text-violet-300">
                    Unified workspace
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  Orders, expenses, customers, and profit connected in one
                  workflow so every agreement updates your numbers in one place.
                </p>

                <div className="mt-6 grid grid-cols-2 gap-3.5 text-sm">
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                    <span className="text-xs text-violet-400">01</span>
                    <p className="mt-1 font-semibold text-white">Orders</p>
                    <p className="mt-1 text-xs text-zinc-400">
                      Chat-to-order drafts &amp; statuses
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                    <span className="text-xs text-violet-400">02</span>
                    <p className="mt-1 font-semibold text-white">Expenses</p>
                    <p className="mt-1 text-xs text-zinc-400">
                      Materials, labor &amp; delivery
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                    <span className="text-xs text-violet-400">03</span>
                    <p className="mt-1 font-semibold text-white">Customers</p>
                    <p className="mt-1 text-xs text-zinc-400">
                      Contacts, deadlines &amp; history
                    </p>
                  </div>

                  <div className="rounded-xl border border-violet-500/25 bg-violet-500/10 p-4">
                    <span className="text-xs text-violet-300">04</span>
                    <p className="mt-1 font-semibold text-white">Net Profit</p>
                    <p className="mt-1 text-xs text-zinc-300">
                      Real margin &amp; AI explanations
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="scroll-mt-24 border-t border-white/10 px-6 py-24">

          <div className="mx-auto max-w-6xl">

            <div className="mb-14 text-center">
              <p className="mb-4 text-sm text-violet-400">
                THE PLATFORM
              </p>

              <h2 className="text-4xl font-bold md:text-5xl">
                Everything your business needs.
              </h2>

              <p className="mt-5 text-zinc-400">
                Less manual work. More time to grow.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">

              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 transition duration-300 hover:-translate-y-1 hover:border-violet-500/50"
                >

                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/15 text-2xl text-violet-400">
                    {feature.icon}
                  </div>

                  <h3 className="mb-3 text-xl font-semibold">
                    {feature.title}
                  </h3>

                  <p className="leading-relaxed text-zinc-400">
                    {feature.description}
                  </p>

                </div>
              ))}

            </div>
          </div>
        </section>

<CapabilitiesTabs />

        {/* AI BUSINESS ANALYSIS */}

        <section
          id="ai-analysis"
          className="scroll-mt-24 border-t border-white/10 px-6 py-28"
        >
          <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-2">

            {/* LEFT SIDE */}

            <div>
              <p className="mb-5 text-sm font-medium tracking-widest text-violet-400">
                ORDERPILOT INTELLIGENCE
              </p>

              <h2 className="text-4xl font-bold tracking-tight md:text-5xl">
                Don&apos;t just track your business.
                <span className="mt-2 block text-violet-400">
                  Understand it.
                </span>
              </h2>

              <p className="mt-6 text-lg leading-relaxed text-zinc-400">
                Your business generates valuable financial data
                every day. OrderPilot aims to turn that data into
                actionable insights, helping you understand costs,
                identify problems and make better decisions.
              </p>

              <div className="mt-8 space-y-5">
                {[
                  "Understand why your profit changes",
                  "Identify orders with low profit margins",
                  "Discover unnecessary expenses",
                  "Explore pricing recommendations",
                  "Generate intelligent financial reports",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-500/15 text-violet-400">
                      ✓
                    </span>
                    <span className="text-zinc-300">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* AI ANALYSIS PREVIEW */}

            <div className="rounded-3xl border border-violet-500/20 bg-[#111421] p-6 shadow-2xl shadow-violet-900/10">

              <div className="mb-7 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/15 text-2xl text-violet-400">
                  ✦
                </div>

                <div>
                  <h3 className="font-semibold">
                    OrderPilot Intelligence
                  </h3>
                  <p className="text-xs text-zinc-500">
                    AI business analysis preview
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Revenue", value: "2.4M ₸" },
                  { label: "Expenses", value: "1.8M ₸" },
                  { label: "Profit", value: "600K ₸" },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-xl border border-white/5 bg-white/5 p-3 sm:p-4"
                  >
                    <p className="text-xs text-zinc-400">
                      {metric.label}
                    </p>
                    <p className="mt-2 text-sm font-bold sm:text-xl">
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="ml-8 mt-8 rounded-2xl bg-violet-600/20 p-4 text-sm">
                Why did my profit decrease this month?
              </div>

              <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5">

                <p className="mb-4 font-medium text-violet-400">
                  ✦ AI Analysis
                </p>

                <p className="text-sm leading-relaxed text-zinc-300">
                  Your expenses increased faster than revenue.
                  Material costs were one of the main contributing factors.
                </p>

                <div className="my-5 space-y-4 border-y border-white/10 py-5 text-sm">

                  <div className="flex justify-between gap-3">
                    <span className="text-zinc-400">
                      Material costs
                    </span>
                    <span className="text-orange-400">+18%</span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-zinc-400">
                      Profit margin
                    </span>
                    <span className="text-orange-400">-5 pp</span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-zinc-400">
                      Low-margin orders
                    </span>
                    <span className="text-orange-400">3</span>
                  </div>

                </div>

                <div className="rounded-xl border border-violet-500/20 bg-violet-500/10 p-4">
                  <p className="mb-2 text-sm font-semibold text-violet-300">
                    Recommendation
                  </p>

                  <p className="text-sm leading-relaxed text-zinc-300">
                    Review your pricing for low-margin orders
                    and compare material costs across suppliers.
                  </p>
                </div>

              </div>

              <p className="mt-5 text-center text-xs text-zinc-500">
                Illustrative analysis · Sample data
              </p>

            </div>

          </div>
        </section>

      </main>

{/* ROADMAP */}
        <section
          id="roadmap"
          className="scroll-mt-24 border-t border-white/10 px-6 py-24"
        >
          <div className="mx-auto max-w-6xl">
            <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-400">
                  Execution Plan
                </p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
                  Milestones on the road to launch.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  Step-by-step path from interactive prototype to real pilots
                  and full AI financial analysis.
                </p>
              </div>

              <div className="rounded-2xl border border-violet-500/25 bg-[#111421] px-5 py-4 text-left">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-violet-300">
                  Targeted Validation
                </p>
                <p className="mt-1 text-lg font-bold text-white">
                  10 Pilot Businesses
                </p>
                <p className="text-xs text-zinc-400">
                  Custom furniture &amp; local workshops in KZ
                </p>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-[#111421] p-7">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-violet-400">
                    ● PHASE 01
                  </span>
                  <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-zinc-400">
                    UX &amp; PROTOTYPE
                  </span>
                </div>
                <p className="mt-6 text-3xl font-bold text-white">01</p>
                <h3 className="mt-2 text-lg font-semibold text-white">
                  Refine core flows
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  Polish chat-to-order drafting, order cards, expense tracking,
                  and dashboard screens.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#111421] p-7">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-violet-400">
                    ● PHASE 02
                  </span>
                  <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-zinc-400">
                    PILOT TESTING
                  </span>
                </div>
                <p className="mt-6 text-3xl font-bold text-white">02</p>
                <h3 className="mt-2 text-lg font-semibold text-white">
                  Validate with real shops
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  Test order speed, material cost tracking, and margin
                  calculations with early business users.
                </p>
              </div>

              <div className="rounded-2xl border border-violet-500/25 bg-[#111421] p-7">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-violet-300">
                    ● PHASE 03
                  </span>
                  <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-0.5 text-violet-300">
                    AI ANALYTICS
                  </span>
                </div>
                <p className="mt-6 text-3xl font-bold text-white">03</p>
                <h3 className="mt-2 text-lg font-semibold text-white">
                  Expand AI business analyst
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  Add deeper profit variance explanations, cost alerts, and
                  practical pricing recommendations.
                </p>
              </div>
            </div>
          </div>
        </section>

{/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#080a12] px-6 py-14">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-10 border-b border-white/10 pb-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <a href="#" className="flex items-center gap-3">
                <Image
                  src="/orderpilot.svg"
                  alt="OrderPilot logo"
                  width={36}
                  height={36}
                />
                <span className="text-lg font-bold tracking-tight">
                  OrderPilot
                </span>
              </a>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-400">
                OrderPilot is an early-stage business management &amp; AI
                analytics workspace for custom orders, starting with furniture
                workshops in Kazakhstan.
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                Navigation
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
                <li>
                  <a href="#problem-solution" className="transition hover:text-white">
                    Problem &amp; Solution
                  </a>
                </li>
                <li>
                  <a href="#features" className="transition hover:text-white">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="transition hover:text-white">
                    How it works
                  </a>
                </li>
                <li>
                  <a href="#ai-analysis" className="transition hover:text-white">
                    AI Intelligence
                  </a>
                </li>
                <li>
                  <a href="#roadmap" className="transition hover:text-white">
                    Roadmap
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                Workspace
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
                <li>
                  <a href="#how-it-works" className="transition hover:text-white">
                    Chat-to-Order Demo
                  </a>
                </li>
                <li>
                  <a href="#ai-analysis" className="transition hover:text-white">
                    Profit Analysis
                  </a>
                </li>
                <li className="text-xs text-zinc-500">
                  Interactive simulation · Sample data
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-sm text-zinc-500">
            <span>© 2026 OrderPilot. All rights reserved.</span>
            <span className="text-xs text-zinc-500">
              Built in Next.js · Sample business data
            </span>
          </div>
        </div>
      </footer>
      </div>
);
}