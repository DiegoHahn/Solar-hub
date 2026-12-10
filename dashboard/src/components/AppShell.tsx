"use client";

import { usePathname } from "next/navigation";
import { Nav } from "@/components/Nav";
import { DemoBanner } from "@/components/DemoBanner";

export function AppShell({
  children,
  isDemo = false,
}: {
  children: React.ReactNode;
  isDemo?: boolean;
}) {
  const pathname = usePathname();
  const isAuth = pathname.startsWith("/login") || pathname.startsWith("/auth");

  if (isAuth) {
    return <div className="min-h-screen w-full">{children}</div>;
  }

  return (
    // Column as tall as the viewport, so a page can stretch its content down to the bottom nav
    <div className="flex min-h-dvh flex-col">
      <Nav isDemo={isDemo} />
      <div className="flex flex-1 flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0 md:pl-56">
        {isDemo && <DemoBanner />}
        {children}
      </div>
    </div>
  );
}
