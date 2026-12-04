"use client";

import { useEffect } from "react";
import { MoonIcon, SunIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { THEME_STORAGE_KEY } from "@/components/theme-script";

type Theme = "light" | "dark";

/** Page background per theme, for the browser UI color (<meta theme-color>). */
const THEME_COLORS: Record<Theme, string> = {
  light: "#ffffff",
  dark: "#121318",
};

function currentTheme(): Theme {
  const set = document.documentElement.dataset.theme;
  if (set === "light" || set === "dark") return set;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    .forEach((meta) => (meta.content = THEME_COLORS[theme]));
}

/**
 * Sun/moon button that flips between light and dark mode and remembers the
 * choice. Until it's clicked, the site follows the OS setting. Both icons are
 * rendered and CSS shows the right one, so the server HTML doesn't depend on
 * the theme (no hydration mismatch) and the icon is right before JS loads.
 */
export function ThemeToggle({ className }: { className?: string }) {
  // Follow changes made in other tabs.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== THEME_STORAGE_KEY) return;
      if (e.newValue === "light" || e.newValue === "dark") {
        applyTheme(e.newValue);
      } else {
        delete document.documentElement.dataset.theme;
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggle = () => {
    const next: Theme = currentTheme() === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage unavailable (e.g. private mode): the switch still applies.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
      className={cn(
        "flex items-center justify-center transition-opacity hover:opacity-80",
        className,
      )}
    >
      <MoonIcon className="size-5 sm:size-6 dark:hidden" />
      <SunIcon className="hidden size-5 sm:size-6 dark:block" />
    </button>
  );
}
