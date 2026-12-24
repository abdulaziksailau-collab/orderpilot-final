"use client";

import { useState } from "react";
import { Check, Crown, Sparkles } from "lucide-react";

type PlanItem = {
  id: "free" | "pro" | "business";
  name: string;
  price: string;
  period: string;
  buttonLabel: string;
  features: string[];
  highlight: boolean;
};

const plans: PlanItem[] = [
  {
    id: "free",
    name: "Free",
    price: "0 ₸",
    period: "per month",
    buttonLabel: "Select Free plan",
    features: ["Up to 10 orders per month", "My Store and Products", "Basic order tracking"],
    highlight: false,
  },
  {
    id: "pro",
    name: "Pro",
    price: "4 990 ₸",
    period: "per month",
    buttonLabel: "Start Pro plan",
    features: ["Unlimited orders", "Payments and expenses", "Profit per order"],
    highlight: true,
  },
  {
    id: "business",
    name: "Business",
    price: "12 990 ₸",
    period: "per month",
    buttonLabel: "Request Business plan",
    features: ["Everything in Pro", "Team access", "Priority support"],
    highlight: false,
  },
];

export default function SubscriptionPage() {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-5xl space-y-8 py-8">
      <header>
        <p className="text-sm font-medium text-violet-400">Account</p>
        <h1 className="mt-1 text-3xl font-semibold text-white">Subscription</h1>
        <p className="mt-2 text-slate-400">
          New accounts get 30 days of Pro for free, no card required.
        </p>
      </header>

      <div className="flex items-center gap-3 rounded-2xl border border-violet-500/30 bg-violet-600/10 p-5">
        <Crown size={20} className="text-violet-300" />
        <p className="text-sm text-slate-200">
          Current plan: <span className="font-semibold text-white">Pro trial</span>, 27 days left
        </p>
      </div>

      {selectedPlan && (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
          <div className="flex items-center gap-2.5">
            <Sparkles size={18} className="shrink-0 text-emerald-300" />
            <span>
              Selected <strong className="text-white">{selectedPlan}</strong>. Plan changes and online
              checkout are handled with onboarding support during the pilot.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedPlan(null)}
            className="rounded-lg border border-emerald-400/30 px-3 py-1 text-xs font-medium text-emerald-100 hover:bg-emerald-500/20"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`flex flex-col rounded-2xl border p-6 ${
              plan.highlight
                ? "border-violet-500 bg-violet-600/10"
                : "border-white/10 bg-[#111421]"
            }`}
          >
            {plan.highlight && (
              <span className="mb-3 w-fit rounded-full bg-violet-600 px-3 py-1 text-xs font-medium text-white">
                Most popular
              </span>
            )}
            <h2 className="text-xl font-semibold text-white">{plan.name}</h2>
            <p className="mt-3 text-3xl font-semibold text-white">{plan.price}</p>
            <p className="text-sm text-slate-400">{plan.period}</p>

            <ul className="mt-6 flex-1 space-y-3 text-sm text-slate-300">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <Check size={16} className="mt-0.5 shrink-0 text-emerald-400" />
                  {feature}
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => setSelectedPlan(`${plan.name} (${plan.price}/${plan.period})`)}
              className={`mt-6 w-full rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                plan.highlight
                  ? "bg-violet-600 text-white hover:bg-violet-500"
                  : "border border-white/15 bg-white/5 text-white hover:bg-white/10"
              }`}
            >
              {plan.buttonLabel}
            </button>
          </div>
        ))}
      </div>

      <p className="text-sm text-slate-400">
        Direct self-serve card billing is being rolled out with pilot onboarding; select a plan above
        to note your preferred tier.
      </p>
    </div>
  );
}
