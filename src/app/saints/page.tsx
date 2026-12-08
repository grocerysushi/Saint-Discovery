import type { Metadata } from "next";
import Link from "next/link";
import { getAllSaints, getSaintBySlug } from "@/lib/saints";
import { Bleed, Plate } from "@/components/Plate";
import { CandleLightLazy } from "@/components/CandleLightLazy";
import { DirectorySearch } from "@/components/DirectorySearch";
import { getPatronLinksForSaint, getTopicBySlug, titleCaseLabel } from "@/lib/patronage";
import { PATRON_GUIDES } from "@/lib/patron-guides";
import { plateFor, plateNames, thumbnailFor } from "@/lib/plate";
import type { Saint } from "@/lib/types";
import {
  breadcrumbJsonLd,
  clampDescription,
  collectionJsonLd,
  serializeJsonLd,
  socialMetadata,
} from "@/lib/seo";

const PATH = "/saints";
const TITLE = "The saint directory";

function directoryDescription(count: number): string {
  return `Explore ${count} Catholic saints with portraits, feast days, patronages and sourced biographies, searchable by name, feast month, country or patronage.`;
}

/** A scholar at his desk among his books: the catalogue's own image, and not the home hero's. */
const HERO = "jerome";

const FEATURED_SLUGS = [
  "francis-of-assisi",
  "therese-of-lisieux",
  "joseph",
  "padre-pio",
  "joan-of-arc",
  "carlo-acutis",
];

const ACCENTS = /[\u0300-\u036f]/g;

function fold(value: string): string {
  return value.normalize("NFD").replace(ACCENTS, "").toLowerCase();
}

/** The A–Z bucket a name falls in, with accents folded so É sits under E. */
function letterOf(name: string): string {
  const first = name.normalize("NFD").replace(ACCENTS, "").charAt(0).toUpperCase();
  return /[A-Z]/.test(first) ? first : "#";
}

function feastMonthOf(feastDay: string | null | undefined): string {
  if (!feastDay) return "";
  return feastDay.trim().split(/\s+/)[0]?.toLowerCase() ?? "";
}

function patronLabelsFor(saint: Saint): string[] {
  const seen = new Set<string>();
  const labels: string[] = [];
  for (const slug of saint.patronages ?? []) {
    const topic = getTopicBySlug(slug);
    const label = topic ? titleCaseLabel(topic.label) : titleCaseLabel(slug.replace(/-/g, " "));
    const key = label.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      labels.push(label);
    }
  }
  for (const link of getPatronLinksForSaint(saint.slug)) {
    const label = titleCaseLabel(link.label);
    const key = label.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      labels.push(label);
    }
  }
  for (const guide of PATRON_GUIDES) {
    if (!guide.saints.some((entry) => entry.slug === saint.slug)) continue;
    const label = titleCaseLabel(guide.label);
    const key = label.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      labels.push(label);
    }
  }
  return labels;
}

