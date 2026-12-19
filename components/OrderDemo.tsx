
"use client";

import { useState } from "react";

export default function OrderDemo() {
  const [agreed, setAgreed] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const messages = [
    { sender: "client", text: "Hello! I need a custom kitchen." },
    { sender: "manager", text: "Of course! The price is 480,000 ₸." },
    { sender: "client", text: "Could we agree on 450,000 ₸?" },
    { sender: "manager", text: "Yes. We can finish it by December 25." },
    { sender: "client", text: "Perfect! That works for me." },
  ];

  function resetDemo() {
    setAgreed(false);
    setConfirmed(false);
  }

  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 px-6 py-24"
    >
      <div className="mx-auto max-w-6xl">

        <div className="mb-14 text-center">
          <p className="mb-4 text-sm tracking-widest text-violet-400">
            EXPERIENCE ORDERPILOT
          </p>

          <h2 className="text-4xl font-bold md:text-5xl">
            From conversation
            <span className="block text-violet-400">
              to confirmed order.
            </span>
          </h2>

          <p className="mt-5 text-zinc-400">
            Try our interactive product demo.
          </p>
        </div>

        <div className="grid gap-5 rounded-3xl border border-white/10 bg-white/[0.03] p-4 md:grid-cols-2">

          {/* CUSTOMER CHAT */}

          <div className="rounded-2xl border border-white/10 bg-[#111421] p-6">

            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-500/20 font-bold text-violet-300">
                A
              </div>

              <div>
                <h3 className="font-semibold">Alex Morgan</h3>
                <p className="text-xs text-zinc-500">
                  Demo customer
                </p>
              </div>
            </div>

            <div className="space-y-4">

              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`rounded-2xl p-4 text-sm ${
                    message.sender === "manager"
                      ? "ml-10 bg-violet-600/20"
                      : "mr-10 bg-white/5"
                  }`}
                >
                  {message.text}
                </div>
              ))}

              {agreed && (
                <div className="ml-10 rounded-2xl bg-violet-600 p-4 text-sm">
                  Deal ✓
                </div>
              )}

              <button
                onClick={() => setAgreed(true)}
                disabled={agreed}
                className="w-full cursor-pointer rounded-xl bg-violet-600 p-4 font-semibold transition hover:bg-violet-500 disabled:cursor-default disabled:opacity-50"
              >
                {agreed ? "Agreement received" : "Deal →"}
              </button>

            </div>
          </div>

          {/* AI ORDER CARD */}

          <div className="rounded-2xl border border-violet-500/30 bg-[#111421] p-6">

            <p className="mb-6 font-semibold text-violet-400">
              ✦ OrderPilot Intelligence
            </p>

            {!agreed ? (
              <div className="flex min-h-[340px] flex-col items-center justify-center text-center">

                <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-violet-500/20 bg-violet-500/10 text-4xl text-violet-400">
                  ✦
                </div>

                <h3 className="text-xl font-semibold">
                  Waiting for agreement
                </h3>

                <p className="mt-3 max-w-xs text-sm leading-relaxed text-zinc-500">
                  Click the agreement button to see how
                  a conversation becomes an order.
                </p>

              </div>
) : (
  <div className="order-reveal">

                <p className="mb-3 text-xs tracking-widest text-emerald-400">
                  ✓ CONVERSATION PROCESSED
                </p>

                <h3 className="text-3xl font-bold">
                  Custom kitchen
                </h3>

                <p className="mt-2 text-sm text-zinc-400">
                  Customer: Alex Morgan
                </p>

                <div className="my-6 rounded-xl border border-violet-500/20 bg-violet-500/10 p-5">

                  <p className="text-sm text-zinc-400">
                    Final agreed price
                  </p>

                  <p className="mt-2 text-3xl font-bold">
                    450,000 ₸
                  </p>

                  <p className="mt-1 text-sm text-zinc-500 line-through">
                    480,000 ₸
                  </p>

                </div>

                <div className="space-y-5 text-sm">

                  <div className="flex justify-between">
                    <span className="text-zinc-400">Deadline</span>
                    <span>December 25</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-zinc-400">Deposit</span>
                    <span>Not specified</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-zinc-400">Expenses</span>
                    <span>Not specified</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-zinc-400">Status</span>
                    <span className="text-emerald-400">
                      {confirmed ? "Confirmed" : "Awaiting review"}
                    </span>
                  </div>

                </div>

                <button
                  onClick={() => setConfirmed(true)}
                  disabled={confirmed}
                  className="mt-8 w-full cursor-pointer rounded-xl bg-emerald-600 p-4 font-semibold transition hover:bg-emerald-500 disabled:opacity-70"
                >
                  {confirmed
                    ? "✓ Order confirmed in demo"
                    : "Confirm order"}
                </button>

              </div>
            )}

          </div>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={resetDemo}
            className="cursor-pointer text-sm text-zinc-400 transition hover:text-white"
          >
            ↻ Restart demonstration
          </button>

          <p className="mt-4 text-xs text-zinc-500">
            Interactive simulation · Sample data · No live AI
          </p>
        </div>

      </div>
    </section>
  );
}
