"use client";

import type { DailyWeather } from "@/lib/weather";
import { dayEfficiencyPercent, formatWeatherDate } from "@/lib/weatherEfficiency";
import { useI18n, formatNumber } from "@/i18n";
import { renderWeatherIcon } from "./WeatherIcon";

interface DayInspectionBannerProps {
  point: DailyWeather;
  /** Shows the "today" button that brings the inspection back to the latest day. */
  showReset: boolean;
  onReset: () => void;
}

/** Weather and key metrics of the day being inspected on the chart. */
export function DayInspectionBanner({ point, showReset, onReset }: DayInspectionBannerProps) {
  const { t, locale } = useI18n();
  const { dayOfWeek, formattedDate } = formatWeatherDate(point.date, locale);
  const efficiency = dayEfficiencyPercent(point);

  const handleReset = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onReset();
  };

  return (
    <div className="mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)]/70 p-3">
      <div className="flex items-center justify-between gap-3">
        {/* Left: Weather of the day */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)]">
            {renderWeatherIcon(point.icon, "size-4")}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs sm:text-sm font-semibold text-[var(--foreground)]">
                {dayOfWeek}, {formattedDate}
              </span>
              <span className="rounded-md bg-[var(--surface)] border border-[var(--border-subtle)] px-1.5 py-0.5 text-xs font-medium text-[var(--muted-foreground)] truncate max-w-[130px] sm:max-w-none">
                {t.weather[point.conditionKey]}
              </span>
              {showReset && (
                <button
                  type="button"
                  onClick={handleReset}
                  onTouchEnd={handleReset}
                  className="relative z-10 shrink-0 cursor-pointer rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--accent)] transition-opacity hover:opacity-85"
                >
                  {t.combined.todayReset}
                </button>
              )}
            </div>
            <p className="mt-0.5 text-xs text-[var(--muted-foreground)] truncate">
              {point.tempMin}°C ~ {point.tempMax}°C
              {point.precipitationMm > 0 ? ` · ${point.precipitationMm} mm` : ""}
            </p>
          </div>
        </div>

        {/* Right: Key metrics */}
        <div className="flex items-center gap-3 sm:gap-5 shrink-0 text-right">
          <div>
            <div className="flex items-center justify-end gap-1">
              <span className="block text-xs text-[var(--muted-foreground)]">{t.combined.generationLabel}</span>
              <span className="rounded bg-[var(--surface)] border border-[var(--border-subtle)] px-1.5 py-0.2 text-[10px] font-medium text-[var(--muted-foreground)]">
                {point.isReal ? t.combined.realBadge : t.combined.estBadge}
              </span>
            </div>
            <strong className="text-sm sm:text-base font-bold text-[var(--chart-solar)] tabular-nums">
              {formatNumber(point.estimatedKwh, locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}{" "}
              <span className="text-xs font-normal text-[var(--muted-foreground)]">kWh</span>
            </strong>
          </div>
          <div>
            <span className="block text-xs text-[var(--muted-foreground)]">{t.combined.sunHspLabel}</span>
            <strong className="text-sm sm:text-base font-bold text-[var(--chart-sky)] tabular-nums">
              {formatNumber(point.solarRadiationHsp, locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}{" "}
              <span className="text-xs font-normal text-[var(--muted-foreground)]">h</span>
            </strong>
          </div>
          <div>
            <span className="block text-xs text-[var(--muted-foreground)]">{t.combined.efficiencyLabel}</span>
            <strong className="text-sm sm:text-base font-bold text-[var(--foreground)] tabular-nums">
              {efficiency !== null ? `${efficiency}%` : "—"}
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
}
