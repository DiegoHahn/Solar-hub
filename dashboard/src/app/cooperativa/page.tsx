import { RiCalendarEventLine } from "@remixicon/react";
import { Card } from "@/components/Card";
import { EnergyBalanceChart } from "@/components/EnergyBalanceChart";
import { GdExtractList } from "@/components/GdExtractList";
import { getDataSource } from "@/lib/dataSource";
import {
  getGeneratorUc,
  getTariffPerKwh,
  holderFirstName,
  tariffFlagVariant,
  translateTariffFlag,
} from "@/lib/utility";
import {
  formatCurrency,
  formatCurrencyEstimate,
  formatNumber,
  formatPortalDate,
  formatTariff,
  interpolate,
} from "@/i18n";
import { getServerI18n } from "@/i18n/server";

export const dynamic = "force-dynamic";

export default async function CooperativaPage() {
  const { t, locale } = await getServerI18n();
  const ds = await getDataSource();
  const utilityData = await ds.getLatestUtilityData();
  const uc = getGeneratorUc(utilityData);
  const bandeira = utilityData?.tarifa_referencia?.bandeira_vigente;

  if (!utilityData || !uc) {
    return (
      <main className="mx-auto w-full max-w-3xl space-y-5 px-4 py-6 md:py-10">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
          {t.nav.utility}
        </h1>
        <Card>
          <p className="text-sm text-[var(--muted-foreground)]">
            {t.utility.noUtilityDataNotice.replace("{command}", "python collector/utility.py --pdf")}
          </p>
        </Card>
      </main>
    );
  }

  const gd = uc.geracao_distribuida;
  const lastBill = uc.resumo_ultima_fatura;
  const tariffPerKwh = getTariffPerKwh(utilityData);
  const balanceKwh = gd?.ValorProximoSaldoVencer;
  const reserveValue =
    balanceKwh !== undefined && tariffPerKwh !== null ? balanceKwh * tariffPerKwh : null;

  return (
    <main className="mx-auto w-full max-w-3xl space-y-5 px-4 py-6 md:py-10">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
            {t.nav.utility}
          </h1>
          <p className="mt-0.5 text-sm text-[var(--muted-foreground)]">
            {utilityData.distribuidora}
            {holderFirstName(utilityData.titular)
              ? ` · ${holderFirstName(utilityData.titular)}`
              : ""}
          </p>
        </div>

        {bandeira && (
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--foreground)] shadow-2xs">
            <span
              className={
                tariffFlagVariant(bandeira) === "success"
                  ? "size-2 rounded-full bg-[var(--status-ok)]"
                  : tariffFlagVariant(bandeira) === "error"
                    ? "size-2 rounded-full bg-[var(--status-danger)]"
                    : "size-2 rounded-full bg-[var(--status-warn)]"
              }
              aria-hidden="true"
            />
            {translateTariffFlag(bandeira, t)}
          </span>
        )}
      </header>

      {/* HERO CARD: Stored Credits (kWh first, clean warm/graphite surface) */}
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-[var(--muted-foreground)]">
              {t.overview.creditsStored}
            </p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-4xl sm:text-5xl font-bold tracking-tight tabular-nums text-[var(--foreground)]">
                {balanceKwh !== undefined ? formatNumber(balanceKwh, locale) : "—"}
              </span>
              <span className="text-xl font-medium text-[var(--muted-foreground)]">
                {t.common.kwh}
              </span>
            </div>
            {reserveValue !== null && (
              <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
                {interpolate(t.overview.inReserveSimple, {
                  val: formatCurrencyEstimate(reserveValue, locale),
                })}
              </p>
            )}
          </div>

          {/* No expiry to show once the credits run out */}
          {(gd?.ProximoSaldoVencer || (balanceKwh ?? 0) > 0) && (
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent)]">
              <RiCalendarEventLine className="size-4 shrink-0" aria-hidden="true" />
              {t.utility.partialExpiry.replace(
                "{date}",
                gd?.ProximoSaldoVencer
                  ? formatPortalDate(gd.ProximoSaldoVencer, locale)
                  : t.utility.nextCycle,
              )}
            </div>
          )}
        </div>
      </Card>

      {/* 3 CLEAN SUMMARY CARDS (Invoice, Next Reading, Effective Tariff) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm font-medium text-[var(--muted-foreground)]">
            {t.overview.lastBill}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-[var(--foreground)]">
            {lastBill?.ValorFatura !== undefined
              ? formatCurrency(Number(lastBill.ValorFatura), locale)
              : "—"}
          </p>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            {lastBill?.KwhReal !== undefined
              ? `${formatNumber(lastBill.KwhReal, locale)} ${t.common.kwh} · ${formatPortalDate(lastBill.AnoMes, locale)}`
              : "—"}
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-sm font-medium text-[var(--muted-foreground)]">
            {t.utility.readingDate}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-[var(--foreground)]">
            {formatPortalDate(lastBill?.DataLProxima, locale)}
          </p>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            {utilityData.distribuidora}
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-sm font-medium text-[var(--muted-foreground)]">
            {t.utility.effectiveTariff}
          </p>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-2xl font-bold tracking-tight tabular-nums text-[var(--foreground)]">
              {tariffPerKwh !== null ? formatTariff(tariffPerKwh, locale) : "—"}
            </span>
            <span className="text-xs font-medium text-[var(--muted-foreground)]">
              /{t.common.kwh}
            </span>
          </div>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            {t.utility.ruralSubgroup} B2
          </p>
        </Card>
      </div>

      {/* ENERGY BALANCE CHART */}
      {uc.balanco_energetico && (
        <EnergyBalanceChart data={uc.balanco_energetico} />
      )}

      {/* DISTRIBUTED GENERATION STATEMENT */}
      {uc.extrato_gd && <GdExtractList entries={uc.extrato_gd} />}
    </main>
  );
}
