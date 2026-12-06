import Link from "next/link";
import { getSaintBySlug } from "@/lib/saints";
import { absoluteUrl, serializeJsonLd } from "@/lib/seo";
import { PATRON_GUIDES, type PatronGuide } from "@/lib/patron-guides";

// The everyday-life guides are editorial: every connection is explained and
// sourced, so the page carries its own citation list rather than a topic list.
export default async function PatronGuideContent({ guide }: { guide: PatronGuide }) {
  const entries = await Promise.all(
    guide.saints.map(async (entry) => ({ ...entry, saint: await getSaintBySlug(entry.slug) })),
  );
  const url = absoluteUrl("/patron-saint-of/" + guide.slug);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: guide.title,
        description: guide.description,
        mainEntityOfPage: url,
        dateModified: guide.reviewedOn,
        author: { "@type": "Organization", name: "Saint Discovery", url: absoluteUrl("/") },
        citation: [
          ...new Set(
            [...guide.saints, ...(guide.context ?? [])].flatMap((entry) =>
              entry.sources.map((source) => source.url),
            ),
          ),
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          {
            "@type": "ListItem",
            position: 2,
            name: "Patron Saints",
            item: absoluteUrl("/patron-saint-of"),
          },
          { "@type": "ListItem", position: 3, name: guide.label, item: url },
        ],
      },
    ],
  };

  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />

      <section className="candle border-b rule">
        <div className="mx-auto max-w-7xl px-5 pt-16 pb-20 sm:px-8">
          <nav aria-label="Breadcrumb" className="label text-ink-2">
            <Link href="/" prefetch={false} className="hover:text-gold">
              Home
            </Link>
            <span aria-hidden="true"> / </span>
            <Link href="/patron-saint-of" prefetch={false} className="hover:text-gold">
              Patron Saints
            </Link>
            <span aria-hidden="true"> / </span>
            <span className="text-ink">{guide.label}</span>
          </nav>

          <header className="mt-12 max-w-3xl">
            <p className="label text-gold">Saints for everyday life</p>
            <h1 className="display-xl mt-6">{guide.title}</h1>
            <p className="mt-8 text-xl leading-relaxed text-ink-2">{guide.introduction}</p>
            <p className="mt-6 max-w-2xl border-l-2 border-gold pl-5 leading-relaxed text-ink-2">
              {guide.distinction}
            </p>
            <p className="label mt-8 text-ink-3">
              By Saint Discovery · Sources checked{" "}
              <time dateTime={guide.reviewedOn}>
                {new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(
                  new Date(guide.reviewedOn + "T00:00:00Z"),
                )}
              </time>
            </p>
          </header>

          <nav aria-label="On this page" className="mt-12 flex flex-wrap gap-x-6 gap-y-2">
            {entries.map((entry) => (
              <a key={entry.slug} href={"#" + entry.slug} className="label text-ink-2 hover:text-gold">
                {entry.saint ? entry.saint.name : entry.slug}
              </a>
            ))}
            <a href="#put-into-practice" className="label text-ink-2 hover:text-gold">
              Put it into practice
            </a>
            <a href="#questions" className="label text-ink-2 hover:text-gold">
              Questions
            </a>
          </nav>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="max-w-3xl">
          {entries.map((entry) => (
            <section key={entry.slug} id={entry.slug} className="mt-16 scroll-mt-24 border-t rule pt-10 first:mt-0">
              <p className="label text-gold">{entry.connection}</p>
              <h2 className="display-lg mt-4">{entry.saint ? entry.saint.name : entry.slug}</h2>
              <p className="mt-4 text-lg text-gold">{entry.relationship}</p>
              <p className="mt-6 leading-relaxed text-ink-2">{entry.explanation}</p>
              <p className="mt-6 leading-relaxed text-ink">
                <strong className="font-medium">Reflect:</strong> {entry.reflection}
              </p>
              <ul className="mt-6 space-y-2 text-sm text-ink-3" aria-label="Sources">
                {entry.sources.map((source) => (
                  <li key={source.url}>
                    Source:{" "}
                    <a className="underline underline-offset-4 hover:text-gold" href={source.url} target="_blank" rel="noopener noreferrer">
                      {source.title}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
              <Link prefetch={false} className="label mt-8 inline-block text-gold hover:text-gold-deep" href={"/saints/" + entry.slug}>
                Read {entry.saint ? entry.saint.name : "the saint"}’s biography →
              </Link>
              {entry.saint?.feast_day ? (
                <p className="label mt-4 text-ink-3">Feast · {entry.saint.feast_day}</p>
              ) : null}
            </section>
          ))}

          {guide.context?.map((section) => (
            <section key={section.title} className="mt-16 border-t rule pt-10">
              <h2 className="display-md">{section.title}</h2>
              <p className="mt-6 leading-relaxed text-ink-2">{section.body}</p>
              {section.sources.map((source) => (
                <p key={source.url} className="mt-4 text-sm text-ink-3">
                  Source:{" "}
                  <a href={source.url} className="underline underline-offset-4 hover:text-gold" target="_blank" rel="noopener noreferrer">
                    {source.title}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </p>
              ))}
            </section>
          ))}

          <section id="put-into-practice" className="mt-20 scroll-mt-24 border-t rule pt-10">
            <h2 className="display-lg">{guide.practice.title}</h2>
            <ol className="mt-8 list-decimal space-y-3 pl-6 leading-relaxed text-ink-2">
              {guide.practice.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <div className="mt-10 border-l-2 border-gold pl-6">
              <h3 className="display-md">A short prayer</h3>
              <p className="mt-4 leading-relaxed text-ink-2">{guide.prayer}</p>
              <p className="label mt-4 text-ink-3">Original prayer written for this guide.</p>
            </div>
          </section>

          <section id="questions" className="mt-20 scroll-mt-24 border-t rule pt-10">
            <h2 className="display-lg">Questions you may have</h2>
            <div className="mt-8 space-y-8">
              {guide.questions.map((item) => (
                <div key={item.question}>
                  <h3 className="display-md">{item.question}</h3>
                  <p className="mt-3 leading-relaxed text-ink-2">{item.answer}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="mt-24 border-t rule pt-12">
          <h2 className="display-md">Explore another guide</h2>
          <div className="mt-6 flex flex-wrap gap-3">
            {PATRON_GUIDES.filter((other) => other.slug !== guide.slug).map((other) => (
              <Link key={other.slug} prefetch={false} href={"/patron-saint-of/" + other.slug} className="border rule px-4 py-2 text-ink-2 transition-colors hover:border-gold hover:text-gold">
                {other.label}
              </Link>
            ))}
          </div>
          <div className="label mt-10 flex flex-wrap gap-x-8 gap-y-3 text-ink-2">
            <Link prefetch={false} href="/patron-saint-of" className="hover:text-gold">
              Browse all patronages
            </Link>
            <Link prefetch={false} href="/saints" className="hover:text-gold">
              Saint directory
            </Link>
            <Link prefetch={false} href="/quiz" className="hover:text-gold">
              Discover a saint with the quiz
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
