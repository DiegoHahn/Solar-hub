import type { MouseHandlerDataParam } from "recharts"

/**
 * Returns the data item under cursor/touch, based on activeIndex provided
 * by chart mouse/touch events (`onClick`, `onMouseMove`).
 */
export function getActiveDatum<T>(
  state: MouseHandlerDataParam | null | undefined,
  data: readonly T[],
): T | undefined {
  const rawIndex = state?.activeIndex ?? state?.activeTooltipIndex
  if (rawIndex === null || rawIndex === undefined) return undefined
  const index = Number(rawIndex)
  return Number.isInteger(index) ? data[index] : undefined
}

/**
 * Y-axis domain and tick configuration for daily solar generation curve.
 * Maintains clean integer steps of 5 kW with headroom for nominal capacity,
 * preventing digit truncation and label overlapping.
 */
export function getSunCurveYAxisConfig(nominalCapKw: number = 16, dataMax: number = 0) {
  const peak = Math.max(nominalCapKw * 1.1, dataMax);
  const max = Math.max(20, Math.ceil(peak / 5) * 5);
  const step = 5;
  const ticks: number[] = [];
  for (let i = 0; i <= max; i += step) {
    ticks.push(i);
  }
  return {
    domain: [0, max] as [number, number],
    ticks,
  };
}

/**
 * Y-axis domain and tick configuration for individual inverter curves.
 * Ensures clean integer steps of 2 kW with headroom above the 6 kW ceiling,
 * preventing curve clipping at the top.
 */
export function getInverterCurveYAxisConfig(dataMax: number = 0) {
  const peak = Math.max(6, dataMax);
  const max = Math.max(8, Math.ceil((peak + 0.5) / 2) * 2);
  const step = 2;
  const ticks: number[] = [];
  for (let i = 0; i <= max; i += step) {
    ticks.push(i);
  }
  return {
    domain: [0, max] as [number, number],
    ticks,
  };
}

