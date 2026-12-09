import Link from "next/link";
import { RiAlertLine, RiArrowRightLine } from "@remixicon/react";
import { Card } from "@/components/Card";
import { SunCurveChart } from "@/components/SunCurveChart";
import { getDataSource } from "@/lib/dataSource";
import { brasiliaClock, minutesSince } from "@/lib/dates";
import { getGeneratorUc, getTariffPerKwh, translateTariffFlag } from "@/lib/utility";
import { cx } from "@/lib/utils";
import { getServerI18n } from "@/i18n/server";
import {
  formatCurrency,
  formatCurrencyEstimate,
  formatNumber,
  formatPortalDate,
  formatRelativeTime,
  interpolate,
} from "@/i18n/formatters";

export const dynamic = "force-dynamic";

const STALE_THRESHOLD_MIN = 60;

export default async function Home() {
  const [{ t, locale }, ds] = await Promise.all([getServerI18n(), getDataSource()]);
  const [telemetry, utilityData, sunCurve] = await Promise.all([
    ds.getLatestTelemetry(),
    ds.getLatestUtilityData(),
    ds.getTodaySunCurve(),
  ]);

  const uc = getGeneratorUc(utilityData);
  const creditBalanceKwh = uc?.geracao_distribuida?.ValorProximoSaldoVencer ?? null;
  const lastBill = uc?.resumo_ultima_fatura;

  const tariffPerKwh = getTariffPerKwh(utilityData);
  const bandeira = utilityData?.tarifa_referencia?.bandeira_vigente;
  const creditBalanceBrl =
    creditBalanceKwh !== null && tariffPerKwh !== null ? creditBalanceKwh * tariffPerKwh : null;

  const capacityKw = telemetry?.total_nominal_capacity_kw ?? 16.0;
  const currentPowerKw = telemetry?.total_power_kw ?? 0.0;
  const capacityPct = capacityKw > 0 ? Math.round((currentPowerKw / capacityKw) * 100) : 0;
  const isPeakOverload = capacityPct > 100;
  const isGenerating = currentPowerKw > 0.05;

  const { isDaytime } = brasiliaClock();

  const geradoHojeKwh = telemetry?.total_today_kwh ?? 0.0;
  const todaySavingsBrl =
    tariffPerKwh !== null ? formatCurrency(geradoHojeKwh * tariffPerKwh, locale) : null;

  const telemetryAgeMin = telemetry ? minutesSince(telemetry.recorded_at) : null;
  // Demo telemetry is generated for the demo clock (which DEMO_NOW can pin), so it is never stale.
  const isStale =
    !ds.isDemo && telemetryAgeMin !== null && telemetryAgeMin > STALE_THRESHOLD_MIN;

  const updatedTime = telemetry
    ? new Date(telemetry.recorded_at).toLocaleTimeString(locale === "pt-BR" ? "pt-BR" : "en-US", {
        timeZone: "America/Sao_Paulo",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const statusLabel = isPeakOverload
    ? t.overview.generatingPeak
    : isGenerating
      ? t.overview.generatingNormally
      : isDaytime
        ? t.overview.notGeneratingNow
        : t.overview.nightStandby;

  const isStatusActive = isPeakOverload || isGenerating;

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-6 md:py-10">
      {/* Clean Header: Title, utility/update time, and neutral status pill */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
            {t.overview.homeTitle}
          </h1>
          <p className="mt-0.5 text-sm text-[var(--muted-foreground)]">
            {utilityData?.distribuidora ?? "Cooperaliança"}
            {updatedTime ? ` · ${interpolate(t.overview.updatedAt, { time: updatedTime })}` : ""}
          </p>
        </div>

        {/* Status Pill — Option 1: Neutral surface + solar amber dot */}
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--foreground)] shadow-2xs">
          <span
            className={cx(
              "size-2 rounded-full",
              isStatusActive ? "bg-[var(--accent)]" : "bg-[var(--muted-foreground)]/50",
            )}
            aria-hidden="true"
          />
          {statusLabel}
        </span>
      </header>

      {/* Stale Telemetry Alert */}
      {isStale && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-4 py-3 text-sm text-[var(--foreground)]">
          <RiAlertLine className="size-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <span>
            {t.overview.staleTelemetryAlert} {formatRelativeTime(telemetry!.recorded_at, locale)}.
          </span>
        </div>
      )}

      {!telemetry ? (
        <Card>
          <p className="text-sm text-[var(--muted-foreground)]">{t.overview.noTelemetryYet}</p>
        </Card>
      ) : (
        <>
          {/* HERO CARD: kWh Generated Today + Live Power Pill + Quiet Solar Curve */}
          <Card className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-[var(--muted-foreground)]">
                  {t.overview.energyGeneratedToday}
                </p>
                <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
                  <span className="text-4xl sm:text-5xl font-bold tracking-tight tabular-nums text-[var(--foreground)]">
                    {formatNumber(geradoHojeKwh, locale, {
                      minimumFractionDigits: 1,
                      maximumFractionDigits: 1,
                    })}
                  </span>
                  <span className="text-xl font-medium text-[var(--muted-foreground)]">
                    {t.common.kwh}
                  </span>
                </div>
                {todaySavingsBrl && (
                  <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
                    {interpolate(t.overview.savingsOf, { val: todaySavingsBrl })}
                  </p>
                )}
              </div>

              <span className="inline-flex items-center rounded-full bg-[var(--accent-soft)] px-3.5 py-1.5 text-sm font-semibold tabular-nums text-[var(--accent)]">
                {isStatusActive
                  ? interpolate(t.overview.nowPower, {
                      kw: formatNumber(currentPowerKw, locale, {
                        minimumFractionDigits: 1,
                        maximumFractionDigits: 1,
                      }),
                    })
                  : statusLabel}
              </span>
            </div>

            <SunCurveChart data={sunCurve} nominalCapKw={capacityKw} minimal />
          </Card>

          {/* 2 CLEAR SECONDARY CARDS: Stored Credits (kWh) + Latest Utility Bill */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Link href="/cooperativa" className="group block">
              <Card className="h-full p-5 transition-colors group-hover:border-[var(--accent)]/40">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[var(--muted-foreground)]">
                    {t.overview.creditsStored}
                  </span>
                  <RiArrowRightLine
                    className="size-4 text-[var(--muted-foreground)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--foreground)]"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="text-3xl font-bold tracking-tight tabular-nums text-[var(--foreground)]">
                    {creditBalanceKwh !== null ? formatNumber(creditBalanceKwh, locale) : "—"}
                  </span>
                  <span className="text-base font-medium text-[var(--muted-foreground)]">
                    {t.common.kwh}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
                  {creditBalanceBrl !== null
                    ? interpolate(t.overview.inReserveSimple, {
                        val: formatCurrencyEstimate(creditBalanceBrl, locale),
                      })
                    : "—"}
                  {bandeira ? ` · ${translateTariffFlag(bandeira, t)}` : ""}
                </p>
              </Card>
            </Link>

            <Link href="/cooperativa" className="group block">
              <Card className="h-full p-5 transition-colors group-hover:border-[var(--accent)]/40">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[var(--muted-foreground)]">
                    {t.overview.lastBill}
                  </span>
                  <RiArrowRightLine
                    className="size-4 text-[var(--muted-foreground)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--foreground)]"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-2">
                  <span className="text-3xl font-bold tracking-tight tabular-nums text-[var(--foreground)]">
                    {lastBill?.ValorFatura !== undefined
                      ? formatCurrency(Number(lastBill.ValorFatura), locale)
                      : "—"}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
                  {lastBill?.DataLProxima
                    ? interpolate(t.overview.nextReading, {
                        date: formatPortalDate(lastBill.DataLProxima, locale),
                      })
                    : lastBill?.KwhReal !== undefined
                      ? `${formatNumber(lastBill.KwhReal, locale)} ${t.common.kwh}`
                      : "—"}
                </p>
              </Card>
            </Link>
          </div>
        </>
      )}
    </main>
  );
}
