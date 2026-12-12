import type { Metadata } from "next";
import Link from "next/link";
import { breadcrumbJsonLd, serializeJsonLd, socialMetadata } from "@/lib/seo";

const PATH = "/editorial-policy/feast-calendars";
const TITLE = "Why saint dates and feast calendars differ";
const DESCRIPTION =
  "Understand recurring saint commemorations, liturgical rank, local calendars, and the celebration assigned in a particular year.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  ...socialMetadata({ title: TITLE, description: DESCRIPTION, path: PATH }),
};

const SECTIONS = [
  { id: "commemoration", title: "A commemoration is not always a liturgical feast" },
  { id: "which-calendar", title: "Check which calendar a source is describing" },
  { id: "recurring-date", title: "Keep the recurring date and this year’s observance separate" },
  { id: "featured-saint", title: "How we choose the featured saint" },
];

export default function FeastCalendarsPage() {
  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: TITLE, path: PATH },
            ]),
          ),
        }}
      />

      <section className="candle border-b rule">
        <div className="mx-auto max-w-7xl px-5 pt-16 pb-20 sm:px-8">
          <nav aria-label="Breadcrumb" className="label text-ink-2">
            <Link href="/" prefetch={false} className="hover:text-gold">
              Home
            </Link>
            <span aria-hidden="true"> / </span>
            <span className="text-ink">Feast calendars</span>
          </nav>

          <header className="mt-12 max-w-3xl">
            <p className="label text-gold">Using the directory</p>
            <h1 className="display-xl mt-6">Why saint dates and feast calendars differ</h1>
          </header>

          <nav aria-label="On this page" className="mt-12">
            <h2 className="label text-gold">On this page</h2>
            <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
              {SECTIONS.map((section) => (
                <a
                  key={section.id}
                  href={"#" + section.id}
                  className="label text-ink-2 hover:text-gold"
                >
                  {section.title}
                </a>
              ))}
            </div>
          </nav>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="max-w-3xl">
          <p className="leading-relaxed text-ink-2">
            A biography gives a recurring date associated with a saint. That is useful for finding a
            life to read, but it is not a complete instruction about which Mass your parish
            celebrates. Start with the biography, then check the approved calendar for your
            community and the year concerned.
          </p>

          <section id="commemoration" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <h2 className="display-lg mt-4">A commemoration is not always a liturgical feast</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                Our date label is “Feast,” the everyday word people use for a saint’s anniversary. An
                approved liturgical calendar also specifies a rank: solemnity, feast, memorial, or
                optional memorial. A traditional saint-directory listing does not, by itself,
                establish that rank or require celebration everywhere.
              </p>
              <p>
                <Link
                  href="/saints/mary-magdalene"
                  prefetch={false}
                  className="text-gold underline underline-offset-4"
                >
                  Mary Magdalene’s July 22 celebration
                </Link>{" "}
                was raised from memorial to feast in 2016. The date stayed the same.{" "}
                <a
                  href="https://press.vatican.va/content/salastampa/en/bollettino/pubblico/2016/06/10/160610c.html"
                  className="text-gold underline underline-offset-4"
                >
                  Read the Holy See’s explanation.
                </a>
              </p>
              <p>
                <Link
                  href="/saints/john-paul-ii"
                  prefetch={false}
                  className="text-gold underline underline-offset-4"
                >
                  John Paul II’s October 22 celebration
                </Link>{" "}
                is an optional memorial. His example shows why a saint’s liturgical date need not be
                the anniversary of death.{" "}
                <a
                  href="https://www.usccb.org/prayer-and-worship/liturgical-year-and-calendar/saint-john-paul-ii"
                  className="text-gold underline underline-offset-4"
                >
                  See the USCCB’s liturgical entry.
                </a>
              </p>
            </div>
          </section>

          <section id="which-calendar" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <h2 className="display-lg mt-4">Check which calendar a source is describing</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                The General Roman Calendar and calendars particular to a country, diocese, or
                religious community serve different scopes. A local connection can explain why one
                community gives a saint a prominence absent from a general directory. The{" "}
                <a
                  href="https://www.usccb.org/resources/2026cal.pdf"
                  className="text-gold underline underline-offset-4"
                >
                  USCCB’s 2026 calendar introduction
                </a>{" "}
                directs diocesan calendar makers to add local dedications and particular saints’
                commemorations.
              </p>
              <p>
                For the United States, the{" "}
                <a
                  href="https://www.usccb.org/committees/divine-worship/liturgical-calendar"
                  className="text-gold underline underline-offset-4"
                >
                  USCCB’s annual calendar
                </a>{" "}
                combines the General Roman Calendar with the U.S. proper calendar and identifies
                each day’s celebration and rank. Use the edition for the year concerned rather than
                assuming an older edition reflects later additions.
              </p>
            </div>
          </section>

          <section id="recurring-date" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <h2 className="display-lg mt-4">
              Keep the recurring date and this year’s observance separate
            </h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                The seasonal calendar and other celebrations affect what is observed in a
                particular year. Check the current local calendar or parish notice instead of
                applying an automatic transfer rule to every saint. Older sources may preserve a
                date from an earlier calendar. When sources differ, record their date, edition, and
                geographic or religious scope before deciding that either source is wrong.
              </p>
              <p>
                A date written in another calendar system also needs its calendar identified. A
                Julian date and its civil Gregorian equivalent should not be presented as an
                unexplained pair of competing feast days. Ask which calendar the community follows
                before converting a date.
              </p>
            </div>
          </section>

          <section id="featured-saint" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <h2 className="display-lg mt-4">How we choose the featured saint</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                <Link
                  href="/saint-of-day"
                  prefetch={false}
                  className="text-gold underline underline-offset-4"
                >
                  Saint of the Day
                </Link>{" "}
                features a directory saint whose recorded feast day falls on that date. When more
                than one qualifies, the best-documented life comes first: a saint shown with artwork
                rather than a symbolic placeholder, then the name. Other saints recorded for the date
                remain available as companions to read.
              </p>
              <p>
                A U.S. date can differ from the general calendar: Vincent of Saragossa is listed on
                January 23, Camillus de Lellis on July 18, and Paul of the Cross on October 20 in
                the U.S. calendar. A biography can also describe another documented date without
                treating those calendars as interchangeable.
              </p>
              <p>
                The daily reading follows your local date. On the ten major solemnities
                covered by our guides we feature the solemnity. On other days we show
                the U.S. calendar observance separately when available. If the directory
                has no reviewed feast for today, we feature a saint from a nearby date,
                preferring a companion so you can read a different life each day. We
                label the actual feast date. The birthday finder and archive use the
                nearest recorded feast. These readings do not replace your parish’s
                approved calendar or Mass readings.
              </p>
              <p>
                If you find a discrepancy, send the page URL and the relevant calendar edition or
                diocesan source to{" "}
                <a
                  href="mailto:hello@saintdiscoveryquiz.com?subject=Saint%20calendar%20correction"
                  className="text-gold underline underline-offset-4"
                >
                  hello@saintdiscoveryquiz.com
                </a>
                . A calendar qualification can be as useful as changing the date itself.
              </p>
            </div>
          </section>

          <p className="mt-16 border-t rule pt-10 text-sm leading-relaxed text-ink-3">
            Prepared with AI-assisted source comparison on October 3, 2026. This guide is not an
            official liturgical ruling.
          </p>

          <p className="mt-8">
            <Link
              href="/editorial-policy"
              prefetch={false}
              className="label text-ink-2 hover:text-gold"
            >
              Editorial approach →
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
