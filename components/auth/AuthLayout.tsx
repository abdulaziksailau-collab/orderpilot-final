import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChartNoAxesCombined,
  MessageSquareText,
  PackageCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";

type AuthLayoutProps = {
  children: ReactNode;
};

const features = [
  {
    icon: MessageSquareText,
    title: "Turn conversations into orders",
  },
  {
    icon: PackageCheck,
    title: "Manage production and deliveries",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Understand your business finances",
  },
];

export default function AuthLayout({
  children,
}: AuthLayoutProps) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#080A12] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-48 -top-48 h-[650px] w-[650px] rounded-full bg-violet-700/10 blur-[140px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -right-48 h-[600px] w-[600px] rounded-full bg-indigo-700/10 blur-[160px]"
      />

      <header className="relative z-10 mx-auto flex w-full max-w-[1600px] items-center justify-between px-5 py-6 sm:px-10 lg:px-16">
        <Link
          href="/"
          className="flex items-center gap-3 transition hover:opacity-80"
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

        <Link
          href="/"
          className="flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={16} />

          <span className="hidden sm:inline">
            Back to website
          </span>

          <span className="sm:hidden">
            Back
          </span>
        </Link>
      </header>

      <div className="relative z-10 mx-auto grid min-h-[calc(100svh-160px)] w-full max-w-[1440px] items-center gap-16 px-5 py-10 sm:px-10 lg:grid-cols-2 lg:px-16 lg:py-16">
        <section className="hidden lg:block">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-sm font-medium text-violet-300">
            <Sparkles size={15} />
            The intelligent business workspace
          </div>

          <h1 className="text-5xl font-bold leading-[1.12] tracking-[-0.055em] xl:text-7xl">
            Every order.
            <br />

            <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
              Under control.
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-400">
            Bring your conversations, orders and
            finances together in one connected
            workspace.
          </p>

          <div className="mt-9 space-y-5">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="flex items-center gap-4"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/15 bg-violet-500/10 text-violet-300">
                    <Icon size={21} />
                  </div>

                  <span className="text-[15px] font-medium text-slate-200">
                    {feature.title}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="relative mt-12 max-w-[500px]">
            <div className="absolute inset-0 rounded-[30px] bg-violet-600/10 blur-[60px]" />

            <div className="relative overflow-hidden rounded-[26px] border border-white/10 bg-[#111421]/90 p-6 shadow-2xl">
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
                    <TrendingUp size={20} />
                  </div>

                  <span className="font-semibold">
                    Business overview
                  </span>
                </div>

                <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-400">
                  Sample data
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-white/[0.06] bg-white/[0.035] p-4">
                  <p className="text-xs text-slate-400">
                    Revenue
                  </p>

                  <p className="mt-2 text-lg font-bold">
                    2.4M ₸
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.06] bg-white/[0.035] p-4">
                  <p className="text-xs text-slate-400">
                    Profit
                  </p>

                  <p className="mt-2 text-lg font-bold text-emerald-400">
                    600K ₸
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.06] bg-white/[0.035] p-4">
                  <p className="text-xs text-slate-400">
                    Orders
                  </p>

                  <p className="mt-2 text-lg font-bold">
                    14
                  </p>
                </div>
              </div>

              <svg
                viewBox="0 0 440 120"
                className="mt-5 w-full"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id="auth-chart-gradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                    gradientUnits="objectBoundingBox"
                  >
                    <stop
                      offset="0%"
                      stopColor="#8b5cf6"
                      stopOpacity="0.32"
                    />

                    <stop
                      offset="100%"
                      stopColor="#8b5cf6"
                      stopOpacity="0"
                    />
                  </linearGradient>
                </defs>

                {[20, 50, 80, 110].map((y) => (
                  <line
                    key={y}
                    x1="0"
                    x2="440"
                    y1={y}
                    y2={y}
                    stroke="#ffffff"
                    strokeOpacity="0.05"
                    strokeDasharray="4 5"
                  />
                ))}

                <path
                  d="M0 100 C35 95 60 58 95 65 S150 100 190 72 S240 45 275 50 S340 65 375 30 S420 25 440 12 L440 120 L0 120 Z"
                  fill="url(#auth-chart-gradient)"
                />

                <path
                  d="M0 100 C35 95 60 58 95 65 S150 100 190 72 S240 45 275 50 S340 65 375 30 S420 25 440 12"
                  stroke="#a78bfa"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                <circle
                  cx="437"
                  cy="14"
                  r="4"
                  fill="#c4b5fd"
                />
              </svg>

              <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-400/10 bg-emerald-500/[0.06] px-4 py-3">
                <div className="flex items-center gap-2 text-sm text-emerald-300">
                  <Check size={16} />
                  Order confirmed
                </div>

                <span className="text-sm font-semibold text-emerald-400">
                  +450,000 ₸
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[470px]">
          <div className="rounded-[28px] border border-white/[0.09] bg-[#10131F]/95 p-6 shadow-2xl shadow-black/20 sm:p-10">
            {children}
          </div>

          <Link
            href="/workspace"
            className="mt-7 flex items-center justify-center gap-2 text-sm text-slate-400 transition hover:text-violet-300"
          >
            Explore the demo workspace

            <ArrowUpRight size={16} />
          </Link>
        </section>
      </div>

      <footer className="relative z-10 mx-auto flex max-w-[1600px] items-center justify-center px-6 py-6 text-xs text-slate-500">
        © 2026 OrderPilot. All rights reserved.
      </footer>
    </main>
  );
}