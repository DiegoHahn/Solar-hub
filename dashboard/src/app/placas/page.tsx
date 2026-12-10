import { Card } from "@/components/Card";
import { InverterCardsSection } from "@/components/InverterCardsSection";
import { GenerationPeriodSection } from "@/components/GenerationPeriodSection";
import { conversionEfficiencyPct, readNumericSensor } from "@/lib/inverter";
import { getDataSource } from "@/lib/dataSource";
import { getServerI18n } from "@/i18n/server";
import { formatNumber } from "@/i18n/formatters";
import { cx } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PlacasPage() {
  const [{ t, locale }, ds] = await Promise.all([getServerI18n(), getDataSource()]);
  const [telemetry, sunCurve, monthlyGeneration, multiYearHistory] = await Promise.all([
    ds.getLatestTelemetry(),
    ds.getTodaySunCurve(),
    ds.getMonthlyGeneration(),
    ds.getMultiYearHistory(locale),
  ]);

  const inverters = telemetry?.inverters_data ?? [];
  const onlineCount = inverters.filter((i) => i.status === "online").length;
  const totalCount = telemetry?.inverters_count ?? inverters.length;

  const totalDcW = inverters.reduce((acc, inv) => {
    const pv1 = inv.pv1?.w ?? 0;
    const pv2 = inv.pv2?.w ?? 0;
    return acc + pv1 + pv2;
  }, 0);

  const totalAcW = telemetry?.total_power_w ?? 0;
  const overallEfficiency = conversionEfficiencyPct(totalAcW, totalDcW);

  const validVoltages = inverters
    .map((i) => i.vgrid)
    .filter((v): v is number => typeof v === "number" && v > 0);
  const avgVgrid =
    validVoltages.length > 0
      ? Math.round(validVoltages.reduce((a, b) => a + b, 0) / validVoltages.length)
      : null;

  const validPF = inverters
    .map((i) => readNumericSensor(i, "power_factor"))
    .filter((pf): pf is number => pf !== null && pf > 0);
  const avgPF =
    validPF.length > 0 ? (validPF.reduce((a, b) => a + b, 0) / validPF.length).toFixed(3) : null;

  return (
    <main className="mx-auto w-full max-w-3xl space-y-5 px-4 py-6 md:py-10">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
            {t.nav.inverters}
          </h1>
          {telemetry && (
            <p className="mt-0.5 text-sm text-[var(--muted-foreground)]">
              {`${onlineCount} / ${totalCount} ${t.inverters.operatingSummary}`}
            </p>
          )}
        </div>

        {telemetry && (
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--foreground)] shadow-2xs">
            <span
              className={cx(
                "size-2 rounded-full",
                onlineCount > 0 ? "bg-[var(--accent)]" : "bg-[var(--muted-foreground)]/50",
              )}
              aria-hidden="true"
            />
            {`${onlineCount} ${t.inverters.onlineOfTotal.replace("{total}", String(totalCount))}`}
          </span>
        )}
      </header>

      {!telemetry ? (
        <Card>
          <p className="text-sm text-[var(--muted-foreground)]">{t.overview.noTelemetryYet}</p>
        </Card>
      ) : (
        <>
          {/* Generation Chart by Period */}
          <GenerationPeriodSection
            dayCurve={sunCurve}
            monthData={monthlyGeneration}
            yearData={multiYearHistory.last12Months}
            multiYearHistory={multiYearHistory}
          />

          {/* 3 Inverter Cards with PV Strings & Modbus Diagnostics */}
          <InverterCardsSection inverters={inverters} />

          {/* Engineering & Plant Operating Parameters Grid */}
          <section className="space-y-3 pt-1">
            <div>
              <h2 className="text-base font-semibold text-[var(--foreground)]">
                {t.inverters.engineeringTitle}
              </h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                {t.inverters.engineeringSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Card className="p-4">
                <span className="text-xs font-medium text-[var(--muted-foreground)]">
                  {t.inverters.totalDcPower}
                </span>
                <p className="mt-1.5 text-xl font-bold tabular-nums text-[var(--foreground)]">
                  {formatNumber(totalDcW / 1000, locale, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  <span className="text-xs font-normal text-[var(--muted-foreground)]">
                    {t.inverters.dcUnit}
                  </span>
                </p>
                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                  {t.inverters.activeStrings}
                </p>
              </Card>

              <Card className="p-4">
                <span className="text-xs font-medium text-[var(--muted-foreground)]">
                  {t.inverters.dcToAcYield}
                </span>
                <p className="mt-1.5 text-xl font-bold tabular-nums text-[var(--accent)]">
                  {overallEfficiency !== null ? `${overallEfficiency}%` : "—"}
                </p>
                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                  {t.inverters.conversionEfficiency}
                </p>
              </Card>

              <Card className="p-4">
                <span className="text-xs font-medium text-[var(--muted-foreground)]">
                  {t.inverters.avgGridVoltage}
                </span>
                <p className="mt-1.5 text-xl font-bold tabular-nums text-[var(--foreground)]">
                  {avgVgrid ? `${avgVgrid} V` : "—"}
                </p>
                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                  {t.inverters.utilityGrid}
                </p>
              </Card>

              <Card className="p-4">
                <span className="text-xs font-medium text-[var(--muted-foreground)]">
                  {t.inverters.powerFactor}
                </span>
                <p className="mt-1.5 text-xl font-bold tabular-nums text-[var(--foreground)]">
                  {avgPF ?? "—"}
                </p>
                {avgPF !== null && (
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    {t.inverters.optimalQuality}
                  </p>
                )}
              </Card>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
