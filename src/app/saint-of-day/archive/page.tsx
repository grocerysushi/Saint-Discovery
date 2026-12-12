import type { Metadata } from "next";
import Link from "next/link";
import { getAllSaints, getSaintBySlug } from "@/lib/saints";
import { MONTHS, commemorationDays } from "@/lib/calendar";
import { fixedSolemnityForDay } from "@/lib/daily-solemnities";
import { plateFor } from "@/lib/plate";
import {
  SHARE_FALLBACK_SAINT,
  breadcrumbJsonLd,
  collectionJsonLd,
  serializeJsonLd,
  socialMetadata,
} from "@/lib/seo";

const PATH = "/saint-of-day/archive";
const TITLE = "Saint of the day archive";
const DESCRIPTION =
  "Every day of the year that carries a reviewed feast day or major solemnity in the Saint Discovery catalogue, with a link to the life or mystery it commemorates.";

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getSaintBySlug(SHARE_FALLBACK_SAINT);
  const artwork = hero ? plateFor(hero) : null;
  return {
    title: TITLE,
    description: DESCRIPTION,
    ...socialMetadata({
      title: TITLE,
      description: DESCRIPTION,
      path: PATH,
      image: artwork?.src ?? null,
      imageAlt: artwork?.alt ?? null,
    }),
  };
}

export default async function ArchivePage() {
  const saints = await getAllSaints();
  const days = commemorationDays(saints);
  const months = MONTHS.map((name, index) => ({
    name,
    days: days.filter((day) => day.month === index),
  })).filter((month) => month.days.length > 0);

  return (
    <main id="main" className="candle">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd([
            collectionJsonLd({ name: TITLE, description: DESCRIPTION, path: PATH }),
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Saint of the day", path: "/saint-of-day" },
              { name: TITLE, path: PATH },
            ]),
          ]),
        }}
      />

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <nav aria-label="Breadcrumb" className="label text-ink-3">
          <Link href="/" className="hover:text-gold">
            Home
          </Link>
          <span aria-hidden="true"> / </span>
          <Link href="/saint-of-day" className="hover:text-gold">
            Saint of the day
          </Link>
          <span aria-hidden="true"> / </span>
          <span className="text-ink-2">Archive</span>
        </nav>

        <header className="mt-9">
          <p className="label text-gold">Saint of the day</p>
          <h1 className="display-xl mt-6">Feast day calendar</h1>
          <p className="mt-8 max-w-2xl text-xl leading-relaxed text-ink-2">
            {days.length} days of the year carry a reviewed feast day in this catalogue. On the ten
            major Catholic solemnities (including movable U.S. Sundays), the solemnity takes the
            place of the Saint of the Day.
          </p>
          <Link className="story-link mt-4" href="/birthday-saint">Find a saint for your birthday →</Link>
          <p className="mt-6">
            <Link
              href="/holy-days"
              className="label inline-block border border-gold/50 px-6 py-3 text-gold transition-colors hover:bg-gold hover:text-night"
            >
              See all 10 Holy Days &amp; Solemnities →
            </Link>
          </p>
        </header>

        <nav aria-label="Jump to month" className="months" id="months">
          {months.map(({ name }) => (
            <a key={name} href={"#" + name.toLowerCase()} aria-label={name}>
              {name.slice(0, 3)}
            </a>
          ))}
        </nav>

        <div className="calendar-grid mt-10 grid gap-x-12 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
          {months.map((month) => (
            <section key={month.name} id={month.name.toLowerCase()}>
              <div className="flex items-baseline justify-between">
                <h2 className="display-md text-gold">{month.name}</h2>
                <a href="#months" className="text-sm font-ui text-ink-3 hover:text-gold">Months ↑</a>
              </div>
              <ol className="mt-6 border-t rule">
                {month.days.map((day) => {
                  const solemnity = fixedSolemnityForDay(day.month, day.day);
                  return (
                    <li key={day.slug} className="border-b rule">
                      {/* Prefetching is off: 309 day links would otherwise queue 309 route requests. */}
                      <Link
                        href={"/saint-of-day/" + day.slug}
                        prefetch={false}
                        className="group flex items-baseline gap-4 py-3"
                      >
                        <span className="label w-7 shrink-0 text-ink-3 transition-colors group-hover:text-gold">
                          {day.day}
                        </span>
                        <span className="text-ink-2 transition-colors group-hover:text-ink">
                          {solemnity ? solemnity.shortTitle : day.saints[0].name}
                        </span>
                        {solemnity ? (
                          <span className="label ml-auto shrink-0 text-gold">Solemnity</span>
                        ) : day.saints.length > 1 ? (
                          <span className="label ml-auto shrink-0 text-gold">
                            +{day.saints.length - 1}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
