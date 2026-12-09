"use client";

import { useI18n } from "@/i18n";
import { cx } from "@/lib/utils";
import { RiTranslate2 } from "@remixicon/react";

export function LanguageToggle({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();

  return (
    <div
      className={cx(
        "flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-0.5",
        className,
      )}
      role="group"
      aria-label={t.nav.language}
    >
      <div className="flex items-center pl-2 pr-1 text-[var(--muted-foreground)]">
        <RiTranslate2 className="size-3.5" aria-hidden="true" />
      </div>
      <button
        type="button"
        onClick={() => setLocale("pt-BR")}
        aria-pressed={locale === "pt-BR"}
        className={cx(
          "flex-1 rounded-lg px-2 py-1 text-xs font-semibold transition-all",
          locale === "pt-BR"
            ? "bg-[var(--surface)] text-[var(--accent)] shadow-xs"
            : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
        )}
      >
        PT
      </button>
      <button
        type="button"
        onClick={() => setLocale("en")}
        aria-pressed={locale === "en"}
        className={cx(
          "flex-1 rounded-lg px-2 py-1 text-xs font-semibold transition-all",
          locale === "en"
            ? "bg-[var(--surface)] text-[var(--accent)] shadow-xs"
            : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
        )}
      >
        EN
      </button>
    </div>
  );
}
