"use client";

import { useState } from "react";
import { Card } from "@/components/Card";
import { cx } from "@/lib/utils";
import {
  RiArrowDownSLine,
  RiArrowUpSLine,
  RiCpuLine,
} from "@remixicon/react";
import type { InverterReading } from "@/lib/types";
import { conversionEfficiencyPct, getNominalKw, readNumericSensor } from "@/lib/inverter";
import { useI18n } from "@/i18n";
import { formatNumber } from "@/i18n/formatters";

interface InverterCardProps {
  inverter: InverterReading;
  /** Displays PV1/PV2 string details and advanced telemetry — used on System page. */
  detailed?: boolean;
  /** Controls external expansion state to coordinate multiple cards simultaneously. */
  showAdvanced?: boolean;
  onToggleAdvanced?: () => void;
}

export function InverterCard({
  inverter,
  detailed = false,
  showAdvanced: controlledShowAdvanced,
  onToggleAdvanced,
}: InverterCardProps) {
  const { t, locale } = useI18n();
  const [internalShowAdvanced, setInternalShowAdvanced] = useState(false);
  const isControlled = controlledShowAdvanced !== undefined;
  const showAdvanced = isControlled ? controlledShowAdvanced : internalShowAdvanced;

  const handleToggle = () => {
    if (onToggleAdvanced) {
      onToggleAdvanced();
    } else {
      setInternalShowAdvanced((prev) => !prev);
    }
  };

  const isOnline = inverter.status === "online";
  const nominalKw = getNominalKw(inverter);
  const nominalW = nominalKw * 1000;

  const rawPct = nominalW > 0 ? Math.round((inverter.power_w / nominalW) * 100) : 0;
  const isOverload = rawPct > 100;
  const barFillWidth = Math.min(100, rawPct);

  const raw = inverter.raw_sensors || {};
  const rawVars = inverter.raw_variables || {};

  const heatsinkTemp = readNumericSensor(inverter, "temperature_heatsink");
  const powerFactor = readNumericSensor(inverter, "power_factor");
  const apparentPower = readNumericSensor(inverter, "apparent_power");
  const hoursTotal = readNumericSensor(inverter, "h_total");
  const leakageCurrent = readNumericSensor(inverter, "leakage_current");
  const vbus = readNumericSensor(inverter, "vbus");

  const modelName =
    inverter.model ||
    raw.model ||
    (inverter.brand?.toLowerCase().includes("solis") ? "Solis 6kW Mini/4G" : "GW5000-DNS-30");

  const serialNum =
    inverter.serial ||
    inverter.inverter_sn ||
    rawVars.webdata_sn?.trim() ||
    "—";

  const firmwareVer =
    inverter.firmware ||
    inverter.logger_ver ||
    rawVars.cover_ver ||
    "—";

  const wifiSsid = inverter.wifi_ssid || rawVars.cover_sta_ssid || null;
  const wifiRssi = inverter.wifi_rssi || rawVars.cover_sta_rssi || null;

  const pv1W = inverter.pv1?.w ?? 0;
  const pv2W = inverter.pv2?.w ?? 0;
  const totalDcW = pv1W + pv2W;
  const efficiencyPct = conversionEfficiencyPct(inverter.power_w, totalDcW);

  return (
    <Card className="relative flex flex-col justify-between p-5 transition-colors hover:border-[var(--accent)]/40">
      <div>
        {/* Header: Full-width title (prevents ellipsis truncation) + meta row below */}
        <div className="space-y-1">
          <p className="text-sm font-semibold leading-snug text-[var(--foreground)]">
            {inverter.name}
          </p>
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--muted-foreground)]">
            <span>{inverter.brand}</span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className={cx(
                  "size-2 rounded-full",
                  isOnline ? "bg-[var(--accent)]" : "bg-[var(--muted-foreground)]/40",
                )}
              />
              {isOnline ? t.inverters.online : t.inverters.standby}
            </span>
          </div>
        </div>

        {/* Instantaneous Power */}
        <div className="mt-4 flex items-baseline justify-between gap-2">
          <div>
            <span className="text-2xl font-bold tracking-tight tabular-nums text-[var(--foreground)]">
              {formatNumber(inverter.power_w, locale)}
            </span>
            <span className="ml-1 text-sm font-medium text-[var(--muted-foreground)]">W</span>
          </div>

          <span
            className={cx(
              "text-xs font-medium tabular-nums",
              isOverload ? "font-semibold text-[var(--accent)]" : "text-[var(--muted-foreground)]",
            )}
          >
            {isOverload
              ? `${rawPct}% (${t.inverters.peak})`
              : `${rawPct}% ${t.inverters.ofNominalKw.replace("{nominal}", String(nominalKw))}`}
          </span>
        </div>

        {/* Nominal Capacity Progress Bar */}
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
          <div
            className={cx(
              "h-full rounded-full transition-all duration-300",
              !isOnline ? "bg-[var(--muted-foreground)]/40" : "bg-[var(--accent)]",
            )}
            style={{ width: `${barFillWidth}%` }}
          />
        </div>

        {/* Quick Micro Telemetry Grid */}
        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
          <div>
            <span className="text-[var(--muted-foreground)]">{t.common.today}</span>
            <p className="mt-0.5 font-semibold tabular-nums text-[var(--foreground)]">
              {formatNumber(inverter.energy_today_kwh, locale)}{" "}
              <span className="font-normal text-[var(--muted-foreground)]">kWh</span>
            </p>
          </div>

          <div>
            <span className="text-[var(--muted-foreground)]">{t.inverters.temp}</span>
            <p className="mt-0.5 font-semibold tabular-nums text-[var(--foreground)]">
              {inverter.temperature_c ? `${inverter.temperature_c.toFixed(1)}°C` : "—"}
            </p>
          </div>

          <div>
            <span className="text-[var(--muted-foreground)]">{t.inverters.acGrid}</span>
            <p className="mt-0.5 font-semibold tabular-nums text-[var(--foreground)]">
              {inverter.vgrid ? `${Math.round(inverter.vgrid)}V` : "—"}
            </p>
          </div>
        </div>

        {/* PV Strings (DC) */}
        {detailed && (inverter.pv1 || inverter.pv2) && (
          <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--muted-foreground)]">
                {t.inverters.pvStringsDc}
              </span>
              {efficiencyPct !== null && (
                <span className="font-medium text-[var(--accent)]">
                  η {efficiencyPct}% {t.inverters.dcToAcShort}
                </span>
              )}
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2">
              {inverter.pv1 && (
                <div className="rounded-xl bg-[var(--surface-subtle)] p-2.5">
                  <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
                    <span className="font-medium">PV1</span>
                    <span>{totalDcW > 0 ? `${Math.round((pv1W / totalDcW) * 100)}%` : ""}</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold tabular-nums text-[var(--foreground)]">
                    {formatNumber(inverter.pv1.w, locale)}{" "}
                    <span className="text-xs font-normal text-[var(--muted-foreground)]">W</span>
                  </p>
                  <p className="text-xs tabular-nums text-[var(--muted-foreground)]">
                    {inverter.pv1.v}V · {inverter.pv1.i}A
                  </p>
                </div>
              )}

              {inverter.pv2 && (
                <div className="rounded-xl bg-[var(--surface-subtle)] p-2.5">
                  <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
                    <span className="font-medium">PV2</span>
                    <span>{totalDcW > 0 ? `${Math.round((pv2W / totalDcW) * 100)}%` : ""}</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold tabular-nums text-[var(--foreground)]">
                    {formatNumber(inverter.pv2.w, locale)}{" "}
                    <span className="text-xs font-normal text-[var(--muted-foreground)]">W</span>
                  </p>
                  <p className="text-xs tabular-nums text-[var(--muted-foreground)]">
                    {inverter.pv2.v}V · {inverter.pv2.i}A
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Advanced Diagnostics (Collapsible) */}
        {detailed && (
          <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
            <button
              type="button"
              onClick={handleToggle}
              className="flex w-full items-center justify-between text-left text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
            >
              <span className="flex items-center gap-1.5">
                <RiCpuLine className="size-3.5 text-[var(--accent)]" />
                {t.inverters.modbusDiagnostics}
              </span>
              <span className="flex items-center gap-1 text-xs">
                {showAdvanced ? t.inverters.collapse : t.inverters.expand}
                {showAdvanced ? (
                  <RiArrowUpSLine className="size-4" />
                ) : (
                  <RiArrowDownSLine className="size-4" />
                )}
              </span>
            </button>

            {showAdvanced && (
              <div className="mt-3 space-y-3 rounded-xl bg-[var(--surface-subtle)] p-3 text-xs">
                <div>
                  <p className="text-xs font-semibold text-[var(--muted-foreground)]">
                    {t.inverters.thermalSensors}
                  </p>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-2">
                      <span className="text-xs text-[var(--muted-foreground)]">
                        {t.inverters.internalCircuit}
                      </span>
                      <p className="mt-0.5 font-semibold text-[var(--foreground)]">
                        {inverter.temperature_c ? `${inverter.temperature_c.toFixed(1)}°C` : "—"}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-2">
                      <span className="text-xs text-[var(--muted-foreground)]">
                        {t.inverters.externalHeatsink}
                      </span>
                      <p className="mt-0.5 font-semibold text-[var(--foreground)]">
                        {heatsinkTemp ? `${heatsinkTemp.toFixed(1)}°C` : "N/A"}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[var(--muted-foreground)]">
                    {t.inverters.electricalGrid}
                  </p>
                  <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-2 text-center">
                      <span className="text-xs text-[var(--muted-foreground)]">
                        {t.inverters.acFreq}
                      </span>
                      <p className="mt-0.5 font-semibold text-[var(--foreground)]">
                        {inverter.fgrid ? `${inverter.fgrid.toFixed(1)} Hz` : "60.0 Hz"}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-2 text-center">
                      <span className="text-xs text-[var(--muted-foreground)]">
                        {t.inverters.powerFactorShort}
                      </span>
                      <p className="mt-0.5 font-semibold text-[var(--foreground)]">
                        {powerFactor ? powerFactor.toFixed(3) : "1.000"}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-2 text-center">
                      <span className="text-xs text-[var(--muted-foreground)]">
                        {t.inverters.apparentPower}
                      </span>
                      <p className="mt-0.5 font-semibold text-[var(--foreground)]">
                        {apparentPower ? `${apparentPower} VA` : `${inverter.power_w} VA`}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[var(--muted-foreground)]">
                    {t.inverters.operationalHealth}
                  </p>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-2">
                      <span className="text-xs text-[var(--muted-foreground)]">
                        {t.inverters.totalOperatingHours}
                      </span>
                      <p className="mt-0.5 font-semibold text-[var(--foreground)]">
                        {hoursTotal ? `${formatNumber(hoursTotal, locale)} h` : "—"}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] p-2">
                      <span className="text-xs text-[var(--muted-foreground)]">
                        {t.inverters.dcBusLeakage}
                      </span>
                      <p className="mt-0.5 font-semibold text-[var(--foreground)]">
                        {vbus ? `${vbus.toFixed(1)}V` : "—"}{" "}
                        <span className="font-normal text-[var(--muted-foreground)]">
                          ({leakageCurrent !== null ? `${leakageCurrent} mA` : "OK"})
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[var(--border-subtle)] pt-2 text-xs text-[var(--muted-foreground)] space-y-1">
                  <div className="flex justify-between gap-2">
                    <span>{t.inverters.modelLabel}</span>
                    <span className="font-mono text-[var(--foreground)]">{modelName}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span>{t.inverters.serialLabel}</span>
                    <span className="font-mono text-[var(--foreground)]">{serialNum}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span>{t.inverters.firmwareLabel}</span>
                    <span className="font-mono text-[var(--foreground)]">{firmwareVer}</span>
                  </div>
                  {wifiSsid && (
                    <div className="flex justify-between gap-2">
                      <span>{t.inverters.wifiNetworkLabel}</span>
                      <span className="text-[var(--foreground)]">
                        {wifiSsid} ({wifiRssi})
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
