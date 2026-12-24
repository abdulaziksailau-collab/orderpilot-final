"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

const options = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

function subscribe(callback: () => void) {
  window.addEventListener("orderpilot-theme-change", callback);
  return () => window.removeEventListener("orderpilot-theme-change", callback);
}

export default function ThemeSwitcher() {
  const theme = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem("orderpilot-theme") ?? "dark",
    () => "dark"
  );

  function choose(value: string) {
    localStorage.setItem("orderpilot-theme", value);
    window.dispatchEvent(new Event("orderpilot-theme-change"));
  }

  return (
    <div className="flex flex-wrap gap-2">
      {options.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          onClick={() => choose(value)}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium ${
            theme === value
              ? "border-violet-500 bg-violet-600 text-white"
              : "border-white/10 text-slate-400"
          }`}
        >
          <Icon size={16} />
          {label}
        </button>
      ))}
    </div>
  );
}