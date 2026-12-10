import { AiEnergyAdvisor } from "@/components/AiEnergyAdvisor";
import { EnergyFlowSection } from "@/components/EnergyFlowSection";
import { WeatherEfficiencySection } from "@/components/WeatherEfficiencySection";
import { getDataSource } from "@/lib/dataSource";
import { currentMonthGenerationKwh } from "@/lib/queries";
import { toBrasiliaIsoDate } from "@/lib/dates";
import { getServerI18n } from "@/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { t } = await getServerI18n();
  return {
    title: `${t.combined.title} | Solar Hub`,
    description: t.combined.subtitle,
  };
}

export default async function CombinadaPage() {
  const { t } = await getServerI18n();
  const ds = await getDataSource();
  const [telemetry, utilityData, weatherData, generationByDay] = await Promise.all([
    ds.getLatestTelemetry(),
    ds.getLatestUtilityData(),
    ds.getPlantWeatherData(),
    ds.getGenerationByDay(31),
  ]);
  const monthSolarKwh = currentMonthGenerationKwh(generationByDay, toBrasiliaIsoDate(new Date()));

  return (
    <main className="mx-auto w-full max-w-3xl space-y-5 px-4 py-6 md:py-10">
      {/* Page Header */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
            {t.combined.title}
          </h1>
          <p className="mt-0.5 text-sm text-[var(--muted-foreground)]">
            {t.combined.subtitle}
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--foreground)] shadow-2xs">
          <span className="size-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
          {t.combined.aiActiveBadge}
        </span>
      </header>

      {/* 1. TOP SECTION: AI ENERGY ADVISOR */}
      <AiEnergyAdvisor />

      {/* 2. MIDDLE SECTION: REAL ENERGY FLOW */}
      <EnergyFlowSection telemetry={telemetry} utilityData={utilityData} monthSolarKwh={monthSolarKwh} />

      {/* 3. BOTTOM SECTION: WEATHER INDEX VS EFFICIENCY */}
      <WeatherEfficiencySection weatherData={weatherData} />
    </main>
  );
}
