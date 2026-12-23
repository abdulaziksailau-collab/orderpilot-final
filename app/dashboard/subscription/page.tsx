const plans = [
  {
    name: "Free",
    price: "0 ₸",
    period: "per month",
    features: ["Up to 10 orders per month", "My Store and Products", "Basic order tracking"],
  },
  {
    name: "Pro",
    price: "4 990 ₸",
    period: "per month",
    features: ["Unlimited orders", "Payments and expenses", "Profit per order"],
    highlight: true,
  },
  {
    name: "Business",
    price: "12 990 ₸",
    period: "per month",
    features: ["Everything in Pro", "Team access", "Priority support"],
  },
];

export default function SubscriptionPage() {
  return (
    <div className="mx-auto max-w-5xl py-12">
      <h1 className="text-3xl font-semibold text-white">Subscription</h1>
      <p className="mt-4 text-slate-400">
        New accounts get 30 days of Pro for free, no card required.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-2xl border p-6 ${
              plan.highlight
                ? "border-violet-500 bg-violet-600/10"
                : "border-white/10 bg-[#111421]"
            }`}
          >
            <h2 className="text-xl font-semibold text-white">{plan.name}</h2>
            <p className="mt-3 text-3xl font-semibold text-white">{plan.price}</p>
            <p className="text-sm text-slate-400">{plan.period}</p>
            <ul className="mt-6 space-y-2 text-sm text-slate-300">
              {plan.features.map((f) => (
                <li key={f}>• {f}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <p className="mt-8 text-sm text-slate-500">
        Online payment for subscriptions is in development and will be available after the pilot.
      </p>
    </div>
  );
}
