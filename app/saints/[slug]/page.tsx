import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { getAllSaints, getAllSaintSlugs, getRelatedSaints, getSaintBySlug } from "@/lib/saints";
import { getBiographyReview } from "@/lib/saint-reviews";
import { getSaintLearningGuide } from "@/lib/saint-learning-guides";
import { getProfileUpdatedOn } from "@/lib/profile-updates";
import { getSaintContribution } from "@/lib/saint-contributions";
import { getDirectoryEvidenceNote, getDirectoryCorrections } from "@/lib/directory-editorial";
import { absoluteUrl, faqPageSchema, siteConfig, serializeJsonLd } from "@/lib/seo";
import { getPatronLinksForSaint, getTopicBySlug, titleCaseLabel } from "@/lib/patronage";
import { isTemplateV2 } from "@/lib/saint-devotions";
import {
  AtAGlance, FeastCustoms, ForConfirmation, HeroSummary, InTheirOwnWords, PlacesToVisit,
  Reflect, RelatedSaintsV2, SaintPrayerSection, SymbolsInArt, WhyWeTurn,
} from "@/components/saint-v2/SaintV2Sections";
import { PATRON_GUIDES } from "@/lib/patron-guides";
import { saintDisplayName, saintSearchSummary } from "@/lib/saint-seo";
import ShareButtons from "@/components/ShareButtons";
import BiographyJourney from "@/components/BiographyJourney";
import BiographyArticles from "@/components/BiographyArticles";
import { getSaintArtwork } from "@/lib/saint-artwork";
import { feastDayHref } from "@/lib/feast-days";
import SaintArtworkFigure from "@/components/SaintArtwork";
import SaintReaderQuestions from "@/components/SaintReaderQuestions";
import { getSaintReaderGuide } from "@/lib/saint-reader-guides";
import { Button } from "@/components/ui/button";
import "@/components/biography-edition.css";

export const revalidate = false;

export async function generateStaticParams() {
  return getAllSaintSlugs().map(slug => ({ slug }));
}

type Params = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const saint = await getSaintBySlug(slug);
  if (!saint) {
    return { title: "Saint Not Found" };
  }

  const { title, description } = saintSearchSummary(saint);
  const url = absoluteUrl(`/saints/${saint.slug}`);
  const images = [{ url: absoluteUrl(`/saints/${saint.slug}/opengraph-image`), width: 1200, height: 630, alt: title }];

  return {
    title,
    description,
    alternates: { canonical: `/saints/${saint.slug}` },
    ...(saint.kind === "unresolved" ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title,
      description,
      url,
      siteName: siteConfig.name,
      type: "article",
      images,
    },
    twitter: {
      card: "summary_large_image",
      images,
      title,
      description,
    },
  };
}

