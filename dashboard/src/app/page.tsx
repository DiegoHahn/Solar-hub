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

  const onlineInvertersCount =
    telemetry?.inverters_data?.filter((i) => i.status === "online").length ?? 0;
  const totalInvertersCount =
    telemetry?.inverters_count ?? telemetry?.inverters_data?.length ?? 3;
  const allInvertersOnline =
    totalInvertersCount > 0 && onlineInvertersCount >= totalInvertersCount;

  const telemetryAgeMin = telemetry ? minutesSince(telemetry.recorded_at) : null;
  const isStale = !ds.isDemo && telemetryAgeMin !== null && telemetryAgeMin > STALE_THRESHOLD_MIN;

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
  const utilityName = utilityData?.distribuidora ?? "Cooperaliança";

  return (
    <main className="mx-auto w-full max-w-3xl max-md:flex max-md:flex-1 max-md:flex-col space-y-4 md:space-y-5 px-4 py-4 md:py-10">
      {/* Desktop Header: Title + utility/update time + neutral status pill */}
      <header className="hidden md:flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
            {t.overview.homeTitle}
          </h1>
          <p className="mt-0.5 text-sm text-[var(--muted-foreground)]">
            {utilityName}
            {updatedTime ? ` · ${interpolate(t.overview.updatedAt, { time: updatedTime })}` : ""}
          </p>
        </div>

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

      {/* Mobile Compact Status Bar: Utility + time on left, Status pill on right (no oversized title) */}
      <div className="flex md:hidden items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 py-2 text-xs">
        <span className="truncate text-[var(--muted-foreground)]">
          {utilityName}
          {updatedTime ? ` · ${updatedTime}` : ""}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-[var(--foreground)]">
          <span
            className={cx(
              "size-2 rounded-full",
              isStatusActive ? "bg-[var(--accent)]" : "bg-[var(--muted-foreground)]/50",
            )}
            aria-hidden="true"
          />
          {statusLabel}
        </span>
      </div>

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
          {/* On phones the hero grows to fill the screen height left above the bottom nav */}
          <Card className="p-4 sm:p-6 space-y-4 sm:space-y-5 max-md:flex max-md:flex-1 max-md:flex-col">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs sm:text-sm font-medium text-[var(--muted-foreground)]">
                  {t.overview.energyGeneratedToday}
                </p>
                <div className="mt-1 flex items-baseline gap-2 flex-wrap">
                  <span className="text-3xl sm:text-5xl font-bold tracking-tight tabular-nums text-[var(--foreground)]">
                    {formatNumber(geradoHojeKwh, locale, {
                      minimumFractionDigits: 1,
                      maximumFractionDigits: 1,
                    })}
                  </span>
                  <span className="text-lg sm:text-xl font-medium text-[var(--muted-foreground)]">
                    {t.common.kwh}
                  </span>
                </div>
                {todaySavingsBrl && (
                  <p className="mt-1 text-xs sm:text-sm text-[var(--muted-foreground)]">
                    {interpolate(t.overview.savingsOf, { val: todaySavingsBrl })}
                  </p>
                )}
              </div>

              <span className="inline-flex items-center rounded-full bg-[var(--accent-soft)] px-3 py-1 sm:px-3.5 sm:py-1.5 text-xs sm:text-sm font-semibold tabular-nums text-[var(--accent)]">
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

          {/* OPTION B: 2 COMPACT BILLING CARDS SIDE-BY-SIDE -> /cooperativa */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <Link href="/cooperativa" className="group block">
              <Card className="h-full p-4 sm:p-5 transition-colors group-hover:border-[var(--accent)]/40">
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate text-xs sm:text-sm font-medium text-[var(--muted-foreground)]">
                    {t.overview.creditsStored}
                  </span>
                  <RiArrowRightLine
                    className="size-4 shrink-0 text-[var(--muted-foreground)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--foreground)]"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-1.5 sm:mt-2 flex items-baseline gap-1">
                  <span className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[var(--foreground)]">
                    {creditBalanceKwh !== null ? formatNumber(creditBalanceKwh, locale) : "—"}
                  </span>
                  <span className="text-xs sm:text-base font-medium text-[var(--muted-foreground)]">
                    {t.common.kwh}
                  </span>
                </div>
                <p className="mt-1 text-xs sm:text-sm text-[var(--muted-foreground)] truncate">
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
              <Card className="h-full p-4 sm:p-5 transition-colors group-hover:border-[var(--accent)]/40">
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate text-xs sm:text-sm font-medium text-[var(--muted-foreground)]">
                    {t.overview.lastBill}
                  </span>
                  <RiArrowRightLine
                    className="size-4 shrink-0 text-[var(--muted-foreground)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--foreground)]"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-1.5 sm:mt-2">
                  <span className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[var(--foreground)]">
                    {lastBill?.ValorFatura !== undefined
                      ? formatCurrency(Number(lastBill.ValorFatura), locale)
                      : "—"}
                  </span>
                </div>
                <p className="mt-1 text-xs sm:text-sm text-[var(--muted-foreground)] truncate">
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

          {/* OPTION B: SYSTEM HEALTH SUMMARY CARD -> /placas */}
          <Link href="/placas" className="group block">
            <Card className="p-4 sm:p-5 transition-colors group-hover:border-[var(--accent)]/40">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-medium text-[var(--muted-foreground)]">
                  {t.overview.systemHealth}
                </span>
                <RiArrowRightLine
                  className="size-4 shrink-0 text-[var(--muted-foreground)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--foreground)]"
                  aria-hidden="true"
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-base sm:text-lg font-bold tracking-tight text-[var(--foreground)]">
                  <span
                    className={cx(
                      "size-2.5 shrink-0 rounded-full",
                      allInvertersOnline
                        ? "bg-[var(--status-ok)]"
                        : isDaytime
                          ? "bg-[var(--status-warn)]"
                          : "bg-[var(--muted-foreground)]/50",
                    )}
                    aria-hidden="true"
                  />
                  {interpolate(t.overview.invertersActive, {
                    active: onlineInvertersCount,
                    total: totalInvertersCount,
                  })}
                </span>
                <span className="shrink-0 text-xs sm:text-sm font-medium tabular-nums text-[var(--muted-foreground)]">
                  {formatNumber(capacityKw, locale, { maximumFractionDigits: 0 })} kWp
                </span>
              </div>
            </Card>
          </Link>
        </>
      )}
    </main>
  );
}
