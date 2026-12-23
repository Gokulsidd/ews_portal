"use client";

import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import useStore from "@/store/useStore";
import { useI18n } from "@/hooks/useI18n";

/**
 * Professional Light / Dark Mode Toggle button.
 * Default is Light Mode. Seamlessly synchronizes with document.documentElement class "dark",
 * localStorage ("ews_theme"), and Zustand store.
 */
export default function ThemeToggle({ className = "", compact = false }) {
  const { t } = useI18n();
  const theme = useStore((state) => state.theme);
  const toggleTheme = useStore((state) => state.toggleTheme);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted ? theme === "dark" : false;
  const label = isDark
    ? t("common.switchToLight", { defaultValue: "Switch to light mode" })
    : t("common.switchToDark", { defaultValue: "Switch to dark mode" });

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`group relative inline-flex items-center justify-center rounded-full border border-line-strong bg-fg/[0.04] p-2 text-fg-muted backdrop-blur-md transition-all hover:border-google-blue/50 hover:bg-fg/[0.08] hover:text-fg focus:outline-none focus-visible:ring-2 focus-visible:ring-google-blue ${
        compact ? "size-8" : "size-8.5"
      } ${className}`}
    >
      <span className="sr-only">{label}</span>
      {isDark ? (
        <Sun className="size-4 text-google-yellow transition-transform duration-300 group-hover:rotate-45" />
      ) : (
        <Moon className="size-4 text-fg-muted transition-transform duration-300 group-hover:-rotate-12 group-hover:text-google-blue" />
      )}
    </button>
  );
}
