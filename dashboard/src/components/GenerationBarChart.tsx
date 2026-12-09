"use client";

import { useEffect, useState, useRef } from "react";
import { useIsClient } from "@/lib/useIsClient";
import { getActiveDatum } from "@/lib/chartUtils";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { Card } from "@/components/Card";
import { RiSunLine } from "@remixicon/react";
import type { GenerationPoint } from "@/lib/types";
import { useI18n, formatNumber, type Locale } from "@/i18n";

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: GenerationPoint }>;
  unitLabel: string;
  onActivePoint?: (point: GenerationPoint) => void;
  locale?: Locale;
}

export function GenerationTooltip({ active, payload, unitLabel, onActivePoint, locale = "pt-BR" }: CustomTooltipProps) {
  useEffect(() => {
    if (active && payload && payload.length > 0 && onActivePoint) {
      const point = payload[0]?.payload;
      if (point) {
        onActivePoint(point);
      }
    }
  }, [active, payload, onActivePoint]);

  if (!active || !payload || !payload.length) return null;
  const point = payload[0].payload;
  return (
    <div className="hidden md:block rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3 shadow-lg text-xs">
      <p className="font-semibold text-[var(--foreground)]">{point.label}</p>
      <p className="mt-1 tabular-nums text-[var(--muted-foreground)]">
        {formatNumber(point.kwh, locale, { maximumFractionDigits: 1 })} {unitLabel}
      </p>
    </div>
  );
}

interface GenerationBarChartProps {
  data: GenerationPoint[];
  title: string;
  subtitle: string;
  unitLabel: string;
  color?: string;
}

export function GenerationBarChart({
  data,
  title,
  subtitle,
  unitLabel,
  color = "var(--chart-solar)",
}: GenerationBarChartProps) {
  const { t, locale } = useI18n();
  const isMounted = useIsClient();
  const [inspectedPoint, setInspectedPoint] = useState<GenerationPoint | null>(null);
  const [chartKey, setChartKey] = useState(0);
  const isResettingRef = useRef(false);

  const handleReset = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    e.preventDefault();
    isResettingRef.current = true;
    setInspectedPoint(null);
    setChartKey((k) => k + 1);
    setTimeout(() => {
      isResettingRef.current = false;
    }, 300);
  };

  if (!data || data.length === 0) return null;

  const isDense = data.length > 15;
  const totalPeriodo = data.reduce((acc, d) => acc + d.kwh, 0);

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <RiSunLine className="size-4 text-[var(--accent)]" />
            <h2 className="text-base font-semibold text-[var(--foreground)]">{title}</h2>
          </div>
          <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">{subtitle}</p>
        </div>

        {/* Desktop Total Summary */}
        <div className="hidden sm:block text-right">
          <span className="text-xs text-[var(--muted-foreground)]">{t.combined.accumulatedTotal}</span>
          <p className="text-sm font-bold text-[var(--accent)] tabular-nums">
            {formatNumber(totalPeriodo, locale, { maximumFractionDigits: 0 })} {unitLabel}
          </p>
        </div>
      </div>

      {/* MOBILE EXCLUSIVE INSPECTION PANEL */}
      <div className="block sm:hidden mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 text-xs">
        {inspectedPoint ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-sm font-semibold text-[var(--foreground)]">
                {title.toLowerCase().includes("mensal") || title.toLowerCase().includes("monthly")
                  ? t.combined.dayPrefix.replace("{label}", inspectedPoint.label)
                  : inspectedPoint.label.length === 4
                    ? t.combined.yearPrefix.replace("{label}", inspectedPoint.label)
                    : t.combined.monthPrefix.replace("{label}", inspectedPoint.label)}
              </span>
              <span className="text-xl font-bold text-[var(--accent)] tabular-nums">
                {formatNumber(inspectedPoint.kwh, locale, { maximumFractionDigits: 1 })}
                <span className="ml-1 text-xs font-medium text-[var(--muted-foreground)]">{unitLabel}</span>
              </span>
            </div>
            <button
              type="button"
              onClick={handleReset}
              onTouchEnd={handleReset}
              className="relative z-10 shrink-0 cursor-pointer rounded-md bg-[var(--surface)] px-2.5 py-1 text-xs font-semibold text-[var(--foreground)]"
            >
              {t.common.back}
            </button>
          </div>
        ) : (
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-sm font-medium text-[var(--muted-foreground)]">{t.combined.accumulatedTotal}</span>
            <span className="text-lg font-bold text-[var(--accent)] tabular-nums">
              {formatNumber(totalPeriodo, locale, { maximumFractionDigits: 0 })}
              <span className="ml-1 text-xs font-medium text-[var(--muted-foreground)]">{unitLabel}</span>
            </span>
          </div>
        )}
      </div>

      <div className="mt-3 md:mt-4 h-56 w-full">
        {!isMounted ? (
          <div className="size-full animate-pulse rounded-xl bg-[var(--surface-subtle)]" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              key={chartKey}
              data={data}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              onClick={(state) => {
                if (isResettingRef.current) return;
                const point = getActiveDatum(state, data);
                if (point) setInspectedPoint(point);
              }}
            >
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                interval={isDense ? 2 : 0}
                minTickGap={12}
                tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={44}
                tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
              />
              <Tooltip
                content={<GenerationTooltip unitLabel={unitLabel} locale={locale} onActivePoint={setInspectedPoint} />}
                cursor={{ fill: "var(--surface-subtle)", opacity: 0.6 }}
              />
              <Bar dataKey="kwh" fill={color} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}
