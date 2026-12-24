import Link from "next/link";
import { ArrowRight, Moon, Store } from "lucide-react";
import ThemeSwitcher from "@/components/theme/ThemeSwitcher";

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 py-8">
      <header>
        <p className="text-sm font-medium text-violet-400">Account</p>
        <h1 className="mt-1 text-3xl font-semibold text-white">Settings</h1>
        <p className="mt-2 text-slate-400">Manage your company profile and preferences.</p>
      </header>

      <section className="rounded-2xl border border-white/10 bg-[#111421] p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-600/15 text-violet-300">
            <Store size={20} />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-white">Company profile</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Logo, cover, description, address, contacts, working hours and delivery.
            </p>
            <Link
              href="/dashboard/store"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500"
            >
              Edit in My Store
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#111421] p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-600/15 text-violet-300">
            <Moon size={20} />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-white">Theme</h2>
            <p className="mb-4 mt-2 text-sm leading-6 text-slate-400">
              Choose how OrderPilot looks on this device.
            </p>
            <ThemeSwitcher />
          </div>
        </div>
      </section>
    </div>
  );
}