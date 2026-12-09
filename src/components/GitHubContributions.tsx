"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, UI_TEXT } from "@/context/LocaleContext";
import type {
  ContributionDay,
  GitHubContributionsPayload,
} from "@/app/api/github/contributions/route";

const LEVEL_COLORS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "#ebedf0",
  1: "#9be9a8",
  2: "#40c463",
  3: "#30a14e",
  4: "#216e39",
};

function getLocaleTag(locale: string): string {
  if (locale === "pt") return "pt-BR";
  if (locale === "es") return "es-ES";
  return "en-US";
}

function formatDayDate(dateStr: string, locale: string): string {
  try {
    const date = new Date(`${dateStr}T12:00:00Z`);
    return new Intl.DateTimeFormat(getLocaleTag(locale), {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(date);
  } catch {
    return dateStr;
  }
}

function formatMonthYear(monthStr: string, locale: string): string {
  try {
    const date = new Date(`${monthStr}-15T12:00:00Z`);
    const formatted = new Intl.DateTimeFormat(getLocaleTag(locale), {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(date);
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  } catch {
    return monthStr;
  }
}

function formatShortMonth(dateStr: string, locale: string): string {
  try {
    const date = new Date(`${dateStr}T12:00:00Z`);
    const raw = new Intl.DateTimeFormat(getLocaleTag(locale), {
      month: "short",
      timeZone: "UTC",
    })
      .format(date)
      .replace(".", "");
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  } catch {
    return "";
  }
}

export default function GitHubContributions() {
  const { locale } = useLocale();
  const t = UI_TEXT[locale].initiativesSection;
  const heroText = UI_TEXT[locale].hero;

  const [payload, setPayload] = useState<GitHubContributionsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState<ContributionDay | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function loadContributions() {
      try {
        const res = await fetch("/api/github/contributions");
        if (res.ok) {
          const data = (await res.json()) as GitHubContributionsPayload;
          if (isMounted && typeof data.totalContributions === "number") {
            setPayload(data);
          }
        }
      } catch (err) {
        console.error("Falha ao carregar contribuições do GitHub:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadContributions();
    return () => {
      isMounted = false;
    };
  }, []);

  const { weeks, monthLabels } = useMemo(() => {
    const days = payload?.days ?? [];
    if (days.length === 0) {
      return {
        weeks: [] as (ContributionDay | null)[][],
        monthLabels: new Map<number, string>(),
      };
    }

    const cols: (ContributionDay | null)[][] = [];
    let currentWeek: (ContributionDay | null)[] = new Array(7).fill(null);

    days.forEach((day, idx) => {
      const dow = new Date(`${day.date}T12:00:00Z`).getUTCDay();
      if (idx > 0 && dow === 0) {
        cols.push(currentWeek);
        currentWeek = new Array(7).fill(null);
      }
      currentWeek[dow] = day;
    });
    cols.push(currentWeek);

    const labels = new Map<number, string>();
    let lastMonth = "";
    let lastLabelCol = -10;

    cols.forEach((week, colIdx) => {
      const firstDay = week.find((d) => d !== null);
      if (!firstDay) return;
      const ym = firstDay.date.slice(0, 7);
      if (ym !== lastMonth) {
        lastMonth = ym;
        if (colIdx - lastLabelCol >= 3) {
          labels.set(colIdx, formatShortMonth(firstDay.date, locale));
          lastLabelCol = colIdx;
        }
      }
    });

    return { weeks: cols, monthLabels: labels };
  }, [payload?.days, locale]);

  const recentMonths = useMemo(() => {
    const list = (payload?.months ?? []).filter((m) => m.count > 0);
    return list.slice(0, 6);
  }, [payload?.months]);

  const maxMonthCount = useMemo(() => {
    if (recentMonths.length === 0) return 1;
    return Math.max(...recentMonths.map((m) => m.count), 1);
  }, [recentMonths]);

  const formatDaySummary = (day: ContributionDay): string => {
    const formattedDate = formatDayDate(day.date, locale);
    if (day.count === 0) {
      return `${heroText.heatmapNoContrib} ${formattedDate}`;
    }
    if (day.count === 1) {
      return `${heroText.heatmapOneContrib} ${formattedDate}`;
    }
    return `${day.count} ${heroText.heatmapMultiContrib} ${formattedDate}`;
  };

  const formatCountLabel = (count: number): string => {
    const unit = count === 1 ? t.githubContribSingular : t.githubContribPlural;
    return `${count.toLocaleString(getLocaleTag(locale))} ${unit}`;
  };

  return (
    <div className="mt-14 pt-10 border-t border-gray-100 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <h3 className="text-sm font-semibold tracking-tight text-gray-900">
            {payload
              ? `${payload.totalContributions.toLocaleString(getLocaleTag(locale))} ${t.githubYearTotalSuffix}`
              : t.githubContributionsTitle}
          </h3>
          <span className="text-[11px] font-mono text-gray-500 border border-gray-200 rounded px-1.5 py-0.5">
            {t.githubLiveBadge}
          </span>
        </div>

        <a
          href="https://github.com/sibeliusclaussen"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-mono text-gray-500 hover:text-gray-950 transition-colors inline-flex items-center gap-1 group"
        >
          <span>{t.githubViewAll}</span>
          <span
            className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          >
            ↗
          </span>
        </a>
      </div>

      <div className="border border-gray-100 rounded-lg bg-gray-50/40 overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-4">
            <div className="h-24 bg-gray-200/50 rounded animate-pulse w-full"></div>
            <div className="h-4 bg-gray-200/60 rounded animate-pulse w-2/3"></div>
            <div className="h-4 bg-gray-200/60 rounded animate-pulse w-1/2"></div>
          </div>
        ) : payload ? (
          <>
            {weeks.length > 0 && (
              <div
                className="p-4 sm:p-6 bg-white/70"
                onMouseLeave={() => setSelectedDay(null)}
              >
                <div className="overflow-x-auto pb-2">
                  <div className="inline-flex flex-col gap-1.5 min-w-max">
                    <div className="flex items-center gap-[3px] lg:gap-1 h-4">
                      {weeks.map((_, colIdx) => {
                        const label = monthLabels.get(colIdx);
                        return (
                          <div
                            key={`month-${colIdx}`}
                            className="w-[11px] lg:w-[15px] relative text-[10px] font-mono text-gray-400"
                          >
                            {label && (
                              <span className="absolute left-0 top-0 whitespace-nowrap">
                                {label}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex items-start gap-[3px] lg:gap-1">
                      {weeks.map((week, colIdx) => (
                        <div
                          key={`week-${colIdx}`}
                          className="flex flex-col gap-[3px] lg:gap-1"
                        >
                          {week.map((day, rowIdx) =>
                            day ? (
                              <button
                                key={day.date}
                                type="button"
                                onMouseEnter={() => setSelectedDay(day)}
                                onFocus={() => setSelectedDay(day)}
                                onClick={() => setSelectedDay(day)}
                                aria-label={formatDaySummary(day)}
                                style={{ backgroundColor: LEVEL_COLORS[day.level] }}
                                className="w-[11px] h-[11px] lg:w-[15px] lg:h-[15px] rounded-[2px] transition-transform duration-100 hover:scale-125 focus:scale-125 focus:outline-hidden ring-0 hover:ring-1 hover:ring-gray-900/30"
                              />
                            ) : (
                              <div
                                key={`empty-${colIdx}-${rowIdx}`}
                                className="w-[11px] h-[11px] lg:w-[15px] lg:h-[15px]"
                              />
                            )
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-gray-500">
                  <span>
                    {selectedDay
                      ? formatDaySummary(selectedDay)
                      : `${payload.activeDays} ${t.githubActiveDaysSuffix}`}
                  </span>

                  <div className="flex items-center gap-1.5 text-gray-400">
                    <span>{heroText.heatmapLess}</span>
                    {([0, 1, 2, 3, 4] as const).map((lvl) => (
                      <span
                        key={lvl}
                        style={{ backgroundColor: LEVEL_COLORS[lvl] }}
                        className="w-[10px] h-[10px] rounded-[2px] inline-block"
                        aria-hidden="true"
                      />
                    ))}
                    <span>{heroText.heatmapMore}</span>
                  </div>
                </div>
              </div>
            )}

            {recentMonths.length > 0 && (
              <div className="divide-y divide-gray-100 border-t border-gray-100">
                {recentMonths.map((item) => {
                  const widthPct = Math.max(
                    6,
                    Math.round((item.count / maxMonthCount) * 100)
                  );
                  return (
                    <div
                      key={item.month}
                      className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 hover:bg-white transition-colors duration-150"
                    >
                      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0">
                        <span className="text-xs sm:text-sm font-medium text-gray-900">
                          {formatMonthYear(item.month, locale)}
                        </span>
                        <span className="text-[11px] font-mono text-gray-400">
                          · {item.activeDays} {t.githubActiveDaysSuffix}
                        </span>
                      </div>

                      <div className="flex items-center gap-3.5 shrink-0">
                        <div
                          className="hidden sm:block w-28 md:w-36 h-1.5 bg-gray-200/70 rounded-full overflow-hidden"
                          aria-hidden="true"
                        >
                          <div
                            className="h-full bg-emerald-500 rounded-full"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono font-medium text-gray-900 tabular-nums min-w-[110px] text-right">
                          {formatCountLabel(item.count)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
