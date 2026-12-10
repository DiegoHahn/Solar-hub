"use client";

import { useState } from "react";
import { RiSunLine, RiBuilding2Line, RiShieldCheckLine } from "@remixicon/react";
import { Card } from "@/components/Card";
import { cx } from "@/lib/utils";
import type { SolarTelemetryRow, UtilityDataRow } from "@/lib/types";
import { getGeneratorUc, getTariffPerKwh } from "@/lib/utility";
import {
  useI18n,
  formatNumber,
  formatCurrency,
  formatCurrencyEstimate,
  formatPortalDate,
} from "@/i18n";

interface EnergyFlowSectionProps {
  telemetry: SolarTelemetryRow | null;
  utilityData: UtilityDataRow | null;
  monthSolarKwh?: number;
}

export function EnergyFlowSection({
  telemetry,
  utilityData,
  monthSolarKwh = 0,
}: EnergyFlowSectionProps) {
  const { t, locale } = useI18n();
  const [timeframe, setTimeframe] = useState<"today" | "month">("today");

  const uc = getGeneratorUc(utilityData);
  const gd = uc?.geracao_distribuida;
  const hist12 =
    uc?.grafico_historico_12_meses?.RetornoDadosHistoricoGeracaoConsumoKwhNormal || [];
  const lastMonthItem = hist12.length > 0 ? hist12[hist12.length - 1] : null;

  const tariffPerKwh = getTariffPerKwh(utilityData);
  const creditBalanceKwh = gd?.ValorProximoSaldoVencer ?? null;
  const creditBalanceLabel =
    creditBalanceKwh !== null ? formatNumber(creditBalanceKwh, locale) : "—";
  const creditReserveBrl =
    creditBalanceKwh !== null && tariffPerKwh !== null ? creditBalanceKwh * tariffPerKwh : null;

  const todayGenerationKwh = telemetry?.total_today_kwh ?? 0;
  const todaySavingsBrl = tariffPerKwh !== null ? todayGenerationKwh * tariffPerKwh : null;

  const monthInjectedKwh = lastMonthItem?.KwhGerado ?? 0;
  const monthCompensatedKwh = lastMonthItem?.kwhCreditado ?? 0;
  const monthNetBalanceKwh = monthInjectedKwh - monthCompensatedKwh;
  const monthGenerationKwh = monthSolarKwh > 0 ? monthSolarKwh : monthInjectedKwh;
  const monthSavingsBrl = tariffPerKwh !== null ? monthInjectedKwh * tariffPerKwh : null;
  const savingsBrl = timeframe === "today" ? todaySavingsBrl : monthSavingsBrl;
  const savingsLabel = savingsBrl !== null ? formatCurrency(savingsBrl, locale) : "—";

  const isToday = timeframe === "today";

  return (
    <Card className="p-5 sm:p-6">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            {t.combined.energyFlowTitle}
          </h2>
          <span className="rounded-full bg-[var(--surface-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--muted-foreground)]">
            {t.combined.panelsPlusUtility}
          </span>
        </div>

        {/* Toggle: Today / Month */}
        <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setTimeframe("today")}
            className={cx(
              "rounded-lg px-3 py-1 font-medium transition-colors",
              timeframe === "today"
                ? "bg-[var(--surface)] text-[var(--foreground)] font-semibold shadow-2xs"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
            )}
          >
            {t.combined.todayBtn}
          </button>
          <button
            type="button"
            onClick={() => setTimeframe("month")}
            className={cx(
              "rounded-lg px-3 py-1 font-medium transition-colors",
              timeframe === "month"
                ? "bg-[var(--surface)] text-[var(--foreground)] font-semibold shadow-2xs"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
            )}
          >
            {t.combined.currentMonthBtn}
          </button>
        </div>
      </div>

      {/* 3 Clean Flow Cards (duplicating bottom KPI row removed) */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* NODE 1: SOLAR PLANT */}
        <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)]/55 p-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <RiSunLine className="size-4" />
              </div>
              <div className="min-w-0">
                <span className="block text-xs text-[var(--muted-foreground)]">
                  {t.combined.realOrigin}
                </span>
                <h3 className="truncate text-sm font-semibold text-[var(--foreground)]">
                  {t.combined.solarPlantTitle.replace("{capacity}", "16")}
                </h3>
              </div>
            </div>

            <div className="mt-4">
              <div className="text-2xl font-bold tabular-nums text-[var(--accent)]">
                {formatNumber(isToday ? todayGenerationKwh : monthGenerationKwh, locale, {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })}{" "}
                <span className="text-sm font-medium text-[var(--muted-foreground)]">kWh</span>
              </div>
              <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                {isToday ? t.combined.physicalGenerationToday : t.combined.periodTotalGeneration}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-1.5 border-t border-[var(--border-subtle)] pt-3 text-xs">
            <div className="flex items-center justify-between text-[var(--muted-foreground)]">
              <span>{t.combined.currentPowerLabel}</span>
              <strong className="tabular-nums text-[var(--foreground)] whitespace-nowrap">
                {telemetry
                  ? `${formatNumber(telemetry.total_power_kw, locale, { minimumFractionDigits: 1 })} kW`
                  : "—"}
              </strong>
            </div>
            <div className="flex items-center justify-between text-[var(--muted-foreground)]">
              <span>{t.combined.generatedValueLabel}</span>
              <strong className="tabular-nums text-[var(--foreground)] whitespace-nowrap">
                {savingsLabel}
              </strong>
            </div>
          </div>
        </div>

        {/* NODE 2: GRID INJECTION */}
        <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)]/55 p-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)] border border-[var(--border-subtle)] text-[var(--foreground)]">
                <RiBuilding2Line className="size-4" />
              </div>
              <div className="min-w-0">
                <span className="block text-xs text-[var(--muted-foreground)]">
                  {t.combined.distribution}
                </span>
                <h3 className="truncate text-sm font-semibold text-[var(--foreground)]">
                  {utilityData?.distribuidora ?? "Cooperaliança"}
                </h3>
              </div>
            </div>

            <div className="mt-4">
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold tabular-nums text-[var(--foreground)]">
                  {isToday ? "—" : `+${formatNumber(monthInjectedKwh, locale)}`}
                </span>
                <span className="text-xs font-medium text-[var(--muted-foreground)]">
                  {isToday ? t.combined.monthlyClosing : t.combined.kwhInjected}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                {isToday ? t.combined.consolidatedInUtility : t.combined.utilityExcessMeasured}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-1.5 border-t border-[var(--border-subtle)] pt-3 text-xs">
            <div className="flex items-center justify-between text-[var(--muted-foreground)]">
              <span>{t.combined.compensatedLabel}</span>
              <strong className="tabular-nums text-[var(--foreground)] whitespace-nowrap">
                {formatNumber(monthCompensatedKwh, locale)} kWh
              </strong>
            </div>
            <div className="flex items-center justify-between text-[var(--muted-foreground)]">
              <span>{t.combined.netSurplusLabel}</span>
              <strong className="tabular-nums text-[var(--accent)] whitespace-nowrap">
                +{formatNumber(monthNetBalanceKwh, locale)} kWh
              </strong>
            </div>
          </div>
        </div>

        {/* NODE 3: DG ACCUMULATED BALANCE */}
        <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)]/55 p-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)] border border-[var(--border-subtle)] text-[var(--foreground)]">
                <RiShieldCheckLine className="size-4" />
              </div>
              <div className="min-w-0">
                <span className="block text-xs text-[var(--muted-foreground)]">
                  {t.combined.energyReserve}
                </span>
                <h3 className="truncate text-sm font-semibold text-[var(--foreground)]">
                  {t.combined.totalGdStock}
                </h3>
              </div>
            </div>

            <div className="mt-4">
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold tabular-nums text-[var(--foreground)]">
                  {creditBalanceLabel}
                </span>
                <span className="text-xs font-medium text-[var(--muted-foreground)]">
                  {t.combined.kwhBalance}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                {t.combined.activeCreditsAvailable}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-1.5 border-t border-[var(--border-subtle)] pt-3 text-xs">
            <div className="flex items-center justify-between text-[var(--muted-foreground)]">
              <span>{t.combined.reserveValue}</span>
              <strong className="tabular-nums text-[var(--foreground)] whitespace-nowrap">
                {creditReserveBrl !== null ? formatCurrencyEstimate(creditReserveBrl, locale) : "—"}
              </strong>
            </div>
            <div className="flex items-center justify-between text-[var(--muted-foreground)]">
              <span>{t.combined.nextExpiry}</span>
              <strong className="tabular-nums text-[var(--foreground)] whitespace-nowrap">
                {gd?.ProximoSaldoVencer
                  ? formatPortalDate(gd.ProximoSaldoVencer, locale)
                  : (creditBalanceKwh ?? 0) > 0
                    ? t.utility.nextCycle
                    : "—"}
              </strong>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
