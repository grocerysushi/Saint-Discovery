import type { Metadata } from "next";
import { getAllSaints, getSaintBySlug } from "@/lib/saints";
import { plateFor } from "@/lib/plate";
import { Bleed } from "@/components/Plate";
import { CandleLightLazy } from "@/components/CandleLightLazy";
import PatronFinder, { type FinderGuide, type FinderTopic } from "@/components/PatronFinder";
import { PATRON_TOPICS, titleCaseLabel } from "@/lib/patronage";
import { PATRON_GUIDES } from "@/lib/patron-guides";
import { breadcrumbJsonLd, collectionJsonLd, serializeJsonLd, socialMetadata } from "@/lib/seo";

const PATH = "/patron-saint-of";
const TITLE = "Patron Saints by Cause and Guides for Everyday Life";
const DESCRIPTION =
  "Explore sourced saint guides for blacksmiths, nurses, parents, students, grief, and difficult decisions, alongside an A-to-Z patron saint directory.";

// A traveller carrying a child across water: this page's own image, and neither
// the home hero's nor the directory's.
const HERO = "christopher";

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getSaintBySlug(HERO);
  const artwork = hero ? plateFor(hero) : null;
  return {
    title: TITLE,
    description: DESCRIPTION,
    keywords: [
      "patron saint of",
      "patron saints list",
      "patron saints by profession",
      "patron saint finder",
      "which saint to pray to",
    ],
    ...socialMetadata({
      title: "Patron Saints by Cause | Saint Discovery",
      description: "Explore patronages A to Z and sourced guides to saints for everyday life.",
      path: PATH,
      image: artwork?.src ?? null,
      imageAlt: artwork?.alt ?? null,
    }),
  };
}

export default async function PatronIndexPage() {
  const saints = await getAllSaints();
  const bySlug = new Map(saints.map((saint) => [saint.slug, saint]));
  const hero = await getSaintBySlug(HERO);

  const guides: FinderGuide[] = PATRON_GUIDES.map((guide) => {
    const first = guide.saints[0];
    const saint = first ? bySlug.get(first.slug) : undefined;
    return {
      slug: guide.slug,
      label: guide.label,
      description: guide.description,
      names: guide.saints.flatMap((entry) => {
        const match = bySlug.get(entry.slug);
        return match ? [match.name] : [];
      }),
      portrait:
        saint && first
          ? { name: saint.name, artwork: plateFor(saint), connection: first.connection }
          : null,
    };
  });

  // A guide owns its slug: /patron-saint-of/nurses is the guide, so the topic of
  // the same name is not listed a second time.
  const guideSlugs = new Set(PATRON_GUIDES.map((guide) => guide.slug));
  const topics: FinderTopic[] = PATRON_TOPICS.filter((topic) => !guideSlugs.has(topic.slug))
    .map((topic) => ({
      slug: topic.slug,
      label: titleCaseLabel(topic.label),
      names: topic.saints.map((slug) => {
        const saint = bySlug.get(slug);
        return saint ? saint.name : slug.replaceAll("-", " ");
      }),
    }))
    .sort((a, b) => a.label.localeCompare(b.label));

  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd([
            collectionJsonLd({ name: TITLE, description: DESCRIPTION, path: PATH }),
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Patron Saints", path: PATH },
            ]),
          ]),
        }}
      />

      {hero ? (
        <section>
          <Bleed
            artwork={plateFor(hero)}
            priority
            sizes="100vw"
            className="min-h-[60vh]"
            layer={<CandleLightLazy />}
          >
            <div className="mx-auto flex min-h-[60vh] max-w-7xl flex-col justify-end px-5 pt-24 pb-20 sm:px-8">
              <p className="label enter text-gold">
                Patron saints &amp; spiritual companions
              </p>
              <h1 className="display-hero enter enter-1 mt-8 max-w-5xl">
                A saint for what life brings.
              </h1>
              <p className="enter enter-2 mt-8 max-w-xl text-xl leading-relaxed text-ink-2">
                A new responsibility. A difficult choice. Someone you love. Find a saint’s story
                to explore, with guides that explain each connection and its sources.
              </p>
            </div>
          </Bleed>
        </section>
      ) : null}

      <PatronFinder guides={guides} topics={topics} />
    </main>
  );
}