/** What the search box matches against. Kept in the markup, not in the bundle. */
function searchText(saint: Saint, patronLabels: string[]): string {
  return fold(
    [
      saint.name,
      ...(saint.alternate_names ?? []),
      saint.feast_day,
      saint.origin,
      saint.patron_of,
      ...(saint.patronages ?? []).map((slug) => slug.replace(/-/g, " ")),
      ...patronLabels,
    ]
      .filter(Boolean)
      .join(" "),
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const [saints, hero] = await Promise.all([getAllSaints(), getSaintBySlug(HERO)]);
  const description = directoryDescription(saints.length);
  const artwork = hero ? plateFor(hero) : null;
  return {
    title: TITLE,
    description,
    ...socialMetadata({
      title: TITLE,
      description,
      path: PATH,
      image: artwork?.src ?? null,
      imageAlt: artwork?.alt ?? null,
    }),
  };
}

export default async function SaintsDirectoryPage() {
  const saints = await getAllSaints();
  const hero = await getSaintBySlug(HERO);

  const featured = FEATURED_SLUGS.map((slug) => saints.find((s) => s.slug === slug)).filter(
    (entry): entry is Saint => Boolean(entry),
  );
  const featuredPlateNames = plateNames(featured.map((s) => s.slug));

  const groups = new Map<string, Saint[]>();
  const ordered = [...saints].sort((a, b) =>
    a.name.localeCompare(b.name, "en", { sensitivity: "base" }),
  );
  for (const saint of ordered) {
    const letter = letterOf(saint.name);
    const bucket = groups.get(letter);
    if (bucket) bucket.push(saint);
    else groups.set(letter, [saint]);
  }
  const sections = [...groups.entries()];
  const letters = sections.map(([letter]) => letter);

  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd([
            collectionJsonLd({
              name: TITLE,
              description: directoryDescription(saints.length),
              path: PATH,
            }),
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: TITLE, path: PATH },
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
            className="min-h-[68vh]"
            layer={<CandleLightLazy />}
          >
            <div className="mx-auto flex min-h-[68vh] max-w-7xl flex-col justify-end px-5 pt-24 pb-20 sm:px-8">
              <p className="label enter text-gold">The directory</p>
              <h1 className="display-hero enter enter-1 mt-8 max-w-2xl">
                Every saint, <span className="whitespace-nowrap">A to Z</span>
              </h1>
              <p className="enter enter-2 mt-8 max-w-xl text-xl leading-relaxed text-ink-2">
                {saints.length} lives are gathered here. Browse portrait cards, filter by feast
                month or search by name, patronage or country.
              </p>
              <div className="enter enter-3 mt-8 flex flex-wrap items-center gap-6">
                <a
                  href="#catalogue"
                  className="label bg-gold px-7 py-4 text-night transition-colors hover:bg-gold-deep"
                >
                  Search all {saints.length} saints ↓
                </a>
                <Link
                  href="/patron-saint-of"
                  className="label text-ink-2 underline underline-offset-4 hover:text-gold"
                >
                  Browse by patronage
                </Link>
                <Link
                  href="/holy-days"
                  className="label text-ink-2 underline underline-offset-4 hover:text-gold"
                >
                  10 major holy days
                </Link>
              </div>
            </div>
          </Bleed>
        </section>
      ) : null}

      {/* Curated visual entry point so visitors meet iconic lives before browsing the full directory. */}
      {featured.length > 0 ? (
        <section aria-labelledby="featured-saints-title" className="border-t rule bg-night">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="label text-gold">Begin with a familiar life</p>
                <h2 id="featured-saints-title" className="display-lg mt-4">
                  Featured saints
                </h2>
              </div>
              <Link
                href="/quiz"
                className="label text-gold underline underline-offset-4 hover:text-ink"
              >
                Not sure where to start? Take the quiz →
              </Link>
            </div>
            <ul className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((saint, index) => (
                <li key={saint.slug}>
                  <Plate
                    artwork={plateFor(saint)}
                    number={String(index + 1)}
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 44vw, 28vw"
                    transitionName={featuredPlateNames[index]}
                    href={"/saints/" + saint.slug}
                    title={saint.name}
                    caption={
                      [saint.feast_day ? `Feast · ${saint.feast_day}` : null, saint.dates]
                        .filter(Boolean)
                        .join(" · ") || undefined
                    }
                  />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <div id="catalogue" className="scroll-mt-20">
        <DirectorySearch total={saints.length} letters={letters}>
          <div className="mx-auto max-w-7xl px-5 pb-28 sm:px-8">
            {sections.map(([letter, entries]) => (
              <section
                key={letter}
                id={"letter-" + letter}
                data-letter-section={letter}
                className="mt-16 scroll-mt-36"
              >
                <div className="flex items-baseline justify-between border-b rule pb-3">
                  <h2 className="display-md text-gold">{letter}</h2>
                  <span data-letter-count className="label text-ink-3">{entries.length}</span>
                </div>

                {/* Cards view: responsive visual grid. A–Z List view: tight multi-column index. */}
                <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 group-data-[view=list]/dir:mt-4 group-data-[view=list]/dir:block group-data-[view=list]/dir:columns-1 group-data-[view=list]/dir:gap-x-10 sm:group-data-[view=list]/dir:columns-2 lg:group-data-[view=list]/dir:columns-3 xl:group-data-[view=list]/dir:columns-4">
                  {entries.map((saint) => {
                    const thumb = thumbnailFor(saint);
                    const patronLabels = patronLabelsFor(saint);
                    const summary = clampDescription(
                      saint.heroSummary ?? saint.description ?? "",
                      110,
                    );
                    const meta = [saint.dates, saint.origin].filter(Boolean).join(" · ");

                    return (
                      <li
                        key={saint.slug}
                        data-saint={searchText(saint, patronLabels)}
                        data-gender={(saint.gender ?? "").toLowerCase()}
                        data-month={feastMonthOf(saint.feast_day)}
                        data-letter={letter}
                        className="group-data-[view=list]/dir:break-inside-avoid group-data-[view=list]/dir:border-b group-data-[view=list]/dir:rule"
                      >
                        {/*
                          Prefetching is off so scrolling the full directory does
                          not queue hundreds of route requests at once.
                        */}
                        <Link
                          href={"/saints/" + saint.slug}
                          prefetch={false}
                          className="group flex h-full flex-col border rule bg-night-2 transition-colors hover:border-gold/50 group-data-[view=list]/dir:h-auto group-data-[view=list]/dir:flex-row group-data-[view=list]/dir:items-center group-data-[view=list]/dir:gap-3 group-data-[view=list]/dir:border-0 group-data-[view=list]/dir:bg-transparent group-data-[view=list]/dir:py-2.5"
                        >
                          <div className="aspect-[4/5] w-full overflow-hidden bg-night-3 p-2 group-data-[view=list]/dir:h-10 group-data-[view=list]/dir:w-8 group-data-[view=list]/dir:shrink-0 group-data-[view=list]/dir:p-0.5">
                            {/* eslint-disable-next-line @next/next/no-img-element -- pre-built 384w local WebP thumbnails, lazy-loaded as cards scroll into view */}
                            <img
                              src={thumb.src}
                              alt=""
                              aria-hidden="true"
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          </div>

                          <div className="flex flex-1 flex-col p-5 group-data-[view=list]/dir:flex-row group-data-[view=list]/dir:items-baseline group-data-[view=list]/dir:justify-between group-data-[view=list]/dir:gap-3 group-data-[view=list]/dir:p-0">
                            <div className="min-w-0">
                              <span className="block font-display text-2xl leading-tight text-ink transition-colors group-hover:text-gold group-data-[view=list]/dir:font-body group-data-[view=list]/dir:text-base group-data-[view=list]/dir:text-ink-2">
                                {saint.name}
                              </span>
                              {meta ? (
                                <span className="mt-1.5 block text-xs text-ink-3 group-data-[view=list]/dir:hidden">
                                  {meta}
                                </span>
                              ) : null}
                            </div>

                            {saint.feast_day ? (
                              <span className="label mt-3 block shrink-0 text-gold group-data-[view=list]/dir:mt-0 group-data-[view=list]/dir:text-ink-3 group-data-[view=list]/dir:group-hover:text-gold">
                                {saint.feast_day}
                              </span>
                            ) : null}

                            {summary ? (
                              <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink-2 group-data-[view=list]/dir:hidden">
                                {summary}
                              </p>
                            ) : null}

                            {patronLabels.length > 0 ? (
                              <div className="mt-4 flex flex-wrap gap-1.5 pt-1 group-data-[view=list]/dir:hidden">
                                {patronLabels.slice(0, 2).map((label) => (
                                  <span
                                    key={label}
                                    className="border rule px-2 py-0.5 text-[11px] text-ink-3"
                                  >
                                    {label}
                                  </span>
                                ))}
                              </div>
                            ) : null}
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </section>
            ))}

            <p data-empty hidden className="mt-16 text-xl leading-relaxed text-ink-2">
              No saint in this catalogue matches that. Try another name, patronage, feast month or
              country.
            </p>
          </div>
        </DirectorySearch>
      </div>
    </main>
  );
}
