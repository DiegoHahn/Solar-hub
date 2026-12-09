"use client";

import { useEffect, useState, useMemo } from "react";
import { useIsClient } from "@/lib/useIsClient";
import { getActiveDatum } from "@/lib/chartUtils";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ReferenceLine,
  Cell,
} from "recharts";
import { Card } from "@/components/Card";
import type { BalancoEnergeticoMes } from "@/lib/types";
import { useI18n, formatNumber, type Locale } from "@/i18n";

interface EnergyBalanceChartProps {
  data: BalancoEnergeticoMes[];
  currentBalanceKwh?: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: BalancoEnergeticoMes }>;
  onActivePoint?: (point: BalancoEnergeticoMes) => void;
  locale?: Locale;
  surplusText?: string;
  deficitText?: string;
  injectedLabel?: string;
  gridLabel?: string;
  netLabel?: string;
  balanceLabel?: string;
}

export function EnergyBalanceTooltip({
  active,
  payload,
  onActivePoint,
  locale = "en",
  surplusText = "Surplus",
  deficitText = "Deficit",
  injectedLabel = "Injected to grid:",
  gridLabel = "Grid consumption:",
  netLabel = "Net Balance:",
  balanceLabel = "Accumulated GD Balance:",
}: CustomTooltipProps) {
  useEffect(() => {
    if (active && payload && payload.length > 0 && onActivePoint) {
      const point = payload[0]?.payload as BalancoEnergeticoMes | undefined;
      if (point) {
        onActivePoint(point);
      }
    }
  }, [active, payload, onActivePoint]);

  if (!active || !payload || !payload.length) return null;
  const point = payload[0]?.payload as BalancoEnergeticoMes;
  if (!point) return null;

  const isSuperavit = point.liquido_kwh >= 0;

  return (
    <div className="hidden md:block rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-3 shadow-lg text-xs">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-1.5">
        <span className="font-semibold text-[var(--foreground)]">{point.mes}</span>
        <span className="rounded-full bg-[var(--surface-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--muted-foreground)]">
          {isSuperavit ? surplusText : deficitText}
        </span>
      </div>

      <div className="mt-2 space-y-1">
        <div className="flex items-center justify-between gap-4 text-[var(--accent)]">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[var(--accent)]" />
            {injectedLabel}
          </span>
          <span className="font-semibold tabular-nums">+{formatNumber(point.injetado_kwh, locale)} kWh</span>
        </div>

        <div className="flex items-center justify-between gap-4 text-[var(--muted-foreground)]">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[var(--muted-foreground)]/60" />
            {gridLabel}
          </span>
          <span className="font-semibold tabular-nums">-{formatNumber(point.compensado_kwh, locale)} kWh</span>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-1 text-[var(--foreground)] font-medium">
          <span>{netLabel}</span>
          <span
            className="tabular-nums font-semibold"
            style={{ color: isSuperavit ? "var(--chart-solar)" : "var(--status-danger)" }}
          >
            {isSuperavit ? "+" : ""}
            {formatNumber(point.liquido_kwh, locale)} kWh
          </span>
        </div>

        <div className="flex items-center justify-between gap-4 text-[var(--muted-foreground)] pt-0.5">
          <span>{balanceLabel}</span>
          <span className="font-semibold tabular-nums text-[var(--foreground)]">
            {formatNumber(point.saldo_kwh, locale)} kWh
          </span>
        </div>
      </div>
    </div>
  );
}

