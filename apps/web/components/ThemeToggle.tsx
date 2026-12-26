"use client";

import { useEffect, useState } from "react";
import { THEME_KEY, type Theme } from "@/lib/theme";

function current(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function apply(theme: Theme) {
  if (theme === "light") document.documentElement.dataset.theme = "light";
  else delete document.documentElement.dataset.theme;
}

/** Sun/moon button that switches between the dark and light (Highlighter) palettes. */
export function ThemeToggle({ withLabel = false }: { withLabel?: boolean }) {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(current());
    // Keep other open tabs in step.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== THEME_KEY) return;
      const t: Theme = e.newValue === "light" ? "light" : "dark";
      apply(t);
      setTheme(t);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const next: Theme = theme === "light" ? "dark" : "light";
  const label = `Switch to ${next} mode`;

  return (
    <button
      type="button"
      aria-label={withLabel ? undefined : label}
      title={label}
      onClick={() => {
        apply(next);
        setTheme(next);
        try {
          window.localStorage.setItem(THEME_KEY, next);
        } catch {
          // Not saved (private mode); still switches for this visit.
        }
      }}
      className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-2.5 rounded-lg border border-edge text-paper hover:border-construct ${withLabel ? "w-full px-4 text-[15px]" : ""}`}
    >
      {/* Before mount the theme is unknown; the icon box keeps its size either way. */}
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className={theme === null ? "opacity-0" : ""}>
        {theme === "light" ? (
          <path d="M13.5 10.2A6 6 0 0 1 5.8 2.5a6 6 0 1 0 7.7 7.7z" fill="none" stroke="currentColor" strokeWidth="1.5" />
        ) : (
          <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <circle cx="8" cy="8" r="3" />
            <path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" />
          </g>
        )}
      </svg>
      {withLabel && <span>{theme === "light" ? "Dark mode" : "Light mode"}</span>}
    </button>
  );
}
