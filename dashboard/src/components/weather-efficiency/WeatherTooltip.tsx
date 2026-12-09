"use client";

import { useEffect } from "react";
import type { DailyWeather } from "@/lib/weather";
import { formatWeatherDate } from "@/lib/weatherEfficiency";
import { useI18n, formatNumber, type Locale } from "@/i18n";

interface CustomWeatherTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: DailyWeather }>;
  onActivePoint?: (point: DailyWeather) => void;
  renderIcon: (icon: DailyWeather["icon"], className?: string) => React.ReactNode;
  locale?: Locale;
}

export function WeatherTooltip({ active, payload, onActivePoint, renderIcon, locale = "pt-BR" }: CustomWeatherTooltipProps) {
  const { t } = useI18n();

  useEffect(() => {
    if (active && payload && payload.length > 0 && onActivePoint) {
      const p = payload[0]?.payload;
      if (p) {
        onActivePoint(p);
      }
    }
  }, [active, payload, onActivePoint]);

  if (!active || !payload || !payload.length) return null;
  const p = payload[0].payload;
  const { dayOfWeek, formattedDate } = formatWeatherDate(p.date, locale);
  const conditionLabel = t.weather[p.conditionKey];

  return (
    <div className="hidden md:block rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3 text-xs text-[var(--foreground)] shadow-lg">
      <div className="flex items-center gap-1.5 font-semibold text-[var(--foreground)] border-b border-[var(--border-subtle)] pb-1.5">
        {renderIcon(p.icon)}
        <span>{dayOfWeek}, {formattedDate} — {conditionLabel}</span>
      </div>
      <div className="mt-2 space-y-1">
        <div className="flex justify-between gap-4 text-[var(--chart-solar)]">
          <span>{p.isReal ? t.combined.tooltipRealGeneration : t.combined.tooltipEstimatedGeneration}</span>
          <strong className="tabular-nums">{formatNumber(p.estimatedKwh, locale, { minimumFractionDigits: 1 })} kWh</strong>
        </div>
        <div className="flex justify-between gap-4 text-[var(--chart-sky)]">
          <span>{t.combined.tooltipSolarIrradiation}</span>
          <strong className="tabular-nums">{formatNumber(p.solarRadiationHsp, locale, { minimumFractionDigits: 1 })} h (kWh/m²)</strong>
        </div>
        <div className="flex justify-between gap-4 text-[var(--muted-foreground)]">
          <span>{t.combined.tooltipSunshineHours}</span>
          <strong className="tabular-nums text-[var(--foreground)]">{formatNumber(p.sunshineHours, locale, { minimumFractionDigits: 1 })} h</strong>
        </div>
        <div className="flex justify-between gap-4 text-[var(--muted-foreground)]">
          <span>{t.combined.tooltipPrecipitation}</span>
          <strong className="tabular-nums text-[var(--foreground)]">{formatNumber(p.precipitationMm, locale)} mm</strong>
        </div>
      </div>
    </div>
  );
}
