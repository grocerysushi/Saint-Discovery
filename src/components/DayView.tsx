import Link from "next/link";
import type { CalendarDay, Commemoration } from "@/lib/calendar";
import { formatDay } from "@/lib/calendar";
import { plateFor, plateNames } from "@/lib/plate";
import { Bleed, Plate } from "@/components/Plate";
import { LocalDateNotice } from "@/components/LocalDateNotice";

const ROMAN = ["II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

interface DayViewProps {
  commemoration: Commemoration;
  previous: CalendarDay | null;
  next: CalendarDay | null;
  /** Set when the day asked for has no commemoration of its own. */
  requested?: { month: number; day: number } | null;
  isToday?: boolean;
  /** The server's own date, for the timezone notice on today's page. */
  todaySlug?: string;
}

export function DayView({
  commemoration,
  previous,
  next,
  requested = null,
  isToday = false,
  todaySlug,
}: DayViewProps) {
  const saint = commemoration.saint;
  const [mainName, ...otherNames] = plateNames([
    saint.slug,
    ...commemoration.others.map((entry) => entry.slug),
  ]);

  return (
    <main id="main">
      {/* The day opens on the life itself. */}
      <section>
        <Bleed
          artwork={plateFor(saint)}
          priority
          sizes="100vw"
          transitionName={mainName}
          className="min-h-[78vh]"
        >
          <div className="mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-end px-5 pt-16 pb-24 sm:px-8">
            <nav aria-label="Breadcrumb" className="label mb-12 text-ink-2">
              <Link href="/" className="hover:text-gold">
                Home
              </Link>
              <span aria-hidden="true"> / </span>
              {isToday ? (
                <span className="text-ink">Saint of the day</span>
              ) : (
                <>
                  <Link href="/saint-of-day" className="hover:text-gold">
                    Saint of the day
                  </Link>
                  <span aria-hidden="true"> / </span>
                  <span className="text-ink">
                    {formatDay(commemoration.month, commemoration.day)}
                  </span>
                </>
              )}
            </nav>

            <p className="label text-gold">
              {formatDay(commemoration.month, commemoration.day)}
            </p>
            <h1 className="display-hero mt-6 max-w-5xl">{saint.name}</h1>
            {saint.feast_day ? (
              <p className="label mt-6 text-ink-2">Feast day · {saint.feast_day}</p>
            ) : null}
            <p className="mt-8 max-w-2xl text-xl leading-relaxed text-ink-2">
              {saint.heroSummary ?? saint.description}
            </p>

            {requested ? (
              <p className="mt-6 max-w-2xl text-sm leading-relaxed text-ink-3">
                No commemoration is recorded for {formatDay(requested.month, requested.day)}. The
                nearest day with a reviewed feast day is{" "}
                {formatDay(commemoration.month, commemoration.day)}.
              </p>
            ) : null}

            {isToday ? (
              <LocalDateNotice serverSlug={todaySlug ?? commemoration.slug} />
            ) : null}

            <div className="mt-10 flex flex-wrap items-center gap-6">
              <Link
                href={"/saints/" + saint.slug}
                className="label bg-gold px-7 py-4 text-night transition-colors hover:bg-gold-deep"
              >
                Read the full story →
              </Link>
              <Link
                href="/saint-of-day/archive"
                className="label text-ink-2 underline underline-offset-4 hover:text-gold"
              >
                Browse the calendar
              </Link>
            </div>
          </div>
        </Bleed>
      </section>

      {commemoration.others.length > 0 ? (
        <section className="reveal border-t rule bg-night-2">
          <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
            <h2 className="display-lg">
              Also commemorated on {formatDay(commemoration.month, commemoration.day)}
            </h2>
            <ul className="mt-14 grid gap-10 sm:grid-cols-3">
              {commemoration.others.map((entry, index) => (
                <li key={entry.slug}>
                  <Plate
                    artwork={plateFor(entry)}
                    number={ROMAN[index] ?? String(index + 2)}
                    sizes="(max-width: 640px) 92vw, 28vw"
                    transitionName={otherNames[index]}
                    href={"/saints/" + entry.slug}
                    title={entry.name}
                  />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <nav aria-label="Other days" className="reveal border-t rule">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-5 py-10 sm:px-8">
          {previous ? (
            <Link
              href={"/saint-of-day/" + previous.slug}
              className="label text-ink-2 transition-colors hover:text-gold"
            >
              ← {formatDay(previous.month, previous.day)}
            </Link>
          ) : (
            <span />
          )}
          {isToday ? null : (
            <Link
              href="/saint-of-day"
              className="label text-ink-3 underline underline-offset-4 hover:text-gold"
            >
              Today
            </Link>
          )}
          {next ? (
            <Link
              href={"/saint-of-day/" + next.slug}
              className="label text-ink-2 transition-colors hover:text-gold"
            >
              {formatDay(next.month, next.day)} →
            </Link>
          ) : (
            <span />
          )}
        </div>
      </nav>
    </main>
  );
}
