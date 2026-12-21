"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  ShoppingBag,
  MessageSquare,
  Store,
  Package,
  Boxes,
  Wallet,
  ChartNoAxesCombined,
  Crown,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  X,
  Building2,
  Sparkles,
  CircleHelp,
  LoaderCircle,
  ArrowUpRight,
  type LucideIcon,
} from "lucide-react";

import { createClient } from "../../lib/supabase/client";

// ============================================================
// TYPES
// ============================================================

type DashboardShellProps = {
  children: ReactNode;

  companyName: string;
  companyCategory: string | null;

  displayName: string;
  initials: string;
  email: string;

  subscriptionLabel: string;
  trialDaysLeft: number;
  isTrialActive: boolean;
  hasPaidPlan: boolean;

  logoUrl?: string | null;

  availableRoutes?: string[];
};

type NavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

type NavigationGroup = {
  title: string;
  items: NavigationItem[];
};

// ============================================================
// NAVIGATION
// ============================================================

const navigation: NavigationGroup[] = [
  {
    title: "Workspace",
    items: [
      {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
      },
      {
        label: "Orders",
        href: "/dashboard/orders",
        icon: ShoppingBag,
      },
      {
        label: "Messages",
        href: "/dashboard/messages",
        icon: MessageSquare,
      },
    ],
  },
  {
    title: "Business",
    items: [
      {
        label: "My Store",
        href: "/dashboard/store",
        icon: Store,
      },
      {
        label: "Products",
        href: "/dashboard/products",
        icon: Package,
      },
      {
        label: "Inventory",
        href: "/dashboard/inventory",
        icon: Boxes,
      },
      {
        label: "Finance",
        href: "/dashboard/finance",
        icon: Wallet,
      },
    ],
  },
  {
    title: "Intelligence",
    items: [
      {
        label: "Business Analyst",
        href: "/dashboard/analyst",
        icon: ChartNoAxesCombined,
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        label: "Subscription",
        href: "/dashboard/subscription",
        icon: Crown,
      },
      {
        label: "Settings",
        href: "/dashboard/settings",
        icon: Settings,
      },
    ],
  },
];

// ============================================================
// DEFAULT AVAILABLE ROUTES
// ============================================================

const defaultRoutes = ["/dashboard"];

// ============================================================
// DASHBOARD SHELL
// ============================================================

