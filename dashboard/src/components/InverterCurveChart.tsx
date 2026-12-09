"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { useIsClient } from "@/lib/useIsClient";
import { getActiveDatum, getInverterCurveYAxisConfig } from "@/lib/chartUtils";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import { Card } from "@/components/Card";
import { RiBarChartGroupedLine } from "@remixicon/react";
import type { SunCurvePoint } from "@/lib/types";
import { useI18n } from "@/i18n";

import type { Locale } from "@/i18n";

const SERIES = [
  { key: "solis_kw", label: "Solis 6kW", color: "var(--chart-solar)" },
  { key: "goodwe1_kw", label: "GoodWe #1 (5kW)", color: "var(--chart-sky)" },
  { key: "goodwe2_kw", label: "GoodWe #2 (5kW)", color: "var(--chart-stone)" },
] as const;

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ dataKey: string; value: number; color: string; payload: SunCurvePoint }>;
  label?: string;
  onActivePoint?: (point: SunCurvePoint) => void;
  locale?: Locale;
}

export function InverterCurveTooltip({ active, payload, label, onActivePoint, locale = "pt-BR" }: CustomTooltipProps) {
  useEffect(() => {
    if (active && payload && payload.length > 0 && onActivePoint) {
      const point = payload[0]?.payload;
      if (point && point.power_kw !== null && point.power_kw !== undefined) {
        onActivePoint(point);
      }
    }
  }, [active, payload, onActivePoint]);

  if (!active || !payload || !payload.length) return null;
  const firstPoint = payload[0]?.payload as SunCurvePoint | undefined;
  if (firstPoint?.power_kw === null || firstPoint?.power_kw === undefined) return null;

  const total = payload.reduce((sum, p) => sum + (p.value ?? 0), 0);

  return (
    <div className="hidden md:block rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3 shadow-lg text-xs">
      <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-1.5 font-semibold text-[var(--foreground)]">
        <span>{label}</span>
        <span className="tabular-nums">{total.toLocaleString(locale, { minimumFractionDigits: 1 })} kW</span>
      </div>
      <div className="mt-2 space-y-1">
        {payload.map((p) => {
          const series = SERIES.find((s) => s.key === p.dataKey);
          if (!series) return null;
          return (
            <div key={p.dataKey} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
                <span className="size-2 rounded-full" style={{ backgroundColor: series.color }} />
                {series.label}
              </span>
              <span className="tabular-nums font-medium text-[var(--foreground)]">
                {p.value?.toLocaleString(locale, { minimumFractionDigits: 1 }) ?? "0,0"} kW
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function InverterCurveChart({ data }: { data: SunCurvePoint[] }) {
  const { t, locale } = useI18n();
  const isMounted = useIsClient();
  const [inspectedPoint, setInspectedPoint] = useState<SunCurvePoint | null>(null);
  const [chartKey, setChartKey] = useState(0);
  const isResettingRef = useRef(false);

  const dataMax = useMemo(() => {
    return (data || []).reduce((acc, d) => {
      return Math.max(acc, d.goodwe1_kw ?? 0, d.goodwe2_kw ?? 0, d.solis_kw ?? 0);
    }, 0);
  }, [data]);

  const yAxisConfig = useMemo(() => {
    return getInverterCurveYAxisConfig(dataMax);
  }, [dataMax]);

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

  // Peak point of the day (fallback reference so panel is never empty)
  const fallbackPoint: SunCurvePoint = { power_kw: 0, time: "--:--", nominal_cap_kw: 16.0 };
  const peakPoint = data.reduce(
    (max, p) => ((p.power_kw ?? 0) > (max.power_kw ?? 0) ? p : max),
    data.find((p) => p.power_kw !== null) || fallbackPoint
  );

  const displayPoint = inspectedPoint || peakPoint;
  const displayKw = displayPoint.power_kw ?? 0;
  const isInspecting = inspectedPoint !== null;

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <RiBarChartGroupedLine className="size-4 text-[var(--accent)]" />
        <h2 className="text-base font-semibold text-[var(--foreground)]">
          {t.inverters.contributionByInverter}
        </h2>
      </div>
      <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
        {t.inverters.solarWindowSubtitle}
      </p>

      {/* MOBILE EXCLUSIVE INSPECTION PANEL */}
      <div className="block sm:hidden mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 text-xs">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-sm font-semibold text-[var(--foreground)]">
                {t.common.time} {displayPoint.time}:
              </span>
              <span className="text-xl font-bold text-[var(--accent)] tabular-nums">
                {displayKw.toLocaleString(locale, { minimumFractionDigits: 1 })}
                <span className="ml-1 text-xs font-medium text-[var(--muted-foreground)]">{t.inverters.totalKw}</span>
              </span>
              {!isInspecting && (
                <span className="rounded-md bg-[var(--accent-soft)] px-1.5 py-0.5 text-xs font-medium text-[var(--accent)]">
                  {t.inverters.peak}
                </span>
              )}
            </div>
            {isInspecting && (
              <button
                type="button"
                onClick={handleReset}
                onTouchEnd={handleReset}
                className="relative z-10 shrink-0 cursor-pointer rounded-md bg-[var(--surface)] px-2.5 py-1 text-xs font-semibold text-[var(--foreground)]"
              >
                {t.common.back}
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--border-subtle)] text-xs">
            {/* The series color goes on a dot; the label stays in a text color that passes contrast */}
            {(
              [
                ["Solis 6kW", "var(--chart-solar)", displayPoint.solis_kw],
                ["GoodWe 1", "var(--chart-sky)", displayPoint.goodwe1_kw],
                ["GoodWe 2", "var(--chart-stone)", displayPoint.goodwe2_kw],
              ] as const
            ).map(([label, color, kw]) => (
              <div key={label}>
                <span className="inline-flex items-center gap-1 font-medium text-[var(--muted-foreground)]">
                  <span className="size-2 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
                  {label}:
                </span>{" "}
                <strong className="text-sm font-bold tabular-nums text-[var(--foreground)]">
                  {kw?.toFixed(1) ?? "0"} kW
                </strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3 md:mt-4 h-64 w-full">
        {!isMounted ? (
          <div className="size-full animate-pulse rounded-xl bg-[var(--surface-subtle)]" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              key={chartKey}
              data={data}
              margin={{ top: 16, right: 8, left: 0, bottom: 0 }}
              onClick={(state) => {
                if (isResettingRef.current) return;
                const point = getActiveDatum(state, data);
                if (point && point.power_kw !== null && point.power_kw !== undefined) {
                  setInspectedPoint(point);
                }
              }}
            >
              <defs>
                {SERIES.map((s) => (
                  <linearGradient key={s.key} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={s.color} stopOpacity={0.2} />
                    <stop offset="100%" stopColor={s.color} stopOpacity={0.0} />
                  </linearGradient>
                ))}
              </defs>

              <XAxis
                dataKey="time"
                tickLine={false}
                axisLine={false}
                ticks={[
                  "05:00", "06:00", "07:00", "08:00", "09:00", "10:00",
                  "11:00", "12:00", "13:00", "14:00", "15:00", "16:00",
                  "17:00", "18:00", "19:00", "20:00"
                ]}
                tickFormatter={(val: string) => val ? val.slice(0, 5) : ""}
                tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={52}
                domain={yAxisConfig.domain}
                ticks={yAxisConfig.ticks}
                tickFormatter={(val) => `${val} kW`}
                tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
              />
              <Tooltip content={<InverterCurveTooltip locale={locale} onActivePoint={setInspectedPoint} />} />
              <Legend
                wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
                formatter={(value) => SERIES.find((s) => s.key === value)?.label ?? value}
              />

              {SERIES.map((s) => (
                <Area
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  stroke={s.color}
                  strokeWidth={2}
                  fill={`url(#grad-${s.key})`}
                  connectNulls={false}
                  animationDuration={900}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}
