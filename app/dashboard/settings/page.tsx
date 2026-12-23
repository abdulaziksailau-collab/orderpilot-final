import Link from "next/link";

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl py-12">
      <h1 className="text-3xl font-semibold text-white">Settings</h1>
      <p className="mt-4 text-slate-400">Manage your company and account.</p>

      <div className="mt-10 space-y-4">
        <div className="rounded-2xl border border-white/10 bg-[#111421] p-6">
          <h2 className="text-lg font-semibold text-white">Company profile</h2>
          <p className="mt-2 text-sm text-slate-400">
            Logo, cover, description, address, contacts, working hours and delivery.
          </p>
          <Link
            href="/dashboard/store"
            className="mt-4 inline-block rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500"
          >
            Edit in My Store
          </Link>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111421] p-6">
          <h2 className="text-lg font-semibold text-white">Theme</h2>
          <p className="mt-2 text-sm text-slate-400">
            Light, dark and system themes are in development and will be available after the pilot.
          </p>
        </div>
      </div>
    </div>
  );
}