export default async function SaintPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const saint = await getSaintBySlug(slug);
  if (!saint) notFound();
  if (saint.slug !== slug) permanentRedirect(`/saints/${saint.slug}`);

  const url = absoluteUrl(`/saints/${saint.slug}`);
  const allSaints = await getAllSaints().catch(() => []);
  const relatedSaints = saint.kind === "unresolved" || saint.kind === "observance"
    ? [] : getRelatedSaints(saint, allSaints.filter(entry => entry.kind !== "observance"));
  const review = getBiographyReview(saint.slug);
  const learningGuide = getSaintLearningGuide(saint.slug);
  const readerGuide = getSaintReaderGuide(saint.slug);
  const contribution = getSaintContribution(saint.slug);
  const evidenceNote = getDirectoryEvidenceNote(saint.slug);
  const corrections = getDirectoryCorrections(saint.slug);
  const updatedOn = getProfileUpdatedOn(saint.slug);
  const extended = review ? { biography: review.biography, faqs: learningGuide?.faqs ?? [] } : undefined;
  const reflectionPrompts = contribution ? [...(learningGuide?.prompts ?? []), contribution.reflection] : learningGuide?.prompts ?? [
    "Which event or decision in this life stood out to you?",
    "What virtue would you like to understand or practice more deeply?",
    "What small action could you take today in response?",
  ];
  const { name, title, description } = saintSearchSummary(saint);
  const artwork = getSaintArtwork(saint);
  const patronLinks = getPatronLinksForSaint(saint.slug);
  const relatedGuides = PATRON_GUIDES.filter(guide => guide.saints.some(entry => entry.slug === saint.slug));
  const biographyText = extended?.biography.join(" ") || saint.description || "";
  const readingMinutes = Math.max(1, Math.ceil(biographyText.split(/\s+/).filter(Boolean).length / 200));
  const v2 = isTemplateV2(saint);
  const v2Patronages = (saint.patronages ?? []).flatMap(topicSlug => {
    const topic = getTopicBySlug(topicSlug);
    return topic ? [{ slug: topic.slug, label: titleCaseLabel(topic.label) }] : [];
  });
  const v2Related = (saint.relatedSaints ?? []).flatMap(entry => {
    const match = allSaints.find(candidate => candidate.slug === entry.slug);
    return match ? [{ ...entry, name: saintDisplayName(match) }] : [];
  });

  const feastHref = feastDayHref(saint.feast_day);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    url,
    headline: title,
    ...(!artwork.symbolic ? { image: absoluteUrl(artwork.src) } : {}),
    description,
    inLanguage: "en-US",
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    // Observances and unresolved identities are not individual people.
    about: { "@type": saint.kind === "saint" ? "Person" : "Thing", name },
    publisher: { "@id": absoluteUrl("/#organization") },
    isPartOf: { "@id": absoluteUrl("/#website") },
    ...(review ? { dateModified: updatedOn ?? review.reviewed_on, citation: [...new Set([...review.sources, ...(readerGuide?.questions.flatMap(question => question.sources) ?? []), ...(contribution?.sources ?? []), ...(evidenceNote?.history.sources ?? []), ...(evidenceNote?.calendar.sources ?? [])].map(source => source.url))] } : {}),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: absoluteUrl("/"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Saints",
        item: absoluteUrl("/resources"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name,
        item: url,
      },
    ],
  };

  return (
    <main className="editorial-surface biography-page biography-edition min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      {extended && extended.faqs.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: extended.faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: { "@type": "Answer", text: faq.answer },
              })),
            }),
          }}
        />
      )}
      {readerGuide?.faqPage && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(faqPageSchema(readerGuide.questions.map(({ question, answer }) => ({ question, answer })))),
          }}
        />
      )}
      <div className="reading-page biography-reading">
        <nav
          aria-label="Breadcrumb"
          className="text-sm text-gold/60 mb-8 flex flex-wrap gap-2"
        >
          <Link prefetch={false} href="/" className="hover:text-gold transition-colors">
            Home
          </Link>
          <span aria-hidden>/</span>
          <Link prefetch={false}
            href="/resources"
            className="hover:text-gold transition-colors"
          >
            Saints
          </Link>
          <span aria-hidden>/</span>
          <span className="text-cream-dark/70">{name}</span>
        </nav>

        <article>
          <header className="biography-opening">
            <div className="biography-opening-copy">
            <p className="eyebrow mb-3">
              Catholic saint biography
            </p>
            <h1 className="text-4xl md:text-5xl font-heading font-bold text-cream mb-4 leading-tight">
              {name}
            </h1>
            {v2 ? <HeroSummary text={saint.heroSummary} /> : readerGuide && <p className="text-cream-dark text-lg leading-relaxed mb-5">{readerGuide.introduction}</p>}
            {review?.kind === "orthodox-saint" && <p className="text-gold mb-4">Venerated in Orthodox Christianity</p>}
            {review?.kind === "unresolved" && <p className="text-gold mb-4">This identity could not be established from reliable sources. Its earlier biographical claims have been withdrawn.</p>}
            {saint.tagline && (
              <p className="text-gold-light text-lg italic mb-4">
                &ldquo;{saint.tagline}&rdquo;
              </p>
            )}
            {biographyText && (
              <div className="biography-start">
                <Button variant="gold" size="cta" nativeButton={false} render={<a href="#biography">Read the life story <span aria-hidden="true">↓</span></a>} />
                <span>About {readingMinutes} min · biography</span>
              </div>
            )}
            {v2 && <AtAGlance saint={saint} patronages={v2Patronages} symbols={saint.symbols} />}
            {v2 && review?.feast_note && <p className="text-sm text-cream-dark/70 mb-3">{review.feast_note}</p>}
            {!v2 && <details className="biography-facts">
            <summary>Dates, patronage &amp; background</summary>
            <dl className="text-sm space-y-1.5">
              {saint.feast_day && (
                <div className="flex gap-2">
                  <dt className="text-cream font-semibold">Commemoration:</dt>
                  <dd className="text-cream-dark/70">{feastHref ? <Link prefetch={false} href={feastHref} className="underline underline-offset-4">{saint.feast_day}</Link> : saint.feast_day}</dd>
                </div>
              )}
              {saint.patron_of && (
                <div className="flex gap-2">
                  <dt className="text-cream font-semibold">Patron Saint of:</dt>
                  <dd className="text-cream-dark/70">
                    {patronLinks.length > 0
                      ? patronLinks.map((link, i) => (
                          <span key={link.slug}>
                            {i > 0 && ", "}
                            <Link prefetch={false}
                              href={`/patron-saint-of/${link.slug}`}
                              className="hover:text-gold underline decoration-gold/30 underline-offset-2 transition-colors"
                            >
                              {link.label}
                            </Link>
                          </span>
                        ))
                      : saint.patron_of}
                  </dd>
                </div>
              )}
              {(saint.dates || saint.origin) && (
                <div className="flex gap-2">
                  <dt className="text-cream font-semibold">Lived:</dt>
                  <dd className="text-cream-dark/70">
                    {[saint.dates, saint.origin].filter(Boolean).join(" — ")}
                  </dd>
                </div>
              )}
            </dl>
            {review?.feast_note && <p className="text-sm text-cream-dark/70 mt-3">{review.feast_note}</p>}
            {saint.feast_day && <p className="text-sm text-cream-dark/70 mt-3"><Link prefetch={false} href="/editorial-policy/feast-calendars" className="underline underline-offset-4">Why dates and liturgical observances can differ</Link></p>}
            {review?.recognition_note && <p className="text-sm text-cream-dark/70 mt-3">{review.recognition_note}</p>}
            {saint.known_for && (
              <p className="text-cream-dark leading-relaxed mt-5">
                {saint.known_for}
              </p>
            )}
            </details>}
            {review && <a href="#sources" className="profile-source-link">Read the sources for this biography</a>}
            </div>
            <SaintArtworkFigure artwork={artwork} name={name} />
          </header>

          <nav aria-label="On this page" className="profile-contents">
            <p className="biography-rail-label">A life to discover</p>
            <details>
            <summary>Explore this page</summary>
            <div>
              {v2 && saint.whyWeTurn && <a href="#why-we-turn">Why we turn to them</a>}
              {(extended || saint.description) && <a href="#biography">Biography</a>}
              {readerGuide && <a href="#quick-answers">Key questions answered</a>}
              {contribution && <a href="#contribution">Context &amp; contribution</a>}
              {learningGuide && <a href="#reading-guide">Reading guide</a>}
              {v2 ? <>
                {saint.devotionQuotes && saint.devotionQuotes.length > 0 && <a href="#own-words">In their own words</a>}
                {saint.devotionPrayer && <a href="#prayer">Prayer</a>}
                {saint.symbols && saint.symbols.length > 0 && <a href="#symbols">Symbols in art</a>}
                {saint.feastCustoms && saint.feastCustoms.length > 0 && <a href="#feast">Celebrating the feast</a>}
                {saint.places && saint.places.length > 0 && <a href="#places">Places to visit</a>}
                {saint.confirmationNote && <a href="#confirmation">For Confirmation</a>}
              </> : saint.prayer && <a href="#prayer">Prayer</a>}
              <a href="#reflection">Reflection</a>
              {extended && extended.faqs.length > 0 && <a href="#questions">Common questions</a>}
              {review && <a href="#sources">Sources &amp; corrections</a>}
              {evidenceNote && <a href="#evidence">History &amp; calendar notes</a>}
              {corrections.length > 0 && <a href="#updates">Editorial updates</a>}

            </div>
            </details>
            {saint.kind !== "unresolved" && saint.kind !== "observance" && <a className="biography-reflection-link" href="#reflection">Pause &amp; reflect <span aria-hidden="true">↗</span></a>}
          </nav>

          {v2 && <WhyWeTurn name={name} text={saint.whyWeTurn} />}

          {extended ? (
            <section id="biography" className="mb-10 scroll-mt-24">
              <h2 className="text-2xl font-heading font-semibold text-cream mb-4">
                Biography
              </h2>
              <div className="text-cream-dark leading-relaxed space-y-4">
                {extended.biography.map((paragraph, index) => (
                  <p key={`${index}-${paragraph.slice(0, 40)}`}>{paragraph}</p>
                ))}
              </div>
            </section>
          ) : (
            saint.description && (
              <section id="biography" className="mb-10 scroll-mt-24">
                <h2 className="text-2xl font-heading font-semibold text-cream mb-4">
                  Biography
                </h2>
                <p className="text-cream-dark leading-relaxed whitespace-pre-line">
                  {saint.description}
                </p>
              </section>
            )
          )}

          {readerGuide && <SaintReaderQuestions guide={readerGuide} />}

          {contribution && (
            <section id="contribution" aria-labelledby="contribution-title" className="mb-10 scroll-mt-24">
              <p className="eyebrow mb-3">Context &amp; contribution</p>
              <h2 id="contribution-title" className="text-2xl font-heading font-semibold text-cream mb-4">{contribution.title}</h2>
              <div className="text-cream-dark leading-relaxed space-y-4">{contribution.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
              <div className="mt-5 text-sm text-cream-dark"><p className="font-semibold mb-2">Explore the sources for this section</p><ul className="space-y-2">{contribution.sources.map(source => <li key={source.url}><a href={source.url} className="text-gold underline underline-offset-4">{source.title} ↗</a></li>)}</ul><p className="mt-3">AI-assisted source comparison updated {contribution.reviewed_on}. <Link prefetch={false} href="/editorial-policy" className="underline underline-offset-4">Editorial approach</Link></p></div>
              {saint.kind === "observance" && <p className="mt-5 text-cream-dark"><strong>For reflection:</strong> {contribution.reflection}</p>}
            </section>
          )}

          {learningGuide && (
            <section id="reading-guide" aria-labelledby="reading-guide-title" className="mb-10 scroll-mt-24 rounded-xl border border-navy-lighter bg-navy-light p-7">
              <p className="eyebrow mb-3">Read, discuss, apply</p>
              <h2 id="reading-guide-title" className="text-2xl font-heading font-semibold text-cream mb-4">{learningGuide.reading.title}</h2>
              <div className="space-y-4 text-cream-dark leading-relaxed">
                <p>{learningGuide.reading.introduction}</p>
                <p><a href={learningGuide.reading.url} className="text-gold underline underline-offset-4">{learningGuide.reading.label} ↗</a></p>
                <h3 className="font-semibold text-cream">Try this with the text</h3>
                <p>{learningGuide.reading.exercise}</p>
                <p className="text-sm">An original study activity from Saint Discovery, for personal reading, a class, or a Confirmation group.</p>
                <Link prefetch={false} href="/resources/teachers" className="inline-block text-gold underline underline-offset-4">Find printable reflection resources →</Link>
              </div>
            </section>
          )}

          <BiographyArticles saint={saint} />

          {v2 && <>
            <InTheirOwnWords quotes={saint.devotionQuotes} />
            <SaintPrayerSection name={name} prayer={saint.devotionPrayer} />
            <SymbolsInArt symbols={saint.symbols} />
            <FeastCustoms customs={saint.feastCustoms} feastDay={saint.feast_day} />
            <PlacesToVisit places={saint.places} />
            <ForConfirmation note={saint.confirmationNote} />
            <Reflect name={name} prompts={saint.reflectionPrompts} />
          </>}

          {!v2 && saint.kind !== "unresolved" && saint.kind !== "observance" && <section id="reflection" className="biography-reflection" aria-labelledby="reflection-title"><p className="eyebrow">From reading to reflection</p><h2 id="reflection-title">What will you carry with you?</h2><p>After reading about {name}, take a moment to consider:</p><ol>{reflectionPrompts.map(prompt => <li key={prompt}>{prompt}</li>)}</ol><p className="text-sm">These are reflection prompts from Saint Discovery, not quotations from the saint.</p><div className="flex flex-wrap gap-4 mt-5">
            <Button variant="quiet" size="cta" nativeButton={false} render={<Link prefetch={false} href="/confirmation-saint-guide">Explore your Confirmation choice →</Link>} />
            <Link prefetch={false} href="/saint-of-day" className="text-link">Continue with a daily reflection →</Link>
          </div></section>}
          {!v2 && saint.quotes && saint.quotes.length > 0 && (
            <section className="mb-10">
              <h2 className="text-2xl font-heading font-semibold text-cream mb-4">
                Quotes from {name}
              </h2>
              <ul className="space-y-4">
                {saint.quotes.map((quote) => (
                  <li key={quote}>
                    <blockquote className="border-l-2 border-gold/40 pl-4 text-cream-dark italic leading-relaxed">
                      &ldquo;{quote}&rdquo;
                    </blockquote>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {!v2 && saint.prayer && (
            <section id="prayer" className="mb-10 scroll-mt-24 bg-navy-light rounded-xl p-7 border border-navy-lighter">
              <h2 className="text-xs text-gold/70 uppercase tracking-wider mb-3">
                Prayer to {name}
              </h2>
              <p className="text-cream-dark italic leading-relaxed whitespace-pre-line">
                {saint.prayer}
              </p>
            </section>
          )}

          {!v2 && saint.fun_fact && (
            <section className="mb-10">
              <h2 className="text-2xl font-heading font-semibold text-cream mb-4">
                Did You Know?
              </h2>
              <p className="text-cream-dark leading-relaxed">
                {saint.fun_fact}
              </p>
            </section>
          )}

          {extended && extended.faqs.length > 0 && (
            <section id="questions" className="mb-10 scroll-mt-24">
              <h2 className="text-2xl font-heading font-semibold text-cream mb-6">
                Frequently Asked Questions
              </h2>
              <dl className="space-y-6">
                {extended.faqs.map((faq) => (
                  <div key={faq.question}>
                    <dt className="text-cream font-semibold mb-2">
                      {faq.question}
                    </dt>
                    <dd className="text-cream-dark leading-relaxed">
                      {faq.answer}
                      {faq.source && <p className="mt-2 text-sm"><a href={faq.source.url} className="text-gold underline underline-offset-4">{faq.source.title} ↗</a></p>}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {evidenceNote && (
            <section id="evidence" aria-labelledby="evidence-title" className="mb-10 scroll-mt-24">
              <h2 id="evidence-title" className="text-2xl font-heading font-semibold text-cream mb-4">History, tradition &amp; the calendar</h2>
              <div className="space-y-5 text-cream-dark leading-relaxed">
                {[{ title: "Reading the evidence", note: evidenceNote.history }, { title: "Understanding the commemoration", note: evidenceNote.calendar }].map(({ title, note }) => <div key={title}>
                  <h3 className="font-semibold text-cream mb-2">{title}</h3>
                  <p>{note.text}</p>
                  <ul className="mt-2 space-y-2 text-sm">{note.sources.map(source => <li key={source.url}><a className="text-link" href={source.url} target="_blank" rel="noopener noreferrer">{source.title} ↗</a></li>)}</ul>
                </div>)}
              </div>
              <p className="text-sm text-cream-dark/70 mt-4">These notes were compared with the linked sources on {evidenceNote.reviewed_on} using AI assistance.</p>
            </section>
          )}

          {review && (
            <section id="sources" className="mb-10 border-t border-navy-lighter pt-7">
              <h2 className="text-2xl font-heading font-semibold text-cream mb-4">Sources and further reading</h2>
              {learningGuide?.sourceContext && <p className="text-cream-dark leading-relaxed mb-5">{learningGuide.sourceContext}</p>}
              <ul className="space-y-3 text-cream-dark">
                {review.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer" className="underline decoration-gold/40 underline-offset-4 hover:text-gold">{source.title} ↗</a></li>)}
              </ul>
              <p className="text-sm text-cream-dark/70 mt-4">{review.status === "needs-identification" ? "Identity investigated" : "Biography source comparison recorded"} on <time dateTime={review.reviewed_on}>{review.reviewed_on}</time>. This is an AI-assisted comparison, not independent human or ecclesiastical approval.</p>
              <details className="mt-4 text-sm text-cream-dark"><summary className="cursor-pointer text-gold">What the recorded review covers</summary><p className="mt-3">{review.review_method}</p><p className="mt-3">A source list helps you check an account; it does not establish that every claim is certain. Follow the biography’s qualifications about historical evidence, traditions and feast calendars.</p></details>
              <p className="mt-4 text-sm"><a className="text-link" href={`mailto:hello@saintdiscoveryquiz.com?subject=${encodeURIComponent(`Correction: ${name}`)}&body=${encodeURIComponent(`Page: ${url}\n\nPassage to check:\n\nSuggested correction and supporting source:\n`)}`}>Suggest a correction to this biography</a></p>
              <p className="text-sm text-cream-dark/70 mt-3"><Link prefetch={false} href="/editorial-policy" className="underline underline-offset-4">How we research these pages and handle corrections</Link> · <Link prefetch={false} href="/editorial-policy/corrections" className="underline underline-offset-4">Directory corrections log</Link></p>

            </section>
          )}

          {corrections.length > 0 && <section id="updates" aria-labelledby="updates-title" className="mb-10 scroll-mt-24">
            <h2 id="updates-title" className="text-2xl font-heading font-semibold text-cream mb-4">Editorial updates</h2>
            <ul className="space-y-4 text-cream-dark">{corrections.map(entry => <li key={entry.id}><p className="text-sm"><time dateTime={entry.date}>{entry.date}</time> · {entry.type === "correction" ? "Correction" : "Clarification"}</p><p className="font-semibold">{entry.title}</p><p>{entry.after}</p><Link prefetch={false} className="text-link text-sm" href={`/editorial-policy/corrections#${entry.id}`}>Read the change record →</Link></li>)}</ul>
          </section>}

          <BiographyJourney slug={saint.slug} />
          <ShareButtons
            url={url}
            text={title}
          />

          {relatedGuides.length > 0 && (
            <section className="mt-12 pt-8 border-t border-navy-lighter" aria-labelledby="related-guides-heading">
              <h2 id="related-guides-heading" className="text-2xl font-heading font-semibold text-cream mb-4">Explore this saint in everyday life</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {relatedGuides.map(guide => (
                  <Link prefetch={false} key={guide.slug} href={`/patron-saint-of/${guide.slug}`} className="block rounded-xl border border-navy-lighter bg-navy-light/40 p-4 hover:border-gold/40">
                    <h3 className="font-semibold text-gold">{guide.title}</h3>
                    <p className="mt-2 text-sm text-cream-dark">{guide.description}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {v2 && <RelatedSaintsV2 related={v2Related} />}

          {!v2 && relatedSaints.length > 0 && (
            <section className="mt-12 pt-8 border-t border-navy-lighter">
              <h2 className="text-2xl font-heading font-semibold text-cream mb-6">
                More lives to explore
              </h2>
              <p className="text-cream-dark mb-5">Suggestions based on the site’s quiz themes, not a historical relationship or a measure of holiness.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {relatedSaints.map((related) => (
                  <Link prefetch={false}
                    key={related.id}
                    href={`/saints/${related.slug}`}
                    className="block p-4 rounded-xl border border-navy-lighter bg-navy-light/40
                               hover:border-gold/40 transition-colors group"
                  >
                    <h3 className="text-cream font-semibold group-hover:text-gold transition-colors">
                      {saintDisplayName(related)}
                    </h3>
                    {related.tagline && (
                      <p className="text-cream-dark/70 text-sm italic mt-1">
                        &ldquo;{related.tagline}&rdquo;
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section className="mt-12 pt-8 border-t border-navy-lighter flex flex-col sm:flex-row gap-4">
            <Link
              href="/quiz" prefetch={false}
              className="px-6 py-3 bg-gold text-navy font-semibold rounded-full text-center hover:bg-gold-light transition-colors"
            >
              Take the Saint Quiz
            </Link>
            <Link prefetch={false}
              href="/resources"
              className="px-6 py-3 border border-gold/40 text-gold rounded-full text-center hover:bg-gold/10 transition-colors"
            >
              Browse All Saints
            </Link>
          </section>
        </article>
      </div>
    </main>
  );
}
