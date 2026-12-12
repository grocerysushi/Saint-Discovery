import { cache } from "react";
import { headers } from "next/headers";
import { dailyCommemoration } from "@/lib/calendar";
import { calendarCelebration, solemnityForCivilDate } from "@/lib/daily-solemnities";
import { getAllSaints } from "@/lib/saints";

export interface TodayProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

// A browser across the date line can be one calendar day ahead of or behind UTC.
// Ignore old bookmarks and arbitrary dates on the two "today" routes.
export function localDateKey(now: Date, timeZone: string | null, localDay: string | null) {
  if (localDay && [-1, 0, 1].some((offset) =>
    new Date(now.getTime() + offset * 86_400_000).toISOString().slice(0, 10) === localDay
  )) return localDay;

  const format = (zone: string) =>
    new Intl.DateTimeFormat("sv-SE", { timeZone: zone }).format(now);
  if (timeZone) {
    try {
      return format(timeZone);
    } catch {
      // A proxy can supply an invalid time zone.
    }
  }
  return format("America/Chicago");
}

// Share one reading between the page and its metadata within this request.
const getToday = cache(async (localDay: string | null) => {
  const zone = (await headers()).get("x-vercel-ip-timezone");
  const key = localDateKey(new Date(), zone, localDay);
  const [year, monthNumber, day] = key.split("-").map(Number);
  const month = monthNumber - 1;
  const saints = await getAllSaints();
  const solemnity = solemnityForCivilDate(year, month, day);
  const commemoration = solemnity ? null : dailyCommemoration(saints, year, month, day);
  const celebration = calendarCelebration(year, month, day);
  return {
    saints,
    key,
    asked: { year, month, day },
    solemnity,
    commemoration,
    celebration: solemnity || celebration === commemoration?.saint.name ? null : celebration,
  };
});

export async function todayFor({ searchParams }: TodayProps) {
  const { localDay } = await searchParams;
  return getToday(typeof localDay === "string" ? localDay : null);
}