export default function DashboardShell({
  children,

  companyName,
  companyCategory,

  displayName,
  initials,
  email,

  subscriptionLabel,
  trialDaysLeft,
  isTrialActive,
  hasPaidPlan,

  logoUrl = null,

  availableRoutes = defaultRoutes,
}: DashboardShellProps) {
  const pathname = usePathname();

  const [collapsed, setCollapsed] = useState(false);

  const [mobileOpen, setMobileOpen] = useState(false);

  const [profileOpen, setProfileOpen] = useState(false);

  const [signingOut, setSigningOut] = useState(false);

  const [signOutError, setSignOutError] = useState("");

  const profileRef = useRef<HTMLDivElement>(null);

  const mobileButtonRef =
    useRef<HTMLButtonElement>(null);

  const mobileCloseRef =
    useRef<HTMLButtonElement>(null);

  // ==========================================================
  // ACTIVE PAGE
  // ==========================================================

  function isActive(href: string) {
    if (href === "/dashboard") {
      return pathname === href;
    }

    return (
      pathname === href ||
      pathname.startsWith(`${href}/`)
    );
  }

  const currentPage =
    navigation
      .flatMap((group) => group.items)
      .find((item) => isActive(item.href))
      ?.label ?? "Dashboard";

  // ==========================================================
  // SUBSCRIPTION PROGRESS
  // ==========================================================

  const trialProgress = Math.min(
    100,
    Math.max(0, (trialDaysLeft / 30) * 100)
  );

  // ==========================================================
  // CLOSE PROFILE MENU
  // ==========================================================

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(
          event.target as Node
        )
      ) {
        setProfileOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setMobileOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, []);

  // ==========================================================
  // MOBILE MENU
  // ==========================================================

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    const previousOverflow =
      document.body.style.overflow;

    const opener = mobileButtonRef.current;

    document.body.style.overflow = "hidden";

    mobileCloseRef.current?.focus();

    const media = window.matchMedia(
      "(min-width: 1024px)"
    );

    function handleResize() {
      if (media.matches) {
        setMobileOpen(false);
      }
    }

    media.addEventListener("change", handleResize);

    return () => {
      document.body.style.overflow =
        previousOverflow;

      media.removeEventListener(
        "change",
        handleResize
      );

      opener?.focus();
    };
  }, [mobileOpen]);

  // ==========================================================
  // SIGN OUT
  // ==========================================================

  async function handleSignOut() {
    if (signingOut) {
      return;
    }

    setSigningOut(true);
    setSignOutError("");

    try {
      const supabase = createClient();

      const { error } =
        await supabase.auth.signOut({
          scope: "local",
        });

      if (error) {
        throw error;
      }

      window.location.replace("/login");
    } catch {
      setSignOutError(
        "Unable to sign out. Please try again."
      );

      setSigningOut(false);
    }
  }

  // ==========================================================
  // SIDEBAR
  // ==========================================================

  function renderSidebar(mobile: boolean) {
    const compact = !mobile && collapsed;

    return (
      <div className="flex h-full min-h-0 flex-col bg-[#0C0F19]">

        {/* LOGO */}

        <div
          className={`flex h-[76px] shrink-0 items-center border-b border-white/[0.055] ${
            compact
              ? "justify-center px-3"
              : "justify-between px-5"
          }`}
        >
          <Link
            href="/dashboard"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3"
            aria-label="OrderPilot dashboard"
          >
            <Image
              src="/orderpilot.svg"
              alt=""
              width={34}
              height={34}
              priority
              className="shrink-0"
            />

            {!compact && (
              <span className="text-[21px] font-bold tracking-[-0.8px] text-white">
                OrderPilot
              </span>
            )}
          </Link>

          {mobile ? (
            <button
              ref={mobileCloseRef}
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
            >
              <X size={20} />
            </button>
          ) : (
            !compact && (
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-white/[0.06] hover:text-white"
              >
                <PanelLeftClose size={18} />
              </button>
            )
          )}
        </div>

        {/* COMPANY INFORMATION */}

        <div
          className={`shrink-0 ${
            compact ? "px-3" : "px-4"
          } py-4`}
        >
          <div
            title={companyName}
            className={`flex items-center rounded-2xl border border-white/[0.065] bg-white/[0.025] ${
              compact
                ? "justify-center p-2"
                : "gap-3 p-3"
            }`}
          >
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-violet-400/15 bg-violet-500/10 text-violet-400">
              {logoUrl ? (
                <Image
                  src={logoUrl}
                  alt={companyName}
                  width={40}
                  height={40}
                  unoptimized
                  className="h-full w-full object-cover"
                />
              ) : (
                <Building2 size={21} />
              )}
            </div>

            {!compact && (
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-semibold text-white">
                  {companyName}
                </div>

                <div className="mt-1 truncate text-[11px] text-slate-500">
                  {companyCategory || "Business"}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* NAVIGATION */}

        <nav
          aria-label="Business navigation"
          className="min-h-0 flex-1 overflow-y-auto px-3 pb-4 [scrollbar-width:thin] [scrollbar-color:#242737_transparent]"
        >
          {navigation.map((group, groupIndex) => (
            <div
              key={group.title}
              className={
                groupIndex === 0 ? "" : "mt-5"
              }
            >
              {!compact ? (
                <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  {group.title}
                </p>
              ) : (
                groupIndex > 0 && (
                  <div className="mx-2 mb-3 h-px bg-white/[0.06]" />
                )
              )}

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  const active = isActive(
                    item.href
                  );

                  const available =
                    availableRoutes.includes(
                      item.href
                    );

                  const classes = `
                    group relative flex h-[43px]
                    w-full items-center rounded-xl
                    text-[13px] font-medium
                    transition-all duration-200
                    ${
                      compact
                        ? "justify-center"
                        : "gap-3 px-3"
                    }
                    ${
                      active
                        ? "bg-gradient-to-r from-violet-600/25 to-purple-600/10 text-violet-300 ring-1 ring-inset ring-violet-500/20"
                        : available
                          ? "text-slate-400 hover:bg-white/[0.045] hover:text-white"
                          : "cursor-default text-slate-500"
                    }
                  `;

                  const content = (
                    <>
                      {active && (
                        <span className="absolute left-0 h-5 w-[3px] rounded-r-full bg-violet-400 shadow-[0_0_12px_rgba(167,139,250,0.7)]" />
                      )}

                      <Icon
                        size={18}
                        strokeWidth={1.8}
                        className={`shrink-0 ${
                          active
                            ? "text-violet-400"
                            : ""
                        }`}
                      />

                      {!compact && (
                        <>
                          <span className="flex-1 truncate text-left">
                            {item.label}
                          </span>

                          {active && (
                            <ChevronRight
                              size={14}
                              className="text-violet-400"
                            />
                          )}

                          {!available && (
                            <span className="rounded-md border border-white/[0.045] bg-white/[0.025] px-1.5 py-0.5 text-[9px] font-medium text-slate-500">
                              Soon
                            </span>
                          )}
                        </>
                      )}
                    </>
                  );

                  if (!available) {
                    return (
                      <button
                        key={item.href}
                        type="button"
                        disabled
                        className={classes}
                        title={`${item.label} — Coming soon`}
                        aria-label={`${item.label} — Coming soon`}
                      >
                        {content}
                      </button>
                    );
                  }

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() =>
                        setMobileOpen(false)
                      }
                      className={classes}
                      title={item.label}
                      aria-label={item.label}
                      aria-current={
                        active ? "page" : undefined
                      }
                    >
                      {content}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* SUBSCRIPTION */}

        <div className="shrink-0 border-t border-white/[0.055] p-4">
          {!compact ? (
            <div className="relative overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-600/15 via-violet-500/[0.07] to-purple-600/10 p-4">
              <div className="pointer-events-none absolute -top-10 -right-8 h-28 w-28 rounded-full bg-violet-500/10 blur-2xl" />

              <div className="relative flex items-center gap-2">
                <Crown
                  size={17}
                  className="text-violet-400"
                />

                <span className="text-[13px] font-semibold text-violet-200">
                  {subscriptionLabel}
                </span>

                <Sparkles
                  size={13}
                  className="ml-auto text-violet-400/70"
                />
              </div>

              {isTrialActive ? (
                <>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[12px] text-slate-400">
                      {trialDaysLeft}{" "}
                      {trialDaysLeft === 1
                        ? "day"
                        : "days"}{" "}
                      left
                    </span>

                    <span className="text-[11px] text-violet-300">
                      30 days
                    </span>
                  </div>

                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-400 transition-all duration-500"
                      style={{
                        width: `${trialProgress}%`,
                      }}
                    />
                  </div>
                </>
              ) : (
                <p className="mt-2 text-[12px] leading-5 text-slate-400">
                  {hasPaidPlan
                    ? "Your subscription is active."
                    : "Manage your business plan."}
                </p>
              )}

              {availableRoutes.includes(
                "/dashboard/subscription"
              ) && (
                <Link
                  href="/dashboard/subscription"
                  onClick={() =>
                    setMobileOpen(false)
                  }
                  className="mt-3 flex items-center gap-1 text-[12px] font-medium text-violet-300 transition hover:text-white"
                >
                  Manage plan
                  <ArrowUpRight size={13} />
                </Link>
              )}
            </div>
          ) : (
            <div
              title={
                isTrialActive
                  ? `${subscriptionLabel} · ${trialDaysLeft} days left`
                  : subscriptionLabel
              }
              className="flex h-11 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/10 text-violet-400"
            >
              <Crown size={20} />
            </div>
          )}
        </div>

        {/* PROFILE INFORMATION */}

        <div
          className={`flex shrink-0 items-center border-t border-white/[0.055] ${
            compact
              ? "justify-center px-3 py-4"
              : "gap-3 px-5 py-4"
          }`}
        >
          <div
            title={displayName}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-700 text-[12px] font-bold text-white shadow-lg shadow-violet-950/30"
          >
            {initials}
          </div>

          {!compact && (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-white">
                  {displayName}
                </p>

                <p className="mt-0.5 text-[11px] text-slate-500">
                  Business owner
                </p>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                title="Sign out"
                aria-label="Sign out"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
              >
                {signingOut ? (
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <LogOut size={17} />
                )}
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  // ==========================================================
  // MAIN LAYOUT
  // ==========================================================

  return (
    <div className="min-h-dvh bg-[#080A12] text-white antialiased">

      {/* DESKTOP SIDEBAR */}

      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden border-r border-white/[0.055] transition-[width] duration-300 lg:block ${
          collapsed ? "w-[82px]" : "w-[258px]"
        }`}
      >
        {renderSidebar(false)}
      </aside>

      {/* MOBILE SIDEBAR */}

      {mobileOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/65 backdrop-blur-sm"
          />

          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Business navigation"
            className="absolute inset-y-0 left-0 w-[285px] max-w-[88vw] border-r border-white/[0.08] shadow-2xl"
          >
            {renderSidebar(true)}
          </aside>
        </div>
      )}

      {/* MAIN WORKSPACE */}

      <div
        inert={mobileOpen}
        className={`min-h-dvh min-w-0 transition-[padding] duration-300 ${
          collapsed
            ? "lg:pl-[82px]"
            : "lg:pl-[258px]"
        }`}
      >

        {/* TOP HEADER */}

        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-white/[0.055] bg-[#080A12]/90 px-4 backdrop-blur-xl sm:px-6 lg:h-[76px] lg:px-8">

          {/* LEFT SIDE */}

          <div className="flex min-w-0 items-center gap-3">
            <button
              ref={mobileButtonRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.025] text-slate-300 lg:hidden"
            >
              <Menu size={20} />
            </button>

            {collapsed && (
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                title="Expand sidebar"
                aria-label="Expand sidebar"
                className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/[0.05] hover:text-white lg:flex"
              >
                <PanelLeftOpen size={19} />
              </button>
            )}

            <div className="hidden items-center gap-2 text-[13px] text-slate-500 md:flex">
              <span>Workspace</span>

              <ChevronRight size={14} />
            </div>

            <h1 className="truncate text-[15px] font-semibold tracking-[-0.3px] text-white">
              {currentPage}
            </h1>
          </div>

          {/* RIGHT SIDE */}

          <div className="flex shrink-0 items-center gap-2 sm:gap-4">

            {/* SUBSCRIPTION BADGE */}

            {(isTrialActive || hasPaidPlan) && (
              <div className="hidden items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/[0.08] px-3 py-1.5 text-[12px] font-medium text-violet-300 sm:flex">
                <Crown size={14} />

                <span>{subscriptionLabel}</span>
              </div>
            )}

            <div className="hidden h-6 w-px bg-white/[0.08] sm:block" />

            {/* PROFILE DROPDOWN */}

            <div
              ref={profileRef}
              className="relative"
            >
              <button
                type="button"
                onClick={() =>
                  setProfileOpen((value) => !value)
                }
                aria-label="Open profile menu"
                aria-expanded={profileOpen}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl p-1.5 transition hover:bg-white/[0.04]"
              >
                <div className="relative">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-700 text-[12px] font-bold text-white shadow-lg shadow-violet-950/30">
                    {initials}
                  </div>
                </div>

                <div className="hidden max-w-[160px] text-left xl:block">
                  <p className="truncate text-[13px] font-medium text-white">
                    {displayName}
                  </p>

                  <p className="text-[11px] text-slate-500">
                    Business owner
                  </p>
                </div>

                <ChevronDown
                  size={15}
                  className={`hidden text-slate-500 transition-transform duration-200 sm:block ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="absolute top-full right-0 z-50 mt-3 w-[270px] max-w-[calc(100vw-32px)] overflow-hidden rounded-2xl border border-white/[0.09] bg-[#111421] p-1.5 shadow-2xl shadow-black/50">

                  {/* PROFILE DETAILS */}

                  <div className="border-b border-white/[0.065] px-3 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-700 text-[13px] font-bold text-white">
                        {initials}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-white">
                          {displayName}
                        </p>

                        <p className="mt-0.5 truncate text-[12px] text-slate-500">
                          {email}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-2 rounded-xl bg-white/[0.035] px-3 py-2.5">
                      <Building2
                        size={16}
                        className="shrink-0 text-violet-400"
                      />

                      <span className="truncate text-[12px] text-slate-300">
                        {companyName}
                      </span>
                    </div>
                  </div>

                  {/* PROFILE LINKS */}

                  <div className="py-1.5">
                    {availableRoutes.includes(
                      "/dashboard/settings"
                    ) && (
                      <Link
                        href="/dashboard/settings"
                        onClick={() =>
                          setProfileOpen(false)
                        }
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-slate-300 transition hover:bg-white/[0.05] hover:text-white"
                      >
                        <Settings size={16} />
                        Account settings
                      </Link>
                    )}

                    {availableRoutes.includes(
                      "/dashboard/subscription"
                    ) && (
                      <Link
                        href="/dashboard/subscription"
                        onClick={() =>
                          setProfileOpen(false)
                        }
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-slate-300 transition hover:bg-white/[0.05] hover:text-white"
                      >
                        <Crown size={16} />
                        Subscription
                      </Link>
                    )}

                    <Link
                      href="/"
                      onClick={() =>
                        setProfileOpen(false)
                      }
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-slate-300 transition hover:bg-white/[0.05] hover:text-white"
                    >
                      <ArrowUpRight size={16} />
                      Visit website
                    </Link>

                    <Link
                      href="/workspace"
                      onClick={() =>
                        setProfileOpen(false)
                      }
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-slate-300 transition hover:bg-white/[0.05] hover:text-white"
                    >
                      <CircleHelp size={16} />
                      Explore demo
                    </Link>
                  </div>

                  {/* SIGN OUT */}

                  <div className="border-t border-white/[0.065] pt-1.5">
                    <button
                      type="button"
                      disabled={signingOut}
                      onClick={handleSignOut}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-red-400 transition hover:bg-red-500/[0.08] disabled:opacity-50"
                    >
                      {signingOut ? (
                        <LoaderCircle
                          size={16}
                          className="animate-spin"
                        />
                      ) : (
                        <LogOut size={16} />
                      )}

                      {signingOut
                        ? "Signing out..."
                        : "Sign out"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}

        <main className="mx-auto w-full max-w-[1800px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>

      {/* ERROR MESSAGE */}

      {signOutError && (
        <div
          role="alert"
          className="fixed right-4 bottom-4 z-[100] flex max-w-[calc(100vw-32px)] items-center gap-4 rounded-2xl border border-red-500/20 bg-[#21131D] px-5 py-4 text-[13px] text-red-300 shadow-2xl"
        >
          <span>{signOutError}</span>

          <button
            type="button"
            onClick={() => setSignOutError("")}
            aria-label="Dismiss error"
            className="cursor-pointer text-red-400"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}