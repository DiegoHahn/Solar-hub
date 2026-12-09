import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { ThemeProvider } from "@/components/theme-provider";
import { AppShell } from "@/components/AppShell";
import { isDemoMode } from "@/lib/dataSource";
import { getServerLocale, getServerI18n } from "@/i18n/server";
import { I18nProvider } from "@/i18n/context";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return {
    title: "Solar Hub",
    description: t.overview.subtitle,
    manifest: "/manifest.webmanifest",
    icons: { apple: "/icons/apple-touch-icon.png" },
    // iOS does not read the manifest: these tags make "Add to Home Screen" open full screen.
    appleWebApp: { capable: true, title: "Solar Hub", statusBarStyle: "black-translucent" },
  };
}

export const viewport: Viewport = {
  // One tag with no media query: the theme is picked in the app, not by the OS, so
  // ThemeToggle rewrites this tag. Media-scoped tags would win over it and follow the OS.
  themeColor: "#f7f3ec",
  // Lets the layout extend under the notch and the home indicator when installed.
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [isDemo, locale] = await Promise.all([isDemoMode(), getServerLocale()]);

  return (
    <html lang={locale} className={GeistSans.variable} suppressHydrationWarning>
      <body className="antialiased bg-[var(--background)] text-[var(--foreground)] transition-colors duration-200">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <I18nProvider initialLocale={locale}>
            <AppShell isDemo={isDemo}>{children}</AppShell>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
