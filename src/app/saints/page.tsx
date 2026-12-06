import type { Metadata } from "next";
import Link from "next/link";
import { getAllSaints, getSaintBySlug } from "@/lib/saints";
import { Bleed } from "@/components/Plate";
import { CandleLightLazy } from "@/components/CandleLightLazy";
import { DirectorySearch } from "@/components/DirectorySearch";
import { plateFor } from "@/lib/plate";
import type { Saint } from "@/lib/types";
import {
  breadcrumbJsonLd,
  collectionJsonLd,
  serializeJsonLd,
  socialMetadata,
} from "@/lib/seo";

const PATH = "/saints";
const TITLE = "The saint directory";
const DESCRIPTION =
  "Every saint in the Saint Discovery catalogue, from A to Z, with a link to each life.";

/** A scholar at his desk among his books: the catalogue's own image, and not the home hero's. */
const HERO = "jerome";

const ACCENTS = /[\u0300-\u036f]/g;

/** The A–Z bucket a name falls in, with accents folded so É sits under E. */
function letterOf(name: string): string {
  const first = name.normalize("NFD").replace(ACCENTS, "").charAt(0).toUpperCase();
  return /[A-Z]/.test(first) ? first : "#";
}

/** What the search box matches against. Kept in the markup, not in the bundle. */
function searchText(saint: Saint): string {
  return [saint.name, ...(saint.alternate_names ?? []), saint.feast_day, saint.patron_of]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getSaintBySlug(HERO);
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

export default async function SaintsDirectoryPage() {
  const saints = await getAllSaints();
  const hero = await getSaintBySlug(HERO);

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

  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd([
            collectionJsonLd({ name: TITLE, description: DESCRIPTION, path: PATH }),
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
            className="min-h-[72vh]"
            layer={<CandleLightLazy />}
          >
            <div className="mx-auto flex min-h-[72vh] max-w-7xl flex-col justify-end px-5 pt-24 pb-20 sm:px-8">
              <p className="label enter text-gold">The directory</p>
              <h1 className="display-hero enter enter-1 mt-8 max-w-5xl">Every saint, A to Z</h1>
              <p className="enter enter-2 mt-8 max-w-xl text-xl leading-relaxed text-ink-2">
                {saints.length} lives are gathered here. Search by name, by another name a saint is
                known by, by feast day or by patronage.
              </p>
            </div>
          </Bleed>
        </section>
      ) : null}

      <DirectorySearch total={saints.length}>
        {/*
          At lg the bar sticks directly beneath the header, whose height it
          matches. If the header's height ever changes, this offset changes with it.
        */}
        <div className="mt-12 lg:sticky lg:top-[4.5rem] lg:z-30 lg:mt-0 lg:border-b lg:rule lg:bg-night/95 lg:backdrop-blur-md">
          <nav aria-label="Jump to a letter" className="mx-auto max-w-7xl px-5 py-4 sm:px-8">
            <ol className="flex flex-wrap gap-x-6 gap-y-2">
              {sections.map(([letter]) => (
                <li key={letter} data-jump={letter}>
                  <a
                    href={"#letter-" + letter}
                    className="label text-ink-2 transition-colors hover:text-gold"
                  >
                    {letter}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>

        <div className="mx-auto max-w-7xl px-5 pb-28 sm:px-8">
          {sections.map(([letter, entries]) => (
            <section
              key={letter}
              id={"letter-" + letter}
              data-letter-section={letter}
              className="mt-16 scroll-mt-32"
            >
              <h2 className="display-md text-gold">{letter}</h2>
              <ol className="mt-6 columns-1 gap-x-10 border-t rule sm:columns-2 lg:columns-3 xl:columns-4">
                {entries.map((saint) => (
                  <li
                    key={saint.slug}
                    data-saint={searchText(saint)}
                    className="break-inside-avoid border-b rule"
                  >
                    {/*
                      Prefetching is off: 825 links entering the viewport would
                      otherwise queue 825 route requests as the page is read.
                    */}
                    <Link
                      href={"/saints/" + saint.slug}
                      prefetch={false}
                      className="group flex items-baseline justify-between gap-4 py-3"
                    >
                      <span className="text-ink-2 transition-colors group-hover:text-ink">
                        {saint.name}
                      </span>
                      {saint.feast_day ? (
                        <span className="label shrink-0 text-ink-3 transition-colors group-hover:text-gold">
                          {saint.feast_day}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          ))}

          <p data-empty hidden className="mt-16 text-xl leading-relaxed text-ink-2">
            No saint in this catalogue matches that. Try a name, a feast day or a patronage.
          </p>
        </div>
      </DirectorySearch>
    </main>
  );
}
