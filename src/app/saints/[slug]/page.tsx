import { QUIZ_QUESTIONS } from "@/lib/quiz";
import { Support } from "@/components/Support";
import type { Metadata } from "next";
import Link from "next/link";
import { SaveSaint } from "@/components/SavedSaints";
import { notFound, permanentRedirect } from "next/navigation";
import { getAllSaints, getAllSaintSlugs, getSaintBySlug, getRelatedSaints } from "@/lib/saints";
import { canonicalSaintSlug, getBiographyReview } from "@/lib/saint-reviews";
import { getPatronLinksForSaint, titleCaseLabel } from "@/lib/patronage";
import { plateFor, plateNames } from "@/lib/plate";
import { Portrait, Plate } from "@/components/Plate";
import type { Saint } from "@/lib/types";
import {
  articleJsonLd,
  breadcrumbJsonLd,
  clampDescription,
  serializeJsonLd,
  socialMetadata,
} from "@/lib/seo";

interface PageProps {
  params: Promise<{ slug: string }>;
}

/**
 * Every biography is built ahead of time now that search traffic is the point.
 * The catalogue is bundled with the app, so this costs no data fetching.
 */
export function generateStaticParams() {
  return getAllSaintSlugs().map((slug) => ({ slug }));
}

function saintDescription(saint: Saint): string {
  return clampDescription(
    saint.searchDescription ?? saint.heroSummary ?? saint.description ?? saint.name,
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const saint = await getSaintBySlug(slug);
  if (!saint) return { title: "Saint not found" };
  const description = saintDescription(saint);
  const artwork = plateFor(saint);
  return {
    title: saint.name,
    description,
    ...socialMetadata({
      title: saint.name,
      description,
      path: "/saints/" + saint.slug,
      image: artwork.src,
      imageAlt: artwork.alt,
      type: "article",
    }),
  };
}

function wordCount(value: string): number {
  return value.split(/\s+/).filter(Boolean).length;
}

export default async function SaintPage({ params }: PageProps) {
  const { slug } = await params;
  const saint = await getSaintBySlug(slug);
  if (!saint) notFound();
  if (canonicalSaintSlug(slug) !== saint.slug) {
    permanentRedirect("/saints/" + encodeURIComponent(saint.slug));
  }

  const review = getBiographyReview(saint.slug);
  const biography = review?.biography ?? (saint.description ? [saint.description] : []);
  const sources = review?.sources ?? [];
  const all = await getAllSaints();

  const quotes =
    saint.devotionQuotes && saint.devotionQuotes.length > 0
      ? saint.devotionQuotes.map((quote) => ({
          text: quote.text,
          attribution:
            quote.work +
            " · " +
            quote.translation +
            (/public domain/i.test(quote.translation) ? "" : " (public domain)"),
        }))
      : (saint.quotes ?? []).map((text) => ({ text, attribution: null }));

  const prayer = saint.devotionPrayer ?? null;
  const symbols = saint.symbols ?? [];
  const feastCustoms = saint.feastCustoms ?? [];
  const places = saint.places ?? [];
  const prompts = saint.reflectionPrompts ?? [];
  const patronages = saint.patronages ?? [];
  // The directory entries this life is recorded in, so a reader can follow the
  // patronage sideways as well as down to the biography.
  const patronLinks = getPatronLinksForSaint(saint.slug);

  const lived = [saint.dates, saint.origin].filter(Boolean).join(" — ");
  const minutes = Math.max(1, Math.ceil(wordCount(biography.join(" ")) / 200));

  const documentedRelated = saint.relatedSaints ?? [];
  const candidates: { saint: Saint; reason: string | null }[] =
    documentedRelated.length > 0
      ? documentedRelated
          .map((link) => ({
            saint: all.find((entry) => entry.slug === link.slug) ?? null,
            reason: link.reason,
          }))
          .filter((entry): entry is { saint: Saint; reason: string } => entry.saint !== null)
      : getRelatedSaints(saint, all, 3).map((entry) => ({ saint: entry, reason: null }));

  // A life never links to itself, and a plate may carry only one shared-element
  // name, so repeats are dropped before the names are handed out.
  const related = candidates
    .filter((entry) => entry.saint.slug !== saint.slug)
    .filter(
      (entry, index, list) =>
        list.findIndex((other) => other.saint.slug === entry.saint.slug) === index,
    )
    .slice(0, 3);
  const [mainPlateName, ...relatedPlateNames] = plateNames([
    saint.slug,
    ...related.map((entry) => entry.saint.slug),
  ]);

  const toc = [
    saint.whyWeTurn ? { id: "why-we-turn", label: "Why we turn to them" } : null,
    biography.length > 0 ? { id: "biography", label: "Biography" } : null,
    quotes.length > 0 ? { id: "own-words", label: "In their own words" } : null,
    prayer || saint.prayer ? { id: "prayer", label: "Prayer" } : null,
    symbols.length > 0 ? { id: "symbols", label: "Symbols in art" } : null,
    feastCustoms.length > 0 ? { id: "feast", label: "Celebrating the feast" } : null,
    places.length > 0 ? { id: "places", label: "Places to visit" } : null,
    saint.confirmationNote ? { id: "confirmation", label: "For Confirmation" } : null,
    prompts.length > 0 ? { id: "reflection", label: "Reflect" } : null,
    sources.length > 0 ? { id: "sources", label: "Sources" } : null,
    patronLinks.length > 0 ? { id: "patronages", label: "Patronages" } : null,
  ].filter((entry): entry is { id: string; label: string } => entry !== null);

  const artwork = plateFor(saint);
  const description = saintDescription(saint);

  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd([
            articleJsonLd({
              headline: saint.name,
              description,
              path: "/saints/" + saint.slug,
              image: artwork.symbolic ? null : artwork.src,
              dateModified: review?.reviewed_on ?? null,
              about: saint.name,
            }),
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: saint.name, path: "/saints/" + saint.slug },
            ]),
          ]),
        }}
      />

      {/* Portrait and introduction */}
      <section>
        <Portrait
          artwork={artwork}
          transitionName={mainPlateName}
        >
          <div className="portrait-text">
            <nav aria-label="Breadcrumb" className="label mb-7 text-ink-2">
              <Link href="/" className="hover:text-gold">
                Home
              </Link>
              <span aria-hidden="true"> / </span>
              <Link href="/saints" prefetch={false} className="hover:text-gold">Saints</Link>
              <span aria-hidden="true"> / </span>
              <span className="text-ink">{saint.name}</span>
            </nav>

            <header>
              <p className="label text-gold">Catholic saint biography</p>
              <h1 className="display-hero mt-6 max-w-5xl">{saint.name}</h1>

              {saint.kind === "orthodox-saint" ? (
                <p className="mt-6 max-w-2xl border-l-2 border-gold pl-4 text-ink-2">
                  Venerated in Orthodox Christianity.
                </p>
              ) : null}
              {saint.kind === "unresolved" ? (
                <p className="mt-6 max-w-2xl border-l-2 border-rubric pl-4 text-ink-2">
                  This identity could not be established from reliable sources. Its earlier
                  biographical claims have been withdrawn.
                </p>
              ) : null}

              <p className="mt-8 max-w-2xl text-xl leading-relaxed text-ink-2">
                {saint.heroSummary ?? biography[0] ?? ""}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-5">
                {biography.length > 0 && <a className="action" href="#biography">Read biography · {minutes} min</a>}
                <SaveSaint slug={saint.slug} name={saint.name} />
              </div>
            </header>
          </div>
        </Portrait>
      </section>

      {/* At a glance */}
      <section className="border-t rule bg-night-2">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
          <dl className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {saint.feast_day ? (
              <div>
                <dt className="label text-gold">Feast</dt>
                <dd className="mt-2 text-ink">{saint.feast_day}</dd>
              </div>
            ) : null}
            {/* patron_of is the display string; patronages holds slug-style
                tokens, so it is only a fallback for a saint with no patron_of. */}
            {saint.patron_of || patronages.length > 0 ? (
              <div>
                <dt className="label text-gold">Patron of</dt>
                <dd className="mt-2 text-ink">
                  {saint.patron_of || patronages.join(" · ")}
                </dd>
              </div>
            ) : null}
            {lived ? (
              <div>
                <dt className="label text-gold">Lived</dt>
                <dd className="mt-2 text-ink">{lived}</dd>
              </div>
            ) : null}
            {symbols.length > 0 ? (
              <div>
                <dt className="label text-gold">Symbols</dt>
                <dd className="mt-2 text-ink">
                  {symbols.map((entry) => entry.symbol).join(" · ")}
                </dd>
              </div>
            ) : null}
          </dl>

          {review?.feast_note ? (
            <p className="mt-10 max-w-2xl border-t rule pt-6 text-sm leading-relaxed text-ink-3">
              {review.feast_note}
            </p>
          ) : null}
        </div>
      </section>

      {/* Body */}
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <nav aria-label="On this page" className="lg:sticky lg:top-24">
              <p className="label text-gold">On this page</p>
              <ul className="mt-4 space-y-2 border-t rule pt-4">
                {toc.map((entry) => (
                  <li key={entry.id}>
                    <a
                      href={"#" + entry.id}
                      className="text-sm text-ink-2 underline-offset-4 hover:text-gold hover:underline"
                    >
                      {entry.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <article className="lg:col-span-9">
            {saint.whyWeTurn ? (
              <section id="why-we-turn" className="scroll-mt-24">
                <h2 className="display-lg">Why we turn to {saint.name}</h2>
                <p className="mt-6 max-w-2xl text-xl leading-relaxed text-ink-2">
                  {saint.whyWeTurn}
                </p>
              </section>
            ) : null}

            {biography.length > 0 ? (
              <section id="biography" className="mt-20 scroll-mt-24">
                <h2 className="display-lg">Biography</h2>
                <div className="prose-editorial mt-8 max-w-2xl">
                  {biography.map((paragraph, index) => (
                    <p key={index} className={index === 0 ? "drop-cap" : undefined}>
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ) : null}

            {quotes.length > 0 ? (
              <section id="own-words" className="mt-20 scroll-mt-24">
                <h2 className="display-lg">In their own words</h2>
                <ul className="mt-8 max-w-2xl space-y-8">
                  {quotes.map((quote, index) => (
                    <li key={index} className="border-l-2 border-gold pl-5">
                      <p className="font-display text-2xl leading-snug text-ink sm:text-3xl">
                        {quote.text}
                      </p>
                      {quote.attribution ? (
                        <p className="label mt-3 text-ink-3">{quote.attribution}</p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {prayer || saint.prayer ? (
              <section id="prayer" className="mt-20 scroll-mt-24">
                <h2 className="display-lg">A prayer with {saint.name}</h2>
                <div className="mt-8 max-w-2xl border-t rule pt-8">
                  <p className="font-display text-2xl leading-relaxed text-ink sm:text-3xl">
                    {prayer ? prayer.text : saint.prayer}
                  </p>
                  <p className="label mt-6 text-ink-3">
                    {prayer
                      ? prayer.kind === "traditional"
                        ? "Traditional prayer · " + prayer.source
                        : "An original prayer by Saint Discovery"
                      : "Recorded with this biography"}
                  </p>
                </div>
              </section>
            ) : null}

            {symbols.length > 0 ? (
              <section id="symbols" className="mt-20 scroll-mt-24">
                <h2 className="display-lg">Symbols in art</h2>
                <dl className="mt-8 max-w-2xl space-y-5">
                  {symbols.map((entry) => (
                    <div key={entry.symbol} className="border-t rule pt-4">
                      <dt className="font-display text-2xl text-ink">{entry.symbol}</dt>
                      <dd className="mt-1 text-ink-2">{entry.meaning}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ) : null}

            {feastCustoms.length > 0 ? (
              <section id="feast" className="mt-20 scroll-mt-24">
                <h2 className="display-lg">
                  Celebrating the feast{saint.feast_day ? " · " + saint.feast_day : ""}
                </h2>
                <ul className="mt-8 max-w-2xl space-y-3">
                  {feastCustoms.map((custom, index) => (
                    <li key={index} className="border-t rule pt-3 text-ink-2">
                      {custom}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {places.length > 0 ? (
              <section id="places" className="mt-20 scroll-mt-24">
                <h2 className="display-lg">Places to visit</h2>
                <ul className="mt-8 max-w-2xl space-y-3">
                  {places.map((place) => (
                    <li key={place.name} className="border-t rule pt-3">
                      <a
                        href={place.url}
                        className="text-ink-2 underline underline-offset-4 hover:text-gold"
                        rel="noreferrer"
                      >
                        {place.name}
                        {place.city ? " · " + place.city : ""} <span aria-hidden="true">↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {saint.confirmationNote ? (
              <section id="confirmation" className="mt-20 scroll-mt-24">
                <h2 className="display-lg">For Confirmation</h2>
                <p className="mt-6 max-w-2xl text-ink-2">{saint.confirmationNote}</p>
              </section>
            ) : null}

            {prompts.length > 0 ? (
              <section id="reflection" className="mt-20 scroll-mt-24">
                <h2 className="display-lg">Reflect</h2>
                <ul className="mt-8 max-w-2xl space-y-4">
                  {prompts.map((prompt, index) => (
                    <li key={index} className="border-l-2 border-rubric pl-5 text-lg text-ink-2">
                      {prompt}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 text-sm text-ink-3">
                  These are reflection prompts from Saint Discovery, not quotations from the saint.
                </p>
              </section>
            ) : null}

            {sources.length > 0 ? (
              <section id="sources" className="mt-20 scroll-mt-24">
                <h2 className="display-lg">Sources and further reading</h2>
                <ul className="mt-8 max-w-2xl space-y-3">
                  {sources.map((source) => (
                    <li key={source.url} className="border-t rule pt-3">
                      <a
                        href={source.url}
                        className="text-ink-2 underline underline-offset-4 hover:text-gold"
                        rel="noreferrer"
                      >
                        {source.title} <span aria-hidden="true">↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="mt-8 max-w-2xl text-sm leading-relaxed text-ink-3">
                  A source list helps you check an account; it does not establish that every claim is
                  certain. Follow the biography&rsquo;s qualifications about historical evidence, traditions
                  and feast calendars.
                </p>
                {review ? (
                  <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-3">
                    {review.status === "source-reviewed"
                      ? "Biography source comparison recorded"
                      : "Identity investigated"}{" "}
                    on <time dateTime={review.reviewed_on}>{review.reviewed_on}</time>. This is an
                    AI-assisted comparison, not independent human or ecclesiastical approval.
                  </p>
                ) : null}
                <p className="mt-4 text-sm text-ink-3">
                  <a
                    href={"mailto:hello@saintdiscoveryquiz.com?subject=" + encodeURIComponent("Correction: " + saint.name)}
                    className="underline underline-offset-4 hover:text-gold"
                  >
                    Suggest a correction to this biography
                  </a>
                </p>
              </section>
            ) : null}
            {patronLinks.length > 0 ? (
              <section id="patronages" className="mt-20 scroll-mt-24">
                <h2 className="display-lg">Patronages</h2>
                <p className="mt-6 max-w-2xl leading-relaxed text-ink-2">
                  {saint.name} is recorded in the patron directory under the following. Each entry
                  opens the patronage page, which lists every saint the directory connects with it.
                </p>
                <ul className="mt-8 flex max-w-2xl flex-wrap gap-3">
                  {patronLinks.map((link) => (
                    <li key={link.slug}>
                      <Link
                        href={"/patron-saint-of/" + link.slug}
                        prefetch={false}
                        className="block border rule px-4 py-2 text-ink-2 transition-colors hover:border-gold hover:text-gold"
                      >
                        {titleCaseLabel(link.label)}
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="mt-8 max-w-2xl text-sm leading-relaxed text-ink-3">
                  Some patronages have a formal Church designation; others reflect longstanding
                  local or devotional traditions.{" "}
                  <Link
                    href="/patron-saint-of"
                    prefetch={false}
                    className="underline underline-offset-4 hover:text-gold"
                  >
                    Browse all patronages
                  </Link>
                  .
                </p>
              </section>
            ) : null}
          </article>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="reveal border-t rule bg-night-2">
          <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
            <h2 className="display-lg">Related lives</h2>
            <ul className="mt-14 grid gap-10 sm:grid-cols-3">
              {related.map((entry, index) => (
                <li key={entry.saint.slug} className="flex h-full flex-col">
                  <Plate
                    artwork={plateFor(entry.saint)}
                    number={["II", "III", "IV"][index] ?? String(index + 2)}
                    sizes="(max-width: 640px) 92vw, 26vw"
                    transitionName={relatedPlateNames[index]}
                    href={"/saints/" + entry.saint.slug}
                    title={entry.saint.name}
                  />
                  {entry.reason ? (
                    <p className="mt-auto pt-1 text-sm text-ink-3">{entry.reason}</p>
                  ) : null}
                </li>
              ))}
            </ul>
            <p className="mt-8 text-sm text-ink-3">
              Suggestions based on the site&rsquo;s quiz themes, not a historical relationship or a
              measure of holiness.
            </p>
          </div>
        </section>
      ) : null}

      <section className="candle border-t rule">
        <div className="mx-auto max-w-7xl px-5 py-28 text-center sm:px-8 sm:py-36">
          <p className="label text-gold">{QUIZ_QUESTIONS.length} questions · One life</p>
          <h2 className="display-lg mx-auto mt-6 max-w-4xl">
            Meet the saint whose story resembles yours.
          </h2>
          <Link
            href="/quiz"
            className="label mt-12 inline-block bg-gold px-8 py-5 text-night transition-colors hover:bg-gold-deep"
          >
            Take the saint quiz →
          </Link>
        </div>
      </section>
      <Support />
    </main>
  );
}
