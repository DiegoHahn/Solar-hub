"use client";

import { useState, Suspense } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { clearDemoCookie } from "./actions";
import {
  RiLockPasswordLine,
  RiMailLine,
  RiArrowRightLine,
  RiShieldCheckLine,
  RiEyeLine,
  RiEyeOffLine,
} from "@remixicon/react";
import { useI18n } from "@/i18n";
import { LanguageToggle } from "@/components/LanguageToggle";
import { ThemeToggle } from "@/components/ThemeToggle";

function LoginForm() {
  const { t } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(() => {
    const errorParam = searchParams.get("error");
    if (errorParam === "unauthorized_email") {
      return { type: "error", text: t.auth.unauthorizedEmail };
    }
    if (errorParam === "auth_callback_failed") {
      return { type: "error", text: t.auth.googleAuthFailed };
    }
    return null;
  });

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;

      await clearDemoCookie();
      router.push("/");
      router.refresh();
    } catch (err) {
      console.error("Sign-in failed:", err);
      setMessage({ type: "error", text: t.auth.invalidCredentials });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setMessage(null);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) throw error;
    } catch (err) {
      console.error("Google sign-in failed:", err);
      setMessage({
        type: "error",
        text: t.auth.googleAuthFailed,
      });
      setGoogleLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[var(--background)] px-4 py-12 text-[var(--foreground)]">
      {/* Theme & Language Toggles in Top-Right Corner */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
        <ThemeToggle compact />
        <LanguageToggle />
      </div>

      <div className="relative w-full max-w-md">
        {/* Main Card */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-8 shadow-[0_4px_24px_rgba(38,32,26,0.06)] dark:shadow-none">
          {/* Logo & Title */}
          <div className="mb-6 text-center">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--accent-soft)]">
              <Image src="/logo.png" alt="Solar Hub" width={36} height={36} priority />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
              Solar Hub
            </h1>
            <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
              {t.auth.restrictedAccess}
            </p>
          </div>

          {/* Feedback Messages */}
          {message && (
            <div
              className={`mb-5 rounded-xl border p-3 text-xs leading-relaxed ${
                message.type === "error"
                  ? "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                  : "border-[var(--accent)]/30 bg-[var(--accent-soft)] text-[var(--foreground)]"
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Google Login Button */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={googleLoading || loading}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] py-2.5 px-4 text-sm font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent)]/40 active:scale-[0.99] disabled:opacity-50"
          >
            {googleLoading ? (
              <div className="size-4 animate-spin rounded-full border-2 border-[var(--muted-foreground)] border-t-transparent" />
            ) : (
              <svg className="size-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            )}
            <span>{t.auth.continueWithGoogle}</span>
          </button>

          {/* Divider */}
          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[var(--border-subtle)]" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-[var(--surface)] px-2.5 text-[var(--muted-foreground)]">
                {t.auth.orEmailPassword}
              </span>
            </div>
          </div>

          {/* Password Form */}
          <form onSubmit={handlePasswordLogin} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium text-[var(--foreground)]"
              >
                {t.auth.emailLabel}
              </label>
              <div className="relative mt-1">
                <RiMailLine className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.auth.emailPlaceholder}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] py-2.5 pl-9 pr-3 text-sm text-[var(--foreground)] placeholder-[var(--muted-foreground)] transition-colors focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-medium text-[var(--foreground)]"
              >
                {t.auth.passwordLabel}
              </label>
              <div className="relative mt-1">
                <RiLockPasswordLine className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.auth.passwordPlaceholder}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] py-2.5 pl-9 pr-10 text-sm text-[var(--foreground)] placeholder-[var(--muted-foreground)] transition-colors focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                >
                  {showPassword ? (
                    <RiEyeOffLine className="size-4" />
                  ) : (
                    <RiEyeLine className="size-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] py-2.5 text-sm font-semibold text-white dark:text-[#111113] transition-opacity hover:opacity-90 active:scale-[0.99] disabled:opacity-50"
            >
              {loading ? (
                <div className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <>
                  <span>{t.auth.signInButton}</span>
                  <RiArrowRightLine className="size-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Security Footer */}
        <div className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-[var(--muted-foreground)]">
          <RiShieldCheckLine className="size-3.5" />
          <span>{t.auth.encryptedAuth}</span>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--background)]" />}>
      <LoginForm />
    </Suspense>
  );
}
