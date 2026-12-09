"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  RiHome5Line,
  RiHome5Fill,
  RiSunLine,
  RiSunFill,
  RiBuilding2Line,
  RiBuilding2Fill,
  RiBarChartGroupedLine,
  RiBarChartGroupedFill,
  RiLogoutBoxRLine,
  RiUserLine,
} from "@remixicon/react";
import { cx } from "@/lib/utils";
import { useI18n } from "@/i18n";
import { LanguageToggle } from "@/components/LanguageToggle";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Nav({ isDemo = false }: { isDemo?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const { t } = useI18n();
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const navItems = [
    { href: "/", label: t.nav.overview, Icon: RiHome5Line, IconActive: RiHome5Fill },
    {
      href: "/cooperativa",
      label: t.nav.utility,
      Icon: RiBuilding2Line,
      IconActive: RiBuilding2Fill,
    },
    { href: "/placas", label: t.nav.inverters, Icon: RiSunLine, IconActive: RiSunFill },
    {
      href: "/combinada",
      label: t.nav.combined,
      Icon: RiBarChartGroupedLine,
      IconActive: RiBarChartGroupedFill,
    },
  ];

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user?.email) {
        setUserEmail(user.email);
      } else if (isDemo) {
        setUserEmail(t.nav.guestDemo);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user?.email) {
        setUserEmail(session.user.email);
      } else if (isDemo) {
        setUserEmail(t.nav.guestDemo);
      } else {
        setUserEmail(null);
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase, isDemo, t.nav.guestDemo]);

  // Do not render navigation in login or authentication callback screens
  if (pathname.startsWith("/login") || pathname.startsWith("/auth")) {
    return null;
  }

  const handleLogout = async () => {
    if (isDemo) {
      router.push("/demo/sair");
      return;
    }
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <>
      {/* Desktop: fixed sidebar */}
      <nav className="fixed inset-y-0 left-0 z-20 hidden w-56 flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--surface)] px-4 py-6 md:flex">
        <div>
          <span className="mb-8 flex items-center gap-2.5 px-2 text-lg font-semibold tracking-tight text-[var(--foreground)]">
            <Image src="/logo.png" alt="" width={28} height={28} className="shrink-0" priority />
            Solar Hub
          </span>
          <ul className="flex flex-col gap-1">
            {navItems.map(({ href, label, Icon, IconActive }) => {
              const isActive = pathname === href;
              const ActiveIcon = isActive ? IconActive : Icon;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    className={cx(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-[var(--accent-soft)] text-[var(--accent)] font-semibold"
                        : "text-[var(--muted-foreground)] hover:bg-[var(--surface-subtle)] hover:text-[var(--foreground)]",
                    )}
                  >
                    <ActiveIcon className="size-5 shrink-0" aria-hidden="true" />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Sidebar Footer: Theme, Language, User email & Logout */}
        <div className="border-t border-[var(--border-subtle)] pt-4">
          <ThemeToggle className="mb-2 w-full" />
          <LanguageToggle className="mb-3 w-full" />
          {userEmail && (
            <div className="mb-2 flex items-center gap-2 px-2 text-xs text-[var(--muted-foreground)]">
              <RiUserLine className="size-3.5 shrink-0" />
              <span className="truncate">{userEmail}</span>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--muted-foreground)] transition-colors hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
          >
            <RiLogoutBoxRLine className="size-4 shrink-0" />
            {t.nav.signOutPanel}
          </button>
        </div>
      </nav>

      {/* Mobile: top header with logo, theme toggle, language toggle and discreet sign out */}
      {/* pt adds the status bar height when installed on the home screen (viewport-fit=cover) */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--surface)]/95 px-4 pb-2.5 pt-[calc(0.625rem_+_env(safe-area-inset-top))] backdrop-blur-sm md:hidden">
        <span className="flex items-center gap-2 text-base font-semibold tracking-tight text-[var(--foreground)]">
          <Image src="/logo.png" alt="" width={24} height={24} className="shrink-0" priority />
          Solar Hub
        </span>
        <div className="flex items-center gap-2">
          <ThemeToggle compact />
          <LanguageToggle />
          <button
            type="button"
            onClick={handleLogout}
            aria-label={t.nav.logout}
            title={t.nav.signOutPanel}
            className="inline-flex size-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--muted-foreground)] transition-colors hover:text-red-600 dark:hover:text-red-400"
          >
            <RiLogoutBoxRLine className="size-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile: fixed bottom bar (4 clean tabs, no accidental logout) */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-[var(--border-subtle)] bg-[var(--surface)] pb-[env(safe-area-inset-bottom)] md:hidden">
        {navItems.map(({ href, label, Icon, IconActive }) => {
          const isActive = pathname === href;
          const ActiveIcon = isActive ? IconActive : Icon;
          return (
            <Link
              key={href}
              href={href}
              className={cx(
                "flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors",
                isActive
                  ? "text-[var(--accent)] font-semibold"
                  : "text-[var(--muted-foreground)]",
              )}
            >
              <ActiveIcon className="size-5" aria-hidden="true" />
              <span className="truncate">{label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
