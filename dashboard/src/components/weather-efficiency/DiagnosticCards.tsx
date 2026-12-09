"use client";

import { RiSunLine, RiContrastDropLine, RiSpeedUpLine } from "@remixicon/react";
import { performanceQuality, type PerformanceQuality, type WeatherRange } from "@/lib/weatherEfficiency";
import { useI18n, formatNumber } from "@/i18n";

interface DiagnosticCardsProps {
  range: WeatherRange;
  prStats: { prPercent: number } | null;
  cloudLossStats: { lostKwh: number } | null;
  avgHsp: string;
}

/** Performance ratio, energy lost to clouds and average Peak Sun Hours of the period. */
export function DiagnosticCards({ range, prStats, cloudLossStats, avgHsp }: DiagnosticCardsProps) {
  const { t, locale } = useI18n();
  const quality = prStats ? performanceQuality(prStats.prPercent) : null;
  const qualityLabel: Record<PerformanceQuality, string> = {
    excellent: t.combined.excellentQuality,
    good: t.combined.goodQuality,
    regular: t.combined.regularQuality,
  };

  return (
    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)]/60 p-3.5">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
          <RiSpeedUpLine className="size-4" />
        </div>
        <div>
          <span className="text-xs text-[var(--muted-foreground)]">{t.combined.performanceRatioTitle}</span>
          {prStats && quality ? (
            <div className="text-sm font-bold text-[var(--foreground)] tabular-nums">
              {formatNumber(prStats.prPercent, locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%{" "}
              <span className="text-xs font-medium text-[var(--accent)]">{qualityLabel[quality]}</span>
            </div>
          ) : (
            <div className="text-sm font-bold text-[var(--foreground)]">
              — <span className="text-xs font-normal text-[var(--muted-foreground)]">({t.combined.noMeasuredDays})</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)]/60 p-3.5">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--surface)] border border-[var(--border-subtle)] text-[var(--foreground)]">
          <RiContrastDropLine className="size-4" />
        </div>
        <div>
          <span className="text-xs text-[var(--muted-foreground)]">
            {t.combined.cloudLossTitle.replace("{period}", range)}
          </span>
          <div className="text-sm font-bold text-[var(--foreground)] tabular-nums">
            {cloudLossStats ? (
              <>
                ~{formatNumber(cloudLossStats.lostKwh, locale, { maximumFractionDigits: 0 })} kWh{" "}
                <span className="text-xs font-normal text-[var(--muted-foreground)]">
                  {range === "90d" ? t.combined.inQuarter : range === "30d" ? t.combined.inMonth : t.combined.inWeek}
                </span>
              </>
            ) : (
              "—"
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)]/60 p-3.5">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
          <RiSunLine className="size-4" />
        </div>
        <div>
          <span className="text-xs text-[var(--muted-foreground)]">
            {t.combined.avgHspPeriod.replace("{period}", range)}
          </span>
          <div className="text-sm font-bold text-[var(--foreground)] tabular-nums">
            {formatNumber(Number(avgHsp), locale, { minimumFractionDigits: 2 })} {t.common.hoursPerDay}{" "}
            <span className="text-xs font-normal text-[var(--muted-foreground)]">{t.combined.fullSunLabel}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
