import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  DAILY_SOLEMNITIES,
  formatCivilDateLong,
  getSolemnityBySlug,
  solemnityDateForYear,
  solemnityPlate,
} from "@/lib/daily-solemnities";
import { getSaintBySlug } from "@/lib/saints";
import { plateFor, plateNames } from "@/lib/plate";
import { Bleed, Plate } from "@/components/Plate";
import {
  articleJsonLd,
  breadcrumbJsonLd,
  faqPageSchema,
  serializeJsonLd,
  socialMetadata,
} from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return DAILY_SOLEMNITIES.map((item) => ({ slug: item.slug }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const solemnity = getSolemnityBySlug(slug);
  if (!solemnity) return { title: "Holy day not found" };
  const artwork = solemnityPlate(solemnity);
  return {
    title: solemnity.seoTitle,
    description: solemnity.seoDescription,
    keywords: solemnity.keywords,
    ...socialMetadata({
      title: solemnity.seoTitle,
      description: solemnity.seoDescription,
      path: "/holy-days/" + solemnity.slug,
      image: artwork.symbolic ? null : artwork.src,
      imageAlt: artwork.alt,
      type: "article",
    }),
  };
}

export default async function HolyDayDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const solemnity = getSolemnityBySlug(slug);
  if (!solemnity) notFound();

  const path = "/holy-days/" + solemnity.slug;
  const artwork = solemnityPlate(solemnity);
  const date2026 = formatCivilDateLong(solemnityDateForYear(solemnity, 2026));
  const date2027 = formatCivilDateLong(solemnityDateForYear(solemnity, 2027));
  const relatedSaints = (
    await Promise.all(solemnity.relatedSaintSlugs.map((entry) => getSaintBySlug(entry)))
  ).filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
  const relatedPlateNames = plateNames(relatedSaints.map((entry) => entry.slug));
  const otherSolemnities = DAILY_SOLEMNITIES.filter((item) => item.slug !== solemnity.slug).slice(
    0,
    4,
  );

  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd([
            articleJsonLd({
              headline: solemnity.seoTitle,
              description: solemnity.seoDescription,
              path,
              image: artwork.symbolic ? null : artwork.src,
              dateModified: solemnity.reviewedOn,
              about: solemnity.title,
              aboutType: "Thing",
              citations: solemnity.sources.map((source) => source.url),
            }),
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Holy days & solemnities", path: "/holy-days" },
              { name: solemnity.shortTitle, path },
            ]),
            faqPageSchema(solemnity.faqs),
          ]),
        }}
      />

      <section>
        <Bleed artwork={artwork} priority sizes="100vw" className="min-h-[68vh]">
          <div className="mx-auto flex min-h-[68vh] max-w-7xl flex-col justify-end px-5 pt-16 pb-20 sm:px-8">
            <nav aria-label="Breadcrumb" className="label mb-12 text-ink-2">
              <Link href="/" className="hover:text-gold">
                Home
              </Link>
              <span aria-hidden="true"> / </span>
              <Link href="/holy-days" className="hover:text-gold">
                Holy days
              </Link>
              <span aria-hidden="true"> / </span>
              <span className="text-ink">{solemnity.shortTitle}</span>
            </nav>

            <p className="label text-gold">Catholic solemnity</p>
            <h1 className="display-hero mt-6 max-w-5xl">{solemnity.title}</h1>
            <p className="mt-8 max-w-2xl text-xl leading-relaxed text-ink-2">
              {solemnity.summary}
            </p>
          </div>
        </Bleed>
      </section>

      <section className="border-t rule bg-night-2">
        <dl className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          <div>
            <dt className="label text-gold">Traditional date</dt>
            <dd className="mt-2 text-ink">{solemnity.dateRule.traditionalDate}</dd>
          </div>
          <div>
            <dt className="label text-gold">2026 U.S. celebration</dt>
            <dd className="mt-2 text-ink">{date2026}</dd>
          </div>
          <div>
            <dt className="label text-gold">2027 U.S. celebration</dt>
            <dd className="mt-2 text-ink">{date2027}</dd>
          </div>
          <div>
            <dt className="label text-gold">U.S. status</dt>
            <dd className="mt-2 text-ink">{solemnity.usStatus}</dd>
          </div>
        </dl>
      </section>

      <article className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="space-y-16 lg:col-span-8">
            <section id="meaning">
              <h2 className="display-md text-gold">What the Church celebrates</h2>
              <div className="mt-6 space-y-6 text-lg leading-relaxed text-ink-2">
                {solemnity.biography.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </section>

            <section id="us-observance" className="border rule bg-night-2 p-8">
              <h2 className="display-md text-gold">U.S. observance &amp; obligation</h2>
              <p className="mt-5 text-lg leading-relaxed text-ink-2">
                {solemnity.usObligationDetail}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-ink-3">
                On the day this solemnity occurs in the U.S. calendar, it appears in place of the
                regular Saint of the Day on{" "}
                <Link
                  href="/saint-of-day"
                  className="text-gold underline underline-offset-4 hover:text-ink"
                >
                  Saint Discovery’s daily page
                </Link>
                . Always check your parish bulletin for local Mass times and diocesan observance.{" "}
                <Link
                  href="/editorial-policy/feast-calendars"
                  className="underline underline-offset-4 hover:text-gold"
                >
                  Why calendar dates can differ
                </Link>
                .
              </p>
            </section>

            {relatedSaints.length > 0 ? (
              <section aria-labelledby="related-saints-title">
                <h2 id="related-saints-title" className="display-md text-gold">
                  Saints honored on this solemnity
                </h2>
                <ul className="mt-8 grid gap-10 sm:grid-cols-2">
                  {relatedSaints.map((saint, index) => (
                    <li key={saint.slug}>
                      <Plate
                        artwork={plateFor(saint)}
                        sizes="(max-width: 640px) 92vw, 32vw"
                        transitionName={relatedPlateNames[index]}
                        href={"/saints/" + saint.slug}
                        title={saint.name}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section id="questions" className="border-t rule pt-14">
              <h2 className="display-md text-gold">Frequently asked questions</h2>
              <dl className="mt-8 space-y-8">
                {solemnity.faqs.map((faq) => (
                  <div key={faq.question}>
                    <dt className="font-display text-2xl text-ink">{faq.question}</dt>
                    <dd className="mt-3 leading-relaxed text-ink-2">{faq.answer}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section id="sources" className="border-t rule pt-12">
              <h2 className="label text-gold">Sources and further reading</h2>
              <ul className="mt-4 space-y-3 text-ink-2">
                {solemnity.sources.map((source) => (
                  <li key={source.url}>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-4 hover:text-gold"
                    >
                      {source.title} ↗
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-ink-3">
                Reviewed on <time dateTime={solemnity.reviewedOn}>{solemnity.reviewedOn}</time>.{" "}
                <Link
                  href="/editorial-policy"
                  className="underline underline-offset-4 hover:text-gold"
                >
                  Editorial approach
                </Link>
              </p>
            </section>
          </div>

          <aside className="space-y-8 lg:col-span-4">
            <div className="border rule bg-night-2 p-8">
              <p className="label text-gold">Reflection &amp; prayer</p>
              <p className="mt-5 text-lg leading-relaxed text-ink">
                {solemnity.reflection.question}
              </p>
              <p className="mt-6 border-t rule pt-6 font-display text-xl italic leading-relaxed text-ink-2">
                {solemnity.reflection.prayer}
              </p>
              <p className="mt-6 text-sm leading-relaxed text-ink-3">
                <strong className="text-ink-2">One simple action:</strong>{" "}
                {solemnity.reflection.action}
              </p>
              <p className="mt-4 text-xs text-ink-3">
                Original reflection and prayer written for Saint Discovery.
              </p>
            </div>

            <div className="border rule bg-night-2 p-8">
              <p className="label text-gold">More major solemnities</p>
              <ul className="mt-5 space-y-4">
                {otherSolemnities.map((item) => (
                  <li key={item.slug} className="border-t rule pt-4 first:border-t-0 first:pt-0">
                    <Link
                      href={"/holy-days/" + item.slug}
                      className="group block"
                    >
                      <span className="font-display text-lg text-ink transition-colors group-hover:text-gold">
                        {item.title}
                      </span>
                      <span className="mt-1 block text-xs text-ink-3">
                        {item.dateRule.traditionalDate} · {item.usStatus}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href="/holy-days"
                className="label mt-6 inline-block text-gold underline underline-offset-4 hover:text-ink"
              >
                See all 10 holy days →
              </Link>
            </div>
          </aside>
        </div>

        <div className="mt-20 flex flex-wrap items-center gap-6 border-t rule pt-12">
          <Link
            href="/holy-days"
            className="label bg-gold px-7 py-4 text-night transition-colors hover:bg-gold-deep"
          >
            All 10 Holy Days
          </Link>
          <Link
            href="/saint-of-day"
            className="label border border-ink/40 px-6 py-4 text-ink transition-colors hover:bg-ink hover:text-night"
          >
            Saint of the Day
          </Link>
          <Link
            href="/quiz"
            className="label text-ink-2 underline underline-offset-4 hover:text-gold"
          >
            Take the saint quiz →
          </Link>
        </div>
      </article>
    </main>
  );
}
