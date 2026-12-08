import Link from "next/link";
import type { CalendarDay, Commemoration } from "@/lib/calendar";
import { formatDay } from "@/lib/calendar";
import type { DailySolemnity } from "@/lib/daily-solemnities";
import { solemnityPlate } from "@/lib/daily-solemnities";
import { plateFor, plateNames } from "@/lib/plate";
import type { Saint } from "@/lib/types";
import { Bleed, Plate } from "@/components/Plate";
import { LocalDateNotice } from "@/components/LocalDateNotice";

const ROMAN = ["II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

interface DayViewProps {
  commemoration: Commemoration | null;
  solemnity?: DailySolemnity | null;
  /** Month (0-indexed) and day for the active date when showing a solemnity. */
  date?: { month: number; day: number };
  /** Published saints directly honored on this solemnity (e.g., St. Joseph, Sts. Peter & Paul). */
  relatedSaints?: Saint[];
  /** Other saints commemorated on this date when showing a solemnity. */
  alsoCommemorated?: Saint[];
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
  solemnity = null,
  date,
  relatedSaints = [],
  alsoCommemorated = [],
  previous,
  next,
  requested = null,
  isToday = false,
  todaySlug,
}: DayViewProps) {
  if (solemnity) {
    const activeMonth = date?.month ?? commemoration?.month ?? 0;
    const activeDay = date?.day ?? commemoration?.day ?? 1;
    const label = formatDay(activeMonth, activeDay);
    const artwork = solemnityPlate(solemnity);
    const companionNames = plateNames(alsoCommemorated.map((entry) => entry.slug));

    return (
      <main id="main">
        <section>
          <Bleed
            artwork={artwork}
            priority
            sizes="100vw"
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
                    <span className="text-ink">{label}</span>
                  </>
                )}
              </nav>

              <p className="label text-gold">Solemnity · {label}</p>
              <h1 className="display-hero mt-6 max-w-5xl">{solemnity.title}</h1>
              <p className="label mt-6 text-ink-2">U.S. observance · {solemnity.usStatus}</p>
              <p className="mt-8 max-w-2xl text-xl leading-relaxed text-ink-2">
                {solemnity.summary}
              </p>

              {isToday ? (
                <LocalDateNotice serverSlug={todaySlug ?? ""} />
              ) : null}

              <div className="mt-10 flex flex-wrap items-center gap-6">
                <Link
                  href={"/holy-days/" + solemnity.slug}
                  className="label bg-gold px-7 py-4 text-night transition-colors hover:bg-gold-deep"
                >
                  Read the full guide →
                </Link>
                {relatedSaints.map((related) => (
                  <Link
                    key={related.slug}
                    href={"/saints/" + related.slug}
                    className="label border border-ink/40 px-6 py-4 text-ink transition-colors hover:bg-ink hover:text-night"
                  >
                    {related.name} →
                  </Link>
                ))}
                <Link
                  href="/holy-days"
                  className="label text-ink-2 underline underline-offset-4 hover:text-gold"
                >
                  All 10 holy days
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

        <section className="reveal border-t rule bg-night">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="label text-gold">What the Church celebrates</p>
              <div className="mt-6 space-y-6 text-lg leading-relaxed text-ink-2">
                {solemnity.biography.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
              <p className="mt-8 border-t rule pt-6 text-sm leading-relaxed text-ink-3">
                {solemnity.usObligationDetail}{" "}
                <Link
                  href={"/holy-days/" + solemnity.slug}
                  className="text-gold underline underline-offset-4 hover:text-ink"
                >
                  See 2026–2027 dates, FAQs &amp; sources →
                </Link>
              </p>
            </div>
            <aside className="border rule bg-night-2 p-8 lg:col-span-5">
              <p className="label text-gold">Pause &amp; reflect</p>
              <p className="mt-5 text-lg leading-relaxed text-ink">{solemnity.reflection.question}</p>
              <p className="mt-6 border-t rule pt-6 font-display text-xl italic leading-relaxed text-ink-2">
                {solemnity.reflection.prayer}
              </p>
              <p className="mt-6 text-sm leading-relaxed text-ink-3">
                <strong className="text-ink-2">One step today:</strong> {solemnity.reflection.action}
              </p>
              <p className="mt-4 text-xs text-ink-3">
                Original reflection and prayer written for Saint Discovery.
              </p>
            </aside>
          </div>
        </section>

        {alsoCommemorated.length > 0 ? (
          <section className="reveal border-t rule bg-night-2">
            <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
              <h2 className="display-lg">Also commemorated on {label}</h2>
              <ul className="mt-14 grid gap-10 sm:grid-cols-3">
                {alsoCommemorated.map((entry, index) => (
                  <li key={entry.slug}>
                    <Plate
                      artwork={plateFor(entry)}
                      number={ROMAN[index] ?? String(index + 2)}
                      sizes="(max-width: 640px) 92vw, 28vw"
                      transitionName={companionNames[index]}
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

  if (!commemoration) return null;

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
