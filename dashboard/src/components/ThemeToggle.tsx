"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import { RiSunLine, RiMoonLine } from "@remixicon/react";
import { cx } from "@/lib/utils";
import { useIsClient } from "@/lib/useIsClient";
import { useI18n } from "@/i18n";

export function ThemeToggle({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = useI18n();
  const mounted = useIsClient();

  const isDark = mounted ? resolvedTheme === "dark" : false;

  // Keep mobile browser status bar color in sync with the in-app theme toggle.
  // Rewrites the single theme-color tag rendered by the root layout's viewport export.
  useEffect(() => {
    if (!mounted) return;
    const color = isDark ? "#111113" : "#f7f3ec";
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]:not([media])');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    meta.content = color;
  }, [mounted, isDark]);

  if (compact) {
    return (
      <button
        type="button"
        onClick={() => setTheme(isDark ? "light" : "dark")}
        aria-label={t.nav.toggleTheme}
        title={isDark ? t.nav.lightMode : t.nav.darkMode}
        className={cx(
          "inline-flex size-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--foreground)] transition-colors hover:bg-[var(--surface)]",
          className,
        )}
      >
        {isDark ? (
          <RiSunLine className="size-4 text-[var(--accent)]" aria-hidden="true" />
        ) : (
          <RiMoonLine className="size-4 text-[var(--muted-foreground)]" aria-hidden="true" />
        )}
      </button>
    );
  }

  return (
    <div
      className={cx(
        "flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-0.5",
        className,
      )}
      role="group"
      aria-label={t.nav.theme}
    >
      <button
        type="button"
        onClick={() => setTheme("light")}
        aria-pressed={!isDark}
        className={cx(
          "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all",
          !isDark
            ? "bg-[var(--surface)] text-[var(--foreground)] shadow-xs"
            : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
        )}
      >
        <RiSunLine className="size-3.5" aria-hidden="true" />
        {t.nav.lightMode}
      </button>
      <button
        type="button"
        onClick={() => setTheme("dark")}
        aria-pressed={isDark}
        className={cx(
          "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all",
          isDark
            ? "bg-[var(--surface)] text-[var(--foreground)] shadow-xs"
            : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
        )}
      >
        <RiMoonLine className="size-3.5" aria-hidden="true" />
        {t.nav.darkMode}
      </button>
    </div>
  );
}
