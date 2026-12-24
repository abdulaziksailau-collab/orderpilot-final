"use client";

import { useLayoutEffect } from "react";

export default function ThemeApplier() {
  useLayoutEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: light)");

    const apply = () => {
      const saved = localStorage.getItem("orderpilot-theme") ?? "dark";
      const light = saved === "light" || (saved === "system" && media.matches);
      document.documentElement.dataset.theme = light ? "light" : "dark";
    };

    apply();
    media.addEventListener("change", apply);
    window.addEventListener("orderpilot-theme-change", apply);

    return () => {
      media.removeEventListener("change", apply);
      window.removeEventListener("orderpilot-theme-change", apply);
      delete document.documentElement.dataset.theme;
    };
  }, []);

  return null;
}