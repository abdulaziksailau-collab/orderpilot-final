"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";

type Role = "client" | "company";

const AUTH_STORAGE_KEY = "orderpilot_auth_user_v1";

interface WorkspaceModalProps {
  buttonLabel?: string;
  buttonClassName?: string;
}

export default function WorkspaceModal({
  buttonLabel = "Try demo",
  buttonClassName,
}: WorkspaceModalProps) {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState<Role | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  function enterWorkspace(role: Role) {
    setLoading(role);
    setError("");

    const user =
      role === "client"
        ? {
            name: "Demo Customer",
            email: "client@orderpilot.demo",
            role: "client",
          }
        : {
            name: "Жихаз Шебері",
            email: "company@orderpilot.demo",
            role: "company",
            companyId: "comp-1",
          };

    try {
      localStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify(user)
      );

      router.push("/workspace");
    } catch {
      setError(
        "Please enable browser storage to open the demo."
      );

      setLoading(null);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setError("");
          setLoading(null);
        }}
        className={
          buttonClassName ||
          "cursor-pointer rounded-xl border border-violet-500/30 bg-violet-500/15 px-5 py-2.5 text-sm font-semibold text-violet-200 transition hover:bg-violet-600 hover:text-white"
        }
      >
        {buttonLabel}
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md"
            onClick={() => setOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="demo-title"
              onClick={(event) => event.stopPropagation()}
              className="relative my-auto w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-[#0E111D] p-6 text-white shadow-2xl sm:p-8"
            >
              <div className="pointer-events-none absolute -right-24 -top-32 h-72 w-72 rounded-full bg-violet-600/20 blur-[90px]" />

              <div className="relative">
                <div className="mb-7 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src="/orderpilot.svg"
                      alt=""
                      width={36}
                      height={36}
                    />

                    <span className="text-xl font-bold tracking-tight">
                      OrderPilot
                    </span>
                  </div>

                  <button
                    type="button"
                    autoFocus
                    aria-label="Close"
                    onClick={() => setOpen(false)}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/10 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Interactive prototype
                </div>

                <h2
                  id="demo-title"
                  className="text-3xl font-bold tracking-tight"
                >
                  Explore OrderPilot
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  Choose a workspace and experience both
                  sides of the marketplace.
                </p>

                <div className="mt-7 space-y-4">
                  <button
                    type="button"
                    disabled={loading !== null}
                    onClick={() => enterWorkspace("client")}
                    className="group flex w-full cursor-pointer items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-left transition duration-300 hover:border-violet-500/50 hover:bg-violet-500/10 disabled:opacity-50"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-400">
                      <svg
                        width="25"
                        height="25"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="8" r="4" />
                        <path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2" />
                      </svg>
                    </div>

                    <div className="flex-1">
                      <h3 className="text-base font-semibold">
                        {loading === "client"
                          ? "Opening..."
                          : "Customer"}
                      </h3>

                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                        Discover businesses, request custom
                        products and track orders.
                      </p>
                    </div>

                    <span className="text-xl text-zinc-500 transition group-hover:translate-x-1 group-hover:text-violet-400">
                      →
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={loading !== null}
                    onClick={() => enterWorkspace("company")}
                    className="group flex w-full cursor-pointer items-center gap-4 rounded-2xl border border-violet-500/30 bg-violet-500/[0.08] p-5 text-left transition duration-300 hover:border-violet-500/70 hover:bg-violet-500/15 disabled:opacity-50"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-600 text-white">
                      <svg
                        width="25"
                        height="25"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect
                          x="3"
                          y="7"
                          width="18"
                          height="14"
                          rx="2"
                        />

                        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />

                        <path d="M3 12h18" />

                        <path d="M12 10v4" />
                      </svg>
                    </div>

                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold">
                          {loading === "company"
                            ? "Opening..."
                            : "Business"}
                        </h3>

                        <span className="rounded-md bg-violet-500/20 px-2 py-0.5 text-[10px] font-medium text-violet-300">
                          WORKSPACE
                        </span>
                      </div>

                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                        Manage your store, customer messages,
                        orders and business insights.
                      </p>
                    </div>

                    <span className="text-xl text-violet-400 transition group-hover:translate-x-1">
                      →
                    </span>
                  </button>
                </div>

                {error && (
                  <p className="mt-4 text-sm text-rose-400">
                    {error}
                  </p>
                )}

                <div className="mt-7 border-t border-white/10 pt-5 text-center">
                  <p className="text-xs text-zinc-500">
                    No registration required · Sample data
                  </p>

                  <p className="mt-2 text-xs text-zinc-500">
                    Demo workspace interface is in Russian.
                  </p>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}