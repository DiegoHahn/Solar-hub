"use client";

import { useState, useMemo, useRef } from "react";
import { Card } from "@/components/Card";
import {
  RiArrowUpCircleLine,
  RiArrowDownCircleLine,
  RiSearchLine,
  RiCloseLine,
} from "@remixicon/react";
import type { ExtratoGdEntry } from "@/lib/types";
import { useI18n, formatNumber } from "@/i18n";

interface GdExtractListProps {
  entries: ExtratoGdEntry[];
}

type FilterType = "todos" | "injetada" | "compensada" | "gd1" | "gd2";

const PAGE_SIZE = 15;

export function GdExtractList({ entries }: GdExtractListProps) {
  const { t, locale } = useI18n();
  const [filter, setFilter] = useState<FilterType>("todos");
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const filteredEntries = useMemo(() => {
    if (!entries) return [];

    return entries.filter((e) => {
      if (filter === "injetada" && e.tipo !== "injetada") return false;
      if (filter === "compensada" && e.tipo !== "compensada") return false;
      if (filter === "gd1" && e.grupo !== 1) return false;
      if (filter === "gd2" && e.grupo !== 2) return false;

      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const matchesMes = e.mes.toLowerCase().includes(q);
        const matchesTipo = (e.tipo === "injetada" ? "injetada" : "compensada").includes(q);
        if (!matchesMes && !matchesTipo) return false;
      }

      return true;
    });
  }, [entries, filter, search]);

  const counts = useMemo(() => {
    if (!entries) return { todos: 0, injetada: 0, compensada: 0, gd1: 0, gd2: 0 };
    return {
      todos: entries.length,
      injetada: entries.filter((e) => e.tipo === "injetada").length,
      compensada: entries.filter((e) => e.tipo === "compensada").length,
      gd1: entries.filter((e) => e.grupo === 1).length,
      gd2: entries.filter((e) => e.grupo === 2).length,
    };
  }, [entries]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight - scrollTop - clientHeight < 80) {
      if (visibleCount < filteredEntries.length) {
        setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, filteredEntries.length));
      }
    }
  };

  const handleFilterChange = (newFilter: FilterType) => {
    setFilter(newFilter);
    setVisibleCount(PAGE_SIZE);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  };

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setVisibleCount(PAGE_SIZE);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  };

  const visibleEntries = filteredEntries.slice(0, visibleCount);

  if (!entries || entries.length === 0) return null;

  const chipClass = (active: boolean) =>
    active
      ? "rounded-full border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-3 py-1 font-semibold text-[var(--accent)] transition-colors"
      : "rounded-full border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3 py-1 font-medium text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]";

  return (
    <Card className="p-5 sm:p-6 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            {t.utility.gdExtractTitle}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
            {t.utility.gdExtractDesc}
          </p>
        </div>

        <div className="text-xs text-[var(--muted-foreground)] self-start sm:self-auto">
          {t.utility.showingEntries
            .replace("{visible}", String(visibleEntries.length))
            .replace("{total}", String(filteredEntries.length))}
        </div>
      </div>

      {/* Filter chips & search */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => handleFilterChange("todos")}
            className={chipClass(filter === "todos")}
          >
            {t.utility.filterAll.replace("{count}", String(counts.todos))}
          </button>

          <button
            type="button"
            onClick={() => handleFilterChange("injetada")}
            className={chipClass(filter === "injetada")}
          >
            {t.utility.filterInjected.replace("{count}", String(counts.injetada))}
          </button>

          <button
            type="button"
            onClick={() => handleFilterChange("compensada")}
            className={chipClass(filter === "compensada")}
          >
            {t.utility.filterCompensated.replace("{count}", String(counts.compensada))}
          </button>

          <button
            type="button"
            onClick={() => handleFilterChange("gd1")}
            className={chipClass(filter === "gd1")}
          >
            GD I · Art. 26 ({counts.gd1})
          </button>

          <button
            type="button"
            onClick={() => handleFilterChange("gd2")}
            className={chipClass(filter === "gd2")}
          >
            GD II · Lei 14.300 ({counts.gd2})
          </button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[var(--muted-foreground)]" />
          <input
            type="text"
            placeholder={t.utility.searchPlaceholder}
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] py-2 pl-9 pr-9 text-xs text-[var(--foreground)] placeholder-[var(--muted-foreground)] outline-hidden transition-colors focus:border-[var(--accent)]"
          />
          {search && (
            <button
              type="button"
              onClick={() => handleSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            >
              <RiCloseLine className="size-4" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable statement list */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="max-h-[420px] overflow-y-auto pr-1 divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--background)]/40 p-2 [scrollbar-width:thin]"
      >
        {visibleEntries.length === 0 ? (
          <div className="py-8 text-center text-xs text-[var(--muted-foreground)]">
            {t.utility.noEntriesFound}
          </div>
        ) : (
          visibleEntries.map((e, idx) => {
            const isInjecao = e.tipo === "injetada";
            return (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 py-3 px-2.5 hover:bg-[var(--surface-subtle)]/70 rounded-lg transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {isInjecao ? (
                    <RiArrowUpCircleLine className="size-5 shrink-0 text-[var(--accent)]" />
                  ) : (
                    <RiArrowDownCircleLine className="size-5 shrink-0 text-[var(--muted-foreground)]" />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--foreground)]">
                      {isInjecao ? t.utility.energyInjected : t.utility.energyCompensated}
                    </p>
                    <p className="mt-0.5 flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
                      <span>{e.mes}</span>
                      <span className="rounded-md bg-[var(--surface-subtle)] px-1.5 py-0.5 text-xs">
                        {e.grupo === 2 ? "GD II · Lei 14.300" : "GD I · Art. 26"}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p
                    className={
                      isInjecao
                        ? "text-sm font-semibold tabular-nums text-[var(--accent)]"
                        : "text-sm font-semibold tabular-nums text-[var(--foreground)]"
                    }
                  >
                    {isInjecao ? "+" : ""}
                    {formatNumber(e.kwh, locale)} kWh
                  </p>
                  <p className="mt-0.5 text-xs tabular-nums text-[var(--muted-foreground)]">
                    {t.utility.balanceKwh.replace("{balance}", formatNumber(e.saldo, locale))}
                  </p>
                </div>
              </div>
            );
          })
        )}

        {/* Load more button */}
        {visibleCount < filteredEntries.length && (
          <div className="py-3 text-center">
            <button
              type="button"
              onClick={() =>
                setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, filteredEntries.length))
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent)]/50"
            >
              {t.utility.loadMoreEntries.replace("{pageSize}", String(PAGE_SIZE))}
            </button>
            <p className="mt-1.5 text-xs text-[var(--muted-foreground)]">
              {t.utility.scrollDownToLoad}
            </p>
          </div>
        )}

        {visibleCount >= filteredEntries.length && filteredEntries.length > 0 && (
          <div className="py-2.5 text-center text-xs text-[var(--muted-foreground)]">
            {t.utility.allEntriesLoaded.replace("{total}", String(filteredEntries.length))}
          </div>
        )}
      </div>
    </Card>
  );
}
