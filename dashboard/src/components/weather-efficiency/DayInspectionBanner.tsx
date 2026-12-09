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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Left / Top: Weather of the day (full width on mobile so condition and temp never crush) */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)]">
            {renderWeatherIcon(point.icon, "size-4")}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-sm font-semibold text-[var(--foreground)]">
                {dayOfWeek}, {formattedDate}
              </span>
              <span className="rounded-md bg-[var(--surface)] border border-[var(--border-subtle)] px-1.5 py-0.5 text-xs font-medium text-[var(--muted-foreground)]">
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
            <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
              {point.tempMin}°C ~ {point.tempMax}°C
              {point.precipitationMm > 0 ? ` · ${point.precipitationMm} mm` : ""}
            </p>
          </div>
        </div>

        {/* Right / Bottom: Key metrics (3 clean columns on mobile, inline on desktop) */}
        <div className="grid grid-cols-3 gap-2 border-t border-[var(--border-subtle)] pt-2.5 sm:flex sm:items-center sm:gap-5 sm:border-t-0 sm:pt-0 sm:shrink-0 sm:text-right">
          <div>
            <span className="block text-xs text-[var(--muted-foreground)]">{t.combined.generationLabel}</span>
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
          <div className="text-right">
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
