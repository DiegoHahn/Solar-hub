"use client";

import { usePathname } from "next/navigation";
import { useI18n } from "@/i18n";

export function DemoBanner() {
  const pathname = usePathname();
  const { t } = useI18n();

  if (pathname.startsWith("/login") || pathname.startsWith("/auth")) {
    return null;
  }

  return (
    <aside
      aria-label={t.demo.bannerNotice}
      className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--accent-soft)] px-4 py-2 text-xs font-medium text-[var(--accent)]"
    >
      <span className="flex items-center gap-2">
        <span className="size-1.5 rounded-full bg-[var(--accent)]" />
        {t.demo.bannerNotice}
      </span>
      <a
        href="/demo/sair"
        className="rounded-md px-2 py-0.5 font-semibold text-[var(--foreground)] underline decoration-[var(--accent)]/50 underline-offset-2 transition-colors hover:bg-[var(--surface)]/60"
      >
        {t.demo.exitDemo}
      </a>
    </aside>
  );
}
