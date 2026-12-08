import type { Metadata } from "next";
import Link from "next/link";
import { getSaintBySlug } from "@/lib/saints";
import { plateFor } from "@/lib/plate";
import {
  DAILY_SOLEMNITIES,
  formatCivilDateLong,
  solemnityDateForYear,
} from "@/lib/daily-solemnities";
import {
  SHARE_FALLBACK_SAINT,
  absoluteUrl,
  breadcrumbJsonLd,
  collectionJsonLd,
  faqPageSchema,
  serializeJsonLd,
  socialMetadata,
} from "@/lib/seo";

const PATH = "/holy-days";
const TITLE = "Catholic Holy Days of Obligation (2026–2027)";
const DESCRIPTION =
  "Guide to the 10 universal Catholic holy days and solemnities, with 2026–2027 U.S. dates, transfer rules, meanings, and primary Church sources.";

const HUB_FAQS = [
  {
    question: "How many Holy Days of Obligation are there in the United States?",
    answer:
      "The Code of Canon Law names ten universal holy days, and the U.S. bishops observe six of them as Holy Days of Obligation: Mary Mother of God (Jan 1), Ascension, Assumption (Aug 15), All Saints’ Day (Nov 1), Immaculate Conception (Dec 8), and Christmas (Dec 25). Epiphany and Corpus Christi are transferred to Sunday, and St. Joseph and Sts. Peter and Paul are celebrated as solemnities without obligation.",
  },
  {
    question: "What happens when a Holy Day of Obligation falls on a Saturday or Monday in the U.S.?",
    answer:
      "For January 1 (Mary, Mother of God), August 15 (Assumption), and November 1 (All Saints’ Day), the U.S. bishops lift the precept to attend Mass whenever the feast falls on a Saturday or a Monday. December 8 (Immaculate Conception) and December 25 (Christmas) remain obligatory regardless of the day of the week.",
  },
  {
    question: "Why do Epiphany, Ascension, and Corpus Christi move to Sunday in most U.S. dioceses?",
    answer:
      "With approval from the Holy See, the U.S. bishops transferred Epiphany to the Sunday between January 2 and January 8, Corpus Christi to the Sunday after Trinity Sunday, and — in most ecclesiastical provinces — the Ascension to the Seventh Sunday of Easter so more Catholics can celebrate these solemnities at Sunday Mass.",
  },
];

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getSaintBySlug(SHARE_FALLBACK_SAINT);
  const artwork = hero ? plateFor(hero) : null;
  return {
    title: TITLE,
    description: DESCRIPTION,
    keywords: [
      "catholic holy days of obligation",
      "holy days of obligation 2026",
      "holy days of obligation 2027",
      "catholic solemnities list",
      "us catholic holy days of obligation",
    ],
    ...socialMetadata({
      title: TITLE,
      description: DESCRIPTION,
      path: PATH,
      image: artwork?.src ?? null,
      imageAlt: artwork?.alt ?? null,
    }),
  };
}