export function EnergyBalanceChart({ data: rawData }: EnergyBalanceChartProps) {
  const { t, locale } = useI18n();
  const isMounted = useIsClient();
  const [viewMode, setViewMode] = useState<"comparison" | "net">("comparison");
  const [inspectedMonth, setInspectedMonth] = useState<BalancoEnergeticoMes | null>(null);

  // Remove trailing unbilled/empty months with all zeroes
  const data = useMemo(() => {
    if (!rawData || rawData.length === 0) return [];
    const copy = [...rawData];
    while (
      copy.length > 1 &&
      copy[copy.length - 1].injetado_kwh === 0 &&
      copy[copy.length - 1].compensado_kwh === 0 &&
      copy[copy.length - 1].saldo_kwh === 0
    ) {
      copy.pop();
    }
    return copy;
  }, [rawData]);

  if (!data || data.length === 0) return null;

  // 12-month totals (without repeating current balance, which is already the Hero above)
  const totalInjetado = data.reduce((acc, d) => acc + d.injetado_kwh, 0);
  const totalCompensado = data.reduce((acc, d) => acc + d.compensado_kwh, 0);
  const yearNetBalanceKwh = totalInjetado - totalCompensado;

  return (
    <Card className="p-5 sm:p-6 space-y-4">
      {/* Header with Title and Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            {t.utility.energyBalanceTitle}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
            {t.utility.last12BilledMonths}
          </p>
        </div>

        {/* View mode toggle tabs */}
        <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-1 self-start sm:self-auto text-xs">
          <button
            type="button"
            onClick={() => setViewMode("comparison")}
            className={`px-3 py-1 rounded-lg font-medium transition-colors ${
              viewMode === "comparison"
                ? "bg-[var(--surface)] text-[var(--foreground)] shadow-2xs"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            }`}
          >
            {t.utility.injectionVsGrid}
          </button>
          <button
            type="button"
            onClick={() => setViewMode("net")}
            className={`px-3 py-1 rounded-lg font-medium transition-colors ${
              viewMode === "net"
                ? "bg-[var(--surface)] text-[var(--foreground)] shadow-2xs"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            }`}
          >
            {t.utility.netTab}
          </button>
        </div>
      </div>

      {/* MOBILE INSPECTION PANEL */}
      <div className="block sm:hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 text-xs">
        {inspectedMonth ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-baseline gap-1.5">
                <span className="font-semibold text-sm text-[var(--foreground)]">
                  {inspectedMonth.mes}:
                </span>
                <span className="text-base font-bold tabular-nums text-[var(--accent)]">
                  {inspectedMonth.liquido_kwh >= 0 ? "+" : ""}
                  {formatNumber(inspectedMonth.liquido_kwh, locale)} kWh
                </span>
              </div>
              <button
                type="button"
                onClick={() => setInspectedMonth(null)}
                className="shrink-0 rounded-lg bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--foreground)]"
              >
                {t.common.back}
              </button>
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-1.5 text-xs text-[var(--muted-foreground)]">
              <span>
                Injetado:{" "}
                <strong className="tabular-nums text-[var(--foreground)]">
                  +{formatNumber(inspectedMonth.injetado_kwh, locale)}
                </strong>
              </span>
              <span>
                Rede:{" "}
                <strong className="tabular-nums text-[var(--foreground)]">
                  -{formatNumber(inspectedMonth.compensado_kwh, locale)}
                </strong>
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--muted-foreground)]">
              {t.utility.lastMonth.replace("{month}", data[data.length - 1]?.mes || "")}
            </span>
            <span className="font-semibold text-[var(--accent)] tabular-nums">
              {t.utility.netKwh.replace("{kwh}", formatNumber(data[data.length - 1]?.liquido_kwh ?? 0, locale))}
            </span>
          </div>
        )}
      </div>

      {/* 12-Month Summary (3 concise columns, zero repetition with Hero) */}
      <div className="hidden sm:grid grid-cols-3 gap-4 border-y border-[var(--border-subtle)] py-3 text-xs">
        <div>
          <span className="text-[var(--muted-foreground)]">{t.utility.totalInjected12m}</span>
          <p className="mt-1 text-sm font-bold tabular-nums text-[var(--accent)]">
            +{formatNumber(totalInjetado, locale)}{" "}
            <span className="font-normal text-xs text-[var(--muted-foreground)]">kWh</span>
          </p>
        </div>

        <div>
          <span className="text-[var(--muted-foreground)]">{t.utility.gridConsumption12m}</span>
          <p className="mt-1 text-sm font-bold tabular-nums text-[var(--foreground)]">
            -{formatNumber(totalCompensado, locale)}{" "}
            <span className="font-normal text-xs text-[var(--muted-foreground)]">kWh</span>
          </p>
        </div>

        <div>
          <span className="text-[var(--muted-foreground)]">{t.utility.netSurplus}</span>
          <p className="mt-1 text-sm font-bold tabular-nums text-[var(--foreground)]">
            {yearNetBalanceKwh >= 0 ? "+" : ""}
            {formatNumber(yearNetBalanceKwh, locale)}{" "}
            <span className="font-normal text-xs text-[var(--muted-foreground)]">kWh</span>
          </p>
        </div>
      </div>

      {/* Single-Axis Clean Bar Chart (easier to read than dual-axis overlay) */}
      <div className="h-60 w-full">
        {!isMounted ? (
          <div className="size-full animate-pulse rounded-xl bg-[var(--surface-subtle)]" />
        ) : viewMode === "comparison" ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
              onMouseMove={(state) => {
                const month = getActiveDatum(state, data);
                if (month) setInspectedMonth(month);
              }}
              onClick={(state) => {
                const month = getActiveDatum(state, data);
                if (month) setInspectedMonth(month);
              }}
            >
              <XAxis
                dataKey="mes"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={48}
                tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                tickFormatter={(v) => `${v}`}
              />
              <Tooltip
                content={
                  <EnergyBalanceTooltip
                    locale={locale}
                    surplusText={t.utility.surplus}
                    deficitText={t.utility.deficit}
                    injectedLabel={t.utility.injectedToGrid}
                    gridLabel={t.utility.gridConsumption}
                    netLabel={t.utility.netBalance}
                    balanceLabel={t.utility.accumulatedGdBalance}
                    onActivePoint={setInspectedMonth}
                  />
                }
                cursor={{ fill: "var(--surface-subtle)", opacity: 0.6 }}
              />
              <Legend
                verticalAlign="bottom"
                height={28}
                iconType="circle"
                wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
              />
              <Bar
                dataKey="injetado_kwh"
                name={t.utility.solarInjectionLegend}
                fill="var(--accent)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="compensado_kwh"
                name={t.utility.gridConsumptionLegend}
                fill="var(--muted-foreground)"
                fillOpacity={0.45}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
              onMouseMove={(state) => {
                const month = getActiveDatum(state, data);
                if (month) setInspectedMonth(month);
              }}
              onClick={(state) => {
                const month = getActiveDatum(state, data);
                if (month) setInspectedMonth(month);
              }}
            >
              <XAxis
                dataKey="mes"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={48}
                tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                tickFormatter={(v) => `${v}`}
              />
              <ReferenceLine y={0} stroke="var(--border-subtle)" strokeWidth={1} />
              <Tooltip
                content={
                  <EnergyBalanceTooltip
                    locale={locale}
                    surplusText={t.utility.surplus}
                    deficitText={t.utility.deficit}
                    injectedLabel={t.utility.injectedToGrid}
                    gridLabel={t.utility.gridConsumption}
                    netLabel={t.utility.netBalance}
                    balanceLabel={t.utility.accumulatedGdBalance}
                    onActivePoint={setInspectedMonth}
                  />
                }
                cursor={{ fill: "var(--surface-subtle)", opacity: 0.6 }}
              />
              <Bar dataKey="liquido_kwh" name={t.utility.netBalanceKwhLegend} radius={[4, 4, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.liquido_kwh >= 0 ? "var(--chart-solar)" : "var(--status-danger)"}
                    fillOpacity={entry.liquido_kwh >= 0 ? 1 : 0.85}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <p className="hidden sm:block border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--muted-foreground)]">
        {t.utility.balanceFooterNote}
      </p>
    </Card>
  );
}
