import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllSaints } from "@/lib/saints";
import { plateFor } from "@/lib/plate";
import { saintShortSummary } from "@/lib/saint-summary";
import { PATRON_GUIDES, getPatronGuide } from "@/lib/patron-guides";
import PatronGuideContent from "./PatronGuideContent";
import PatronageContext from "./PatronageContext";
import { absoluteUrl, breadcrumbJsonLd, serializeJsonLd, socialMetadata } from "@/lib/seo";
import { PATRON_TOPICS, getTopicBySlug, titleCaseLabel, topicTitle } from "@/lib/patronage";
import type { Saint } from "@/lib/types";

type Params = { topic: string };

// A topic and a guide can share a slug: /patron-saint-of/nurses is both a
// patronage entry and an everyday-life guide. The guide wins, so the slug is
// emitted once.
export function generateStaticParams() {
  return [...new Set([...PATRON_TOPICS, ...PATRON_GUIDES].map((entry) => entry.slug))].map(
    (topic) => ({ topic }),
  );
}

async function getSaintsForTopic(slugs: string[]): Promise<Saint[]> {
  const all = await getAllSaints();
  const bySlug = new Map(all.map((saint) => [saint.slug, saint]));
  return slugs
    .map((slug) => bySlug.get(slug))
    .filter((saint): saint is Saint => Boolean(saint));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { topic: topicSlug } = await params;

  const guide = getPatronGuide(topicSlug);
  if (guide) {
    const first = guide.saints[0];
    const saint = first ? await getSaintsForTopic([first.slug]) : [];
    const artwork = saint[0] ? plateFor(saint[0]) : null;
    return {
      title: guide.title,
      description: guide.description,
      ...socialMetadata({
        title: guide.title,
        description: guide.description,
        path: "/patron-saint-of/" + guide.slug,
        image: artwork?.src ?? null,
        imageAlt: artwork?.alt ?? null,
        type: "article",
      }),
    };
  }

  const topic = getTopicBySlug(topicSlug);
  if (!topic) return { title: "Patronage not found" };

  const saints = await getSaintsForTopic(topic.saints);
  const names = saints.slice(0, 3).map((saint) => saint.name);
  const title = topicTitle(topic);
  const description =
    saints.length === 1
      ? `Explore ${names[0]} and the patronage of ${topic.label}. Read the biography, the feast day when one is recorded, and the linked sources.`
      : `Explore ${names.join(", ")}${saints.length > 3 ? ` and ${saints.length - 3} more` : ""} as patrons of ${topic.label}. Read biographies, feast days, and linked sources.`;
  const artwork = saints[0] ? plateFor(saints[0]) : null;

  return {
    title,
    description,
    ...socialMetadata({
      title,
      description,
      path: "/patron-saint-of/" + topic.slug,
      image: artwork?.src ?? null,
      imageAlt: artwork?.alt ?? null,
    }),
  };
}

export default async function PatronTopicPage({ params }: { params: Promise<Params> }) {
  const { topic: topicSlug } = await params;

  const guide = getPatronGuide(topicSlug);
  if (guide) return <PatronGuideContent guide={guide} />;

  const topic = getTopicBySlug(topicSlug);
  if (!topic) notFound();

  const saints = await getSaintsForTopic(topic.saints);
  if (saints.length === 0) notFound();

  const title = topicTitle(topic);
  const url = absoluteUrl("/patron-saint-of/" + topic.slug);
  const displayLabel = titleCaseLabel(topic.label);

  // Topics that share at least one saint with this one — the internal mesh.
  const saintSet = new Set(topic.saints);
  const related = PATRON_TOPICS.filter(
    (entry) => entry.slug !== topic.slug && entry.saints.some((slug) => saintSet.has(slug)),
  ).slice(0, 8);

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: title,
    url,
    numberOfItems: saints.length,
    itemListElement: saints.map((saint, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: saint.name,
      url: absoluteUrl("/saints/" + saint.slug),
    })),
  };

  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd([
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Patron Saints", path: "/patron-saint-of" },
              { name: title, path: "/patron-saint-of/" + topic.slug },
            ]),
            itemListJsonLd,
          ]),
        }}
      />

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
            <span className="text-ink">{displayLabel}</span>
          </nav>

          <header className="mt-12 max-w-3xl">
            <p className="label text-gold">Patronage</p>
            <h1 className="display-xl mt-6">{title}</h1>
            <p className="mt-8 text-xl leading-relaxed text-ink-2">
              {saints.length === 1 ? (
                <>
                  This directory highlights{" "}
                  <strong className="font-medium text-ink">{saints[0].name}</strong> as a patron of{" "}
                  {topic.label}. Patron saints are heavenly intercessors — believers entrust a
                  place, profession, or struggle to a saint whose own life touched it, and ask for
                  their prayers before God.
                </>
              ) : (
                <>
                  This directory highlights{" "}
                  <strong className="font-medium text-ink">{saints.length} saints</strong>{" "}
                  associated with {topic.label}. Read their stories below and ask for the
                  intercession of the one whose path speaks to yours.
                </>
              )}
            </p>
            <p className="mt-6 max-w-2xl text-sm leading-relaxed text-ink-3">
              Some patronages have a formal Church designation; others reflect longstanding local
              or devotional traditions. The biographies link to sources for further reading. This
              directory is a starting point, rather than an exhaustive list of every patron.
            </p>
          </header>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <PatronageContext slug={topic.slug} />

        <section aria-label="Saints" className="max-w-3xl">
          <ol className="border-t rule">
            {saints.map((saint) => (
              <li key={saint.slug} className="border-b rule">
                {/*
                  Prefetching is off: a topic can list several saints, and the
                  directory pages they lead to are heavy.
                */}
                <Link prefetch={false} href={"/saints/" + saint.slug} className="group block py-7">
                  <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                    <h2 className="display-md transition-colors group-hover:text-gold">
                      {saint.name}
                    </h2>
                    {saint.feast_day ? (
                      <span className="label text-ink-3">Feast · {saint.feast_day}</span>
                    ) : null}
                  </div>
                  <p className="mt-3 max-w-2xl leading-relaxed text-ink-2">
                    {saintShortSummary({
                      description: saint.heroSummary ?? saint.description,
                    })}
                  </p>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        {related.length > 0 ? (
          <section className="mt-20 max-w-3xl border-t rule pt-10">
            <h2 className="label text-gold">Related patronages</h2>
            <div className="mt-6 flex flex-wrap gap-3">
              {related.map((entry) => (
                <Link key={entry.slug} prefetch={false} href={"/patron-saint-of/" + entry.slug} className="border rule px-4 py-2 text-ink-2 transition-colors hover:border-gold hover:text-gold">
                  {titleCaseLabel(entry.label)}
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <section className="mt-20 max-w-3xl border-t rule pt-10">
          <p className="text-lg leading-relaxed text-ink-2">
            Not sure which saint walks closest to you? The quiz matches your temperament with
            saints in the directory in about three to five minutes.
          </p>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <Link href="/quiz" prefetch={false} className="label bg-gold px-8 py-5 text-center text-night transition-colors hover:bg-gold-deep">
              Take the saint quiz →
            </Link>
            <Link href="/patron-saint-of" prefetch={false} className="label border border-gold/40 px-8 py-5 text-center text-gold transition-colors hover:bg-gold/10">
              All patronages
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
