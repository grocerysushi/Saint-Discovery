import type { Saint } from "@/lib/types";
import { getSaintArtwork } from "@/lib/saint-artwork";
import { clampDescription } from "@/lib/seo";

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const MONTH_SLUGS: string[] = MONTHS.map((month) => month.toLowerCase());

export function parseFeastDay(value?: string | null): { month: number; day: number } | null {
  if (!value) return null;
  const match = value.trim().match(/^([A-Za-z]+)\s+(\d{1,2})$/);
  if (!match) return null;
  const month = MONTHS.findIndex((name) => name.toLowerCase() === match[1].toLowerCase());
  if (month < 0) return null;
  const day = Number(match[2]);
  if (!Number.isInteger(day) || day < 1 || day > 31) return null;
  return { month, day };
}

/** "december-5": a readable, evergreen URL for a recurring month and day. */
export function daySlug(month: number, day: number): string {
  return MONTH_SLUGS[month] + "-" + day;
}

export function parseDaySlug(slug: string): { month: number; day: number } | null {
  const match = slug.match(/^([a-z]+)-(\d{1,2})$/);
  if (!match) return null;
  const month = MONTH_SLUGS.indexOf(match[1]);
  if (month < 0) return null;
  const day = Number(match[2]);
  if (!Number.isInteger(day) || day < 1 || day > 31) return null;
  // A leap year, so February 29 stays a valid day.
  const probe = new Date(2024, month, day);
  if (probe.getMonth() !== month || probe.getDate() !== day) return null;
  return { month, day };
}

export function formatDay(month: number, day: number): string {
  return day + " " + MONTHS[month];
}

/** Best documented first, so the choice is stable rather than arbitrary. */
function byDocumentation(a: Saint, b: Saint): number {
  const artA = getSaintArtwork(a).symbolic ? 0 : 1;
  const artB = getSaintArtwork(b).symbolic ? 0 : 1;
  if (artA !== artB) return artB - artA;
  return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
}

function eligible(saint: Saint): boolean {
  return saint.kind === "saint" && !saint.directory_only;
}

/** Saints commemorated on a month and day, best documented first. */
export function commemorationsFor(saints: Saint[], month: number, day: number): Saint[] {
  return saints
    .filter(eligible)
    .filter((saint) => {
      const parsed = parseFeastDay(saint.feast_day);
      return parsed !== null && parsed.month === month && parsed.day === day;
    })
    .sort(byDocumentation);
}

export interface Commemoration {
  saint: Saint;
  /** Others commemorated on the same day, best documented first. */
  others: Saint[];
  month: number;
  day: number;
  slug: string;
  /** Days from the requested date: 0 is that date, negative is earlier. */
  offsetDays: number;
}

/**
 * The commemoration for a day, falling back to the nearest day that has one.
 * Only 309 of 365 days carry a reviewed feast day, so without this the home
 * page would lose its saint of the day for a sixth of the year.
 */
export function commemorationFor(
  saints: Saint[],
  month: number,
  day: number,
  windowDays = 7,
): Commemoration | null {
  const exact = commemorationsFor(saints, month, day);
  if (exact.length) {
    return {
      saint: exact[0],
      others: exact.slice(1),
      month,
      day,
      slug: daySlug(month, day),
      offsetDays: 0,
    };
  }

  for (let offset = 1; offset <= windowDays; offset += 1) {
    for (const direction of [-1, 1]) {
      const probe = new Date(2024, month, day + direction * offset);
      const found = commemorationsFor(saints, probe.getMonth(), probe.getDate());
      if (found.length) {
        return {
          saint: found[0],
          others: found.slice(1),
          month: probe.getMonth(),
          day: probe.getDate(),
          slug: daySlug(probe.getMonth(), probe.getDate()),
          offsetDays: direction * offset,
        };
      }
    }
  }
  return null;
}

export interface CalendarDay {
  month: number;
  day: number;
  slug: string;
  saints: Saint[];
}

let cachedDays: CalendarDay[] | null = null;

/**
 * Every day of the year that carries a commemoration, in calendar order.
 * The catalogue is bundled and static, so the scan is done once per process.
 */
export function commemorationDays(saints: Saint[]): CalendarDay[] {
  if (cachedDays) return cachedDays;
  const grouped = new Map<number, Saint[]>();
  for (const saint of saints) {
    if (!eligible(saint)) continue;
    const parsed = parseFeastDay(saint.feast_day);
    if (!parsed) continue;
    const key = parsed.month * 100 + parsed.day;
    const list = grouped.get(key);
    if (list) list.push(saint);
    else grouped.set(key, [saint]);
  }

  const days: CalendarDay[] = [];
  for (const [key, list] of grouped) {
    const month = Math.floor(key / 100);
    const day = key % 100;
    days.push({ month, day, slug: daySlug(month, day), saints: list.sort(byDocumentation) });
  }
  cachedDays = days.sort((a, b) => a.month - b.month || a.day - b.day);
  return cachedDays;
}

/** The commemoration for an already-grouped day. */
export function commemorationFromDay(day: CalendarDay): Commemoration {
  return {
    saint: day.saints[0],
    others: day.saints.slice(1),
    month: day.month,
    day: day.day,
    slug: day.slug,
    offsetDays: 0,
  };
}

/**
 * A search description for a day page: the saint's own summary plus the date.
 * When the day asked for carries no commemoration, say so rather than imply it
 * does.
 */
export function dayDescription(
  saint: Saint,
  commemoration: Commemoration,
  requested: { month: number; day: number } | null = null,
): string {
  if (requested) {
    return (
      "No reviewed feast day is recorded for " +
      formatDay(requested.month, requested.day) +
      ". The nearest day with one is " +
      formatDay(commemoration.month, commemoration.day) +
      ", the feast of " +
      saint.name +
      "."
    );
  }
  const base = clampDescription(
    saint.searchDescription ?? saint.heroSummary ?? saint.description ?? saint.name,
    120,
  );
  return base + " Feast day: " + formatDay(commemoration.month, commemoration.day) + ".";
}

export function neighbouringDays(
  days: CalendarDay[],
  slug: string,
): { previous: CalendarDay | null; next: CalendarDay | null } {
  const index = days.findIndex((entry) => entry.slug === slug);
  if (index < 0 || days.length === 0) return { previous: null, next: null };
  return {
    previous: days[(index - 1 + days.length) % days.length],
    next: days[(index + 1) % days.length],
  };
}