export default function HolyDaysPage() {
  const rows = DAILY_SOLEMNITIES.map((solemnity) => ({
    solemnity,
    date2026: formatCivilDateLong(solemnityDateForYear(solemnity, 2026)),
    date2027: formatCivilDateLong(solemnityDateForYear(solemnity, 2027)),
  }));

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: TITLE,
    url: absoluteUrl(PATH),
    numberOfItems: DAILY_SOLEMNITIES.length,
    itemListElement: DAILY_SOLEMNITIES.map((solemnity, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: solemnity.title,
      url: absoluteUrl("/holy-days/" + solemnity.slug),
    })),
  };

  return (
    <main id="main" className="candle">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd([
            collectionJsonLd({ name: TITLE, description: DESCRIPTION, path: PATH }),
            itemListJsonLd,
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Holy days & solemnities", path: PATH },
            ]),
            faqPageSchema(HUB_FAQS),
          ]),
        }}
      />

      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <nav aria-label="Breadcrumb" className="label text-ink-3">
          <Link href="/" className="hover:text-gold">
            Home
          </Link>
          <span aria-hidden="true"> / </span>
          <span className="text-ink-2">Holy days &amp; solemnities</span>
        </nav>

        <header className="mt-14 max-w-3xl">
          <p className="label text-gold">Catholic liturgical calendar</p>
          <h1 className="display-xl mt-6">
            Catholic Holy Days of Obligation &amp; Major Solemnities
          </h1>
          <p className="mt-8 text-xl leading-relaxed text-ink-2">
            Canon law names ten universal holy days in the Latin Catholic Church. On the days these
            solemnities occur in the U.S. liturgical calendar, they take the place of the{" "}
            <Link
              href="/saint-of-day"
              className="text-gold underline underline-offset-4 hover:text-ink"
            >
              Saint of the Day
            </Link>{" "}
            across Saint Discovery.
          </p>
        </header>

        <section aria-labelledby="holy-days-table" className="mt-16">
          <h2 id="holy-days-table" className="display-md text-gold">
            The 10 universal holy days
          </h2>
          <div className="mt-6 overflow-x-auto border rule bg-night-2">
            <table className="w-full border-collapse text-left text-sm text-ink-2">
              <thead>
                <tr className="border-b rule text-ink">
                  <th className="label px-5 py-4">Feast day</th>
                  <th className="label px-5 py-4">Traditional date</th>
                  <th className="label px-5 py-4">2026 (U.S.)</th>
                  <th className="label px-5 py-4">2027 (U.S.)</th>
                  <th className="label px-5 py-4">U.S. status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ solemnity, date2026, date2027 }) => (
                  <tr key={solemnity.slug} className="border-b rule last:border-b-0">
                    <td className="px-5 py-4 font-medium text-ink">
                      <Link
                        href={"/holy-days/" + solemnity.slug}
                        className="text-gold underline-offset-4 hover:underline"
                      >
                        {solemnity.title}
                      </Link>
                    </td>
                    <td className="px-5 py-4">{solemnity.dateRule.traditionalDate}</td>
                    <td className="px-5 py-4">{date2026}</td>
                    <td className="px-5 py-4">{date2027}</td>
                    <td className="px-5 py-4">{solemnity.usStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="explore-solemnities" className="mt-20">
          <h2 id="explore-solemnities" className="display-md text-gold">
            Explore each solemnity
          </h2>
          <ul className="mt-8 grid gap-6 md:grid-cols-2">
            {rows.map(({ solemnity, date2026 }) => (
              <li key={solemnity.slug}>
                <Link
                  href={"/holy-days/" + solemnity.slug}
                  className="group block h-full border rule bg-night-2 p-7 transition-colors hover:border-gold/50"
                >
                  <p className="label text-gold">{solemnity.dateRule.traditionalDate}</p>
                  <h3 className="mt-3 font-display text-2xl text-ink transition-colors group-hover:text-gold">
                    {solemnity.title}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-ink-2">{solemnity.summary}</p>
                  <p className="label mt-5 text-ink-3">
                    2026 U.S. · {date2026} · {solemnity.usStatus}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="questions" aria-labelledby="faq-heading" className="mt-20 max-w-3xl border-t rule pt-16">
          <h2 id="faq-heading" className="display-md text-gold">
            Frequently asked questions
          </h2>
          <dl className="mt-8 space-y-8">
            {HUB_FAQS.map((faq) => (
              <div key={faq.question}>
                <dt className="font-display text-2xl text-ink">{faq.question}</dt>
                <dd className="mt-3 leading-relaxed text-ink-2">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="sources" className="mt-16 max-w-3xl border-t rule pt-12">
          <h2 className="label text-gold">Sources &amp; calendar notes</h2>
          <ul className="mt-4 space-y-2 text-sm text-ink-2">
            <li>
              <a
                href="https://www.usccb.org/beliefs-and-teachings/what-we-believe/canon-law/complementary-norms/canon-1246"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-gold"
              >
                USCCB: Complementary Norms on Holy Days of Obligation (Canon 1246) ↗
              </a>
            </li>
            <li>
              <a
                href="https://www.usccb.org/committees/divine-worship/liturgical-calendar"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-gold"
              >
                USCCB: Liturgical Calendar for the Dioceses of the United States ↗
              </a>
            </li>
          </ul>
          <p className="mt-4 text-sm text-ink-3">
            Ecclesiastical provinces and dioceses can differ on transferred feasts (especially the
            Ascension).{" "}
            <Link
              href="/editorial-policy/feast-calendars"
              className="underline underline-offset-4 hover:text-gold"
            >
              Why feast dates can differ
            </Link>
            .
          </p>
        </section>

        <div className="mt-16 flex flex-wrap items-center gap-6 border-t rule pt-12">
          <Link
            href="/saint-of-day"
            className="label bg-gold px-7 py-4 text-night transition-colors hover:bg-gold-deep"
          >
            View Saint of the Day →
          </Link>
          <Link
            href="/saint-of-day/archive"
            className="label border border-ink/40 px-6 py-4 text-ink transition-colors hover:bg-ink hover:text-night"
          >
            Browse the full calendar
          </Link>
        </div>
      </div>
    </main>
  );
}
