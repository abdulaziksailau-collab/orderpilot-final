import { BarChart3, Lightbulb, TrendingUp } from "lucide-react";

const insights = [
  {
    title: "Best-margin product",
    text: "Sliding wardrobe, 3 doors: estimated profit 130,000 KZT per order (87% margin).",
    icon: TrendingUp,
  },
  {
    title: "Costs to watch",
    text: "Materials are 60% of the price on made-to-order furniture. Check MDF prices every month.",
    icon: BarChart3,
  },
  {
    title: "Pricing suggestion",
    text: "Orders with a deposit below 30% have more delays. Ask for a 50% prepayment.",
    icon: Lightbulb,
  },
];

export default function BusinessAnalystPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 py-8">
      <header>
        <p className="text-sm font-medium text-violet-400">Intelligence</p>
        <h1 className="mt-1 text-3xl font-semibold text-white">Business Analyst</h1>
        <p className="mt-2 text-slate-400">
          Insights from your orders, prices and expenses.
        </p>
        <span className="mt-3 inline-block rounded-full border border-white/10 px-3 py-1 text-xs text-slate-400">
          Example insights (rule-based, not AI yet)
        </span>
      </header>

      <div className="space-y-4">
        {insights.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex gap-4 rounded-2xl border border-white/10 bg-[#111421] p-6">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-600/15 text-violet-300">
                <Icon size={20} />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">{item.text}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-dashed border-white/15 bg-[#111421] p-6">
        <h2 className="text-lg font-semibold text-white">Next stage</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Ask questions in plain language, for example: “Which product brought the most profit in December?”
          Answers will be based on your own order data.
        </p>
      </div>
    </div>
  );
}