"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Row = {
  order_id: string;
  order_number: number;
  title: string;
  status: string;
  currency: string;
  total_amount: number;
  net_received: number;
  total_expenses: number;
  outstanding_amount: number;
};

const money = (value: number, currency: string) =>
  `${Number(value).toLocaleString("en-US")} ${currency}`;

export default function FinancePage() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    createClient()
      .from("order_financial_summary")
      .select("*")
      .neq("status", "cancelled")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(error.message);
        setRows((data as Row[]) ?? []);
      });
  }, []);

  const currencies = [...new Set((rows ?? []).map((r) => r.currency))];

  return (
    <div className="mx-auto max-w-5xl space-y-8 py-8">
      <header>
        <p className="text-sm font-medium text-violet-400">Business</p>
        <h1 className="mt-1 text-3xl font-semibold text-white">Finance</h1>
        <p className="mt-2 text-slate-400">
          Money received, expenses and estimated profit across your orders.
        </p>
      </header>

      {error && <p className="text-sm text-orange-400">{error}</p>}
      {rows === null && <p className="text-slate-400">Loading...</p>}
      {rows?.length === 0 && !error && (
        <p className="rounded-2xl border border-white/10 bg-[#111421] p-6 text-slate-400">
          No orders yet. Create your first order to see finance data.
        </p>
      )}

      {currencies.map((currency) => {
        const list = (rows ?? []).filter((r) => r.currency === currency);
        const sum = (pick: (r: Row) => number) =>
          list.reduce((total, r) => total + Number(pick(r)), 0);

        const cards = [
          { label: "Received", value: sum((r) => r.net_received), color: "text-emerald-400" },
          { label: "Expenses", value: sum((r) => r.total_expenses), color: "text-orange-400" },
          { label: "Balance due", value: sum((r) => r.outstanding_amount), color: "text-white" },
          {
            label: "Estimated profit",
            value: sum((r) => r.total_amount - r.total_expenses),
            color: "text-violet-400",
          },
        ];

        return (
          <section key={currency} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-4">
              {cards.map((card) => (
                <div key={card.label} className="rounded-2xl border border-white/10 bg-[#111421] p-5">
                  <p className="text-sm text-slate-400">{card.label}</p>
                  <p className={`mt-2 text-2xl font-semibold ${card.color}`}>
                    {money(card.value, currency)}
                  </p>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#111421]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 text-slate-400">
                  <tr>
                    {["Order", "Price", "Received", "Expenses", "Est. profit"].map((h) => (
                      <th key={h} className="px-5 py-3 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {list.map((r) => (
                    <tr key={r.order_id} className="border-b border-white/5 text-slate-200">
                      <td className="px-5 py-4">
                        <Link href={`/dashboard/orders/${r.order_id}`} className="text-violet-400">
                          #{r.order_number} {r.title}
                        </Link>
                      </td>
                      <td className="px-5 py-4">{money(r.total_amount, currency)}</td>
                      <td className="px-5 py-4">{money(r.net_received, currency)}</td>
                      <td className="px-5 py-4">{money(r.total_expenses, currency)}</td>
                      <td className="px-5 py-4">{money(r.total_amount - r.total_expenses, currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}

      <p className="text-sm text-slate-500">
        Estimated profit is order price minus expenses. It is not accounting data.
      </p>
    </div>
  );
}