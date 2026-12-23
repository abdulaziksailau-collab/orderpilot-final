import Link from "next/link";

export default function FinancePage() {
  return (
    <div className="mx-auto max-w-3xl py-12">
      <h1 className="text-3xl font-semibold text-white">Finance</h1>
      <p className="mt-4 text-slate-400">
        Income, expenses and estimated profit are calculated for each order.
        Open an order to see its payments, expenses and profit.
      </p>
      <Link
        href="/dashboard/orders"
        className="mt-6 inline-block rounded-xl bg-violet-600 px-5 py-3 text-sm font-medium text-white hover:bg-violet-500"
      >
        Go to Orders
      </Link>
      <p className="mt-8 text-sm text-slate-500">
        A combined finance report across all orders is in development and will be available after the pilot.
      </p>
    </div>
  );
}
