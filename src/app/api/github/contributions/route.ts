import { NextResponse } from "next/server";

export interface ContributionDay {
  date: string; // YYYY-MM-DD
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface ContributionMonth {
  month: string; // YYYY-MM
  count: number;
  activeDays: number;
}

export interface GitHubContributionsPayload {
  totalContributions: number;
  activeDays: number;
  days: ContributionDay[];
  months: ContributionMonth[];
  cached?: boolean;
  fallback?: boolean;
}

interface CacheEntry {
  timestamp: number;
  payload: GitHubContributionsPayload;
}

let memoryCache: CacheEntry | null = null;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutos de cache TTL em memória

const FALLBACK_MONTHS: ContributionMonth[] = [
  { month: "2026-12", count: 61, activeDays: 7 },
  { month: "2026-11", count: 77, activeDays: 14 },
  { month: "2026-10", count: 69, activeDays: 12 },
  { month: "2026-09", count: 57, activeDays: 11 },
  { month: "2026-08", count: 16, activeDays: 5 },
  { month: "2026-07", count: 67, activeDays: 13 },
  { month: "2026-06", count: 119, activeDays: 19 },
];

const FALLBACK_PAYLOAD: GitHubContributionsPayload = {
  totalContributions: 496,
  activeDays: 88,
  days: [],
  months: FALLBACK_MONTHS,
  fallback: true,
};

function parseContributionsHtml(html: string): GitHubContributionsPayload | null {
  const tooltips = new Map<string, number>();
  const tipRegex = /<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/gi;
  let match: RegExpExecArray | null;

  while ((match = tipRegex.exec(html)) !== null) {
    const id = match[1];
    const text = match[2].trim();
    const countMatch = text.match(/^([\d,]+)\s+contribution/i);
    tooltips.set(id, countMatch ? parseInt(countMatch[1].replace(/,/g, ""), 10) : 0);
  }

  const days: ContributionDay[] = [];
  const tdRegex = /<td\b[^>]*\bclass="[^"]*ContributionCalendar-day[^"]*"[^>]*>/gi;

  while ((match = tdRegex.exec(html)) !== null) {
    const tag = match[0];
    const date = tag.match(/\bdata-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
    if (!date) continue;

    const id = tag.match(/\bid="([^"]+)"/)?.[1];
    const rawLevel = parseInt(tag.match(/\bdata-level="(\d)"/)?.[1] ?? "0", 10);
    const level = (rawLevel >= 0 && rawLevel <= 4 ? rawLevel : 0) as 0 | 1 | 2 | 3 | 4;

    const dataCountAttr = tag.match(/\bdata-count="(\d+)"/)?.[1];
    let count = 0;
    if (id && tooltips.has(id)) {
      count = tooltips.get(id) ?? 0;
    } else if (dataCountAttr) {
      count = parseInt(dataCountAttr, 10);
    } else if (level > 0) {
      count = level;
    }

    days.push({ date, count, level });
  }

  if (days.length === 0) {
    return null;
  }

  days.sort((a, b) => a.date.localeCompare(b.date));

  const sumOfDays = days.reduce((sum, d) => sum + d.count, 0);
  const headerMatch = html.match(
    /id="js-contribution-activity-description"[^>]*>\s*([\d,]+)\s+contribution/i
  );
  const parsedHeaderTotal = headerMatch
    ? parseInt(headerMatch[1].replace(/,/g, ""), 10)
    : sumOfDays;
  const totalContributions = Number.isFinite(parsedHeaderTotal) && parsedHeaderTotal > 0
    ? parsedHeaderTotal
    : sumOfDays;

  const activeDays = days.filter((d) => d.count > 0).length;

  const monthMap = new Map<string, { count: number; activeDays: number }>();
  for (const day of days) {
    const ym = day.date.slice(0, 7);
    const prev = monthMap.get(ym) ?? { count: 0, activeDays: 0 };
    prev.count += day.count;
    if (day.count > 0) prev.activeDays += 1;
    monthMap.set(ym, prev);
  }

  const months: ContributionMonth[] = Array.from(monthMap.entries())
    .map(([month, stats]) => ({
      month,
      count: stats.count,
      activeDays: stats.activeDays,
    }))
    .sort((a, b) => b.month.localeCompare(a.month));

  return {
    totalContributions,
    activeDays,
    days,
    months,
  };
}

export async function GET() {
  const now = Date.now();
  if (memoryCache && now - memoryCache.timestamp < CACHE_TTL_MS) {
    return NextResponse.json(
      { ...memoryCache.payload, cached: true },
      {
        headers: {
          "Cache-Control": "public, s-maxage=600, stale-while-revalidate=1200",
        },
      }
    );
  }

  try {
    const res = await fetch(
      "https://github.com/users/sibeliusclaussen/contributions",
      {
        headers: {
          "User-Agent": "sibeliusclaussen-portfolio",
          "X-Requested-With": "XMLHttpRequest",
          Accept: "text/html",
        },
        next: { revalidate: 600 },
      }
    );

    if (res.ok) {
      const html = await res.text();
      const parsed = parseContributionsHtml(html);
      if (parsed) {
        memoryCache = { timestamp: now, payload: parsed };
        return NextResponse.json(
          { ...parsed, cached: false },
          {
            headers: {
              "Cache-Control": "public, s-maxage=600, stale-while-revalidate=1200",
            },
          }
        );
      }
    }
  } catch (err) {
    console.error("Erro ao puxar calendário de contribuições do GitHub:", err);
  }

  memoryCache = { timestamp: now, payload: FALLBACK_PAYLOAD };
  return NextResponse.json(
    { ...FALLBACK_PAYLOAD, cached: true },
    {
      headers: {
        "Cache-Control": "public, s-maxage=600, stale-while-revalidate=1200",
      },
    }
  );
}
