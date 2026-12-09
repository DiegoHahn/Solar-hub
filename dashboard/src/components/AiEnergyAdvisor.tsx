"use client";

import { useState, useEffect } from "react";
import { useIsClient } from "@/lib/useIsClient";
import {
  RiSparklingFill,
  RiRefreshLine,
  RiSunLine,
  RiCalendarLine,
  RiFlashlightLine,
  RiTempHotLine,
  RiShieldCheckLine,
  RiMoneyDollarCircleLine,
  RiCompass3Line,
  RiToolsLine,
} from "@remixicon/react";
import { cx } from "@/lib/utils";
import { useI18n } from "@/i18n";

interface Recommendation {
  title: string;
  description: string;
  icon: "flashlight" | "temp" | "compass" | "shield" | "dollar" | "tools" | string;
}

interface PeriodData {
  summary: string;
  recommendations: Recommendation[];
}

interface UnifiedAdvisorData {
  daily: PeriodData;
  monthly: PeriodData;
  modelUsed?: string;
  switchedDueToQuota?: boolean;
  quotaCount?: number;
  maxPrimaryQuota?: number;
  isCached?: boolean;
  isDemo?: boolean;
  updatedAt?: string;
  warning?: string;
}

export function AiEnergyAdvisor() {
  const { t, locale } = useI18n();
  const [period, setPeriod] = useState<"daily" | "monthly">("daily");
  const [data, setData] = useState<UnifiedAdvisorData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // False when the server asked to wait (cooldown), so the error does not suggest clicking again
  const [retryable, setRetryable] = useState(true);
  const mounted = useIsClient();

  useEffect(() => {
    let isMounted = true;
    async function loadInitial() {
      try {
        const res = await fetch("/api/ai-advisor");
        if (!res.ok) {
          const errJson = await res.json().catch(() => ({}));
          throw new Error(errJson.error || "Failed to load the AI advisor");
        }
        const json: UnifiedAdvisorData = await res.json();
        if (isMounted) {
          setData(json);
        }
      } catch (err) {
        console.error("Failed to load the AI advisor:", err);
        if (isMounted) {
          setError((err instanceof Error && err.message) || t.aiAdvisor.defaultError);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadInitial();
    return () => {
      isMounted = false;
    };
  }, [locale, t.aiAdvisor.defaultError]);

  // Refresh analysis
  const handleRefresh = async () => {
    if (data?.isDemo) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ force: true }),
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        setRetryable(res.status !== 429);
        throw new Error(errJson.error || "Failed to regenerate the analysis");
      }
      const json: UnifiedAdvisorData = await res.json();
      setRetryable(true);
      setData(json);
    } catch (err) {
      console.error("Failed to regenerate the AI advisor:", err);
      setError((err instanceof Error && err.message) || t.aiAdvisor.defaultError);
    } finally {
      setIsLoading(false);
    }
  };

  const activePeriodData = data ? (period === "daily" ? data.daily : data.monthly) : null;

  const modelLabel = data?.modelUsed
    ? data.modelUsed
        .replace(/^gemini-/, "Gemini ")
        .replace(/-/g, " ")
        .split(" ")
        .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : ""))
        .join(" ")
    : "Gemini";

  const quotaBadgeText =
    data?.quotaCount !== undefined
      ? `${modelLabel} · ${data.quotaCount}/${data.maxPrimaryQuota ?? 4}`
      : modelLabel;

  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case "flashlight":
        return <RiFlashlightLine className="size-3.5" />;
      case "temp":
        return <RiTempHotLine className="size-3.5" />;
      case "compass":
        return <RiCompass3Line className="size-3.5" />;
      case "shield":
        return <RiShieldCheckLine className="size-3.5" />;
      case "dollar":
        return <RiMoneyDollarCircleLine className="size-3.5" />;
      case "tools":
      default:
        return <RiToolsLine className="size-3.5" />;
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5 sm:p-6 shadow-[0_2px_12px_rgba(38,32,26,0.04)] dark:shadow-none">
      {/* Top Header: Icon, Title, and Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <RiSparklingFill className="size-4" aria-hidden="true" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-[var(--foreground)]">
              {t.aiAdvisor.title}
            </h2>
            <span
              title={
                data?.switchedDueToQuota
                  ? t.aiAdvisor.primaryQuotaTooltip
                  : t.aiAdvisor.configuredModelTooltip
              }
              className="rounded-full bg-[var(--surface-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--muted-foreground)]"
            >
              {quotaBadgeText}
            </span>
          </div>
        </div>

        {/* Controls: Toggle Daily / Monthly + Regenerate button */}
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setPeriod("daily")}
              className={cx(
                "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium transition-all",
                period === "daily"
                  ? "bg-[var(--surface)] text-[var(--foreground)] font-semibold shadow-2xs"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              <RiSunLine className="size-3.5" aria-hidden="true" />
              {t.aiAdvisor.daily}
            </button>
            <button
              type="button"
              onClick={() => setPeriod("monthly")}
              className={cx(
                "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium transition-all",
                period === "monthly"
                  ? "bg-[var(--surface)] text-[var(--foreground)] font-semibold shadow-2xs"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              <RiCalendarLine className="size-3.5" aria-hidden="true" />
              {t.aiAdvisor.monthly}
            </button>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={!mounted ? false : isLoading || Boolean(data?.isDemo)}
            title={data?.isDemo ? t.aiAdvisor.demoNotice : undefined}
            suppressHydrationWarning
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--foreground)] transition hover:border-[var(--accent)]/50 active:scale-95 disabled:opacity-60"
          >
            <RiRefreshLine
              className={cx("size-3.5", isLoading && "animate-spin text-[var(--accent)]")}
              aria-hidden="true"
            />
            {isLoading ? t.aiAdvisor.consulting : t.aiAdvisor.recalculate}
          </button>
        </div>
      </div>

      {data?.warning && (
        <div className="mt-2.5 text-xs text-[var(--accent)]">{data.warning}</div>
      )}
      {error && activePeriodData && (
        <div className="mt-2.5 text-xs text-rose-600 dark:text-rose-400" role="alert">
          {error}{retryable ? `. ${t.aiAdvisor.retryHint}` : ""}
        </div>
      )}

      {/* AI Executive Summary */}
      <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4 min-h-[72px] flex items-center">
        {isLoading && !activePeriodData ? (
          <div className="w-full space-y-2 py-1">
            <div className="h-3 w-4/5 animate-pulse rounded bg-[var(--border-subtle)]" />
            <div className="h-3 w-full animate-pulse rounded bg-[var(--border-subtle)]" />
            <div className="h-3 w-2/3 animate-pulse rounded bg-[var(--border-subtle)]" />
          </div>
        ) : error && !activePeriodData ? (
          <p className="text-xs text-rose-600 dark:text-rose-400">
            {error}{retryable ? `. ${t.aiAdvisor.retryHint}` : ""}
          </p>
        ) : activePeriodData ? (
          <p className="text-sm leading-relaxed text-[var(--foreground)]">
            {activePeriodData.summary}
          </p>
        ) : (
          <div className="w-full space-y-2 py-1">
            <div className="h-3 w-4/5 animate-pulse rounded bg-[var(--border-subtle)]" />
            <div className="h-3 w-full animate-pulse rounded bg-[var(--border-subtle)]" />
          </div>
        )}
      </div>

      {/* Recommendations Cards */}
      <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {isLoading && !activePeriodData ? (
          <>
            <div className="h-20 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)]" />
            <div className="h-20 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)]" />
            <div className="h-20 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)]" />
          </>
        ) : activePeriodData && activePeriodData.recommendations?.length > 0 ? (
          activePeriodData.recommendations.map((rec, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)]/60 p-3 text-xs"
            >
              <div className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] mt-0.5">
                {renderIcon(rec.icon)}
              </div>
              <div className="min-w-0">
                <strong className="block font-semibold text-[var(--foreground)]">{rec.title}</strong>
                <span className="mt-0.5 block leading-snug text-[var(--muted-foreground)]">
                  {rec.description}
                </span>
              </div>
            </div>
          ))
        ) : null}
      </div>
    </div>
  );
}
