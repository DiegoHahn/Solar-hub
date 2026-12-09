"use client";

import { cx } from "@/lib/utils";
import type { WeatherRange } from "@/lib/weatherEfficiency";
import { useI18n } from "@/i18n";

interface RangeSelectorProps {
  range: WeatherRange;
  onChange: (range: WeatherRange) => void;
}

/** Segmented 7d | 30d | 90d control. */
export function RangeSelector({ range, onChange }: RangeSelectorProps) {
  const { t } = useI18n();
  const options: Array<{ value: WeatherRange; label: string }> = [
    { value: "7d", label: t.combined.days7 },
    { value: "30d", label: t.combined.days30 },
    { value: "90d", label: t.combined.days90 },
  ];

  return (
    <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-0.5 text-xs">
      {options.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange(value)}
          className={cx(
            "rounded-lg px-2.5 py-1 font-medium transition-colors",
            range === value
              ? "bg-[var(--surface)] text-[var(--foreground)] font-semibold shadow-2xs"
              : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
