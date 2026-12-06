import type { Metadata } from "next";
import Link from "next/link";
import { READING_PATHS } from "@/lib/reading-paths";
import { getSaintBySlug } from "@/lib/saints";
import { getSaintLearningGuide } from "@/lib/saint-learning-guides";
import { plateFor } from "@/lib/plate";
import { breadcrumbJsonLd, serializeJsonLd, socialMetadata } from "@/lib/seo";

const PATH = "/resources/reading";
const TITLE = "Guided reading: compare two saints' lives";
const DESCRIPTION =
  "Four reading paths with questions, source-based study guides and practical comparison exercises for exploring saints beyond a quiz match.";

// Pages outside this build stay on the live site.
const LIVE = "https://www.saintdiscoveryquiz.com";

// The share card borrows the first saint of the first reading path.
export async function generateMetadata(): Promise<Metadata> {
  const saint = await getSaintBySlug(READING_PATHS[0].slugs[0]);
  const artwork = saint ? plateFor(saint) : null;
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

export default async function ReadingPaths() {
  const paths = await Promise.all(
    READING_PATHS.map(async (path) => ({
      ...path,
      saints: await Promise.all(
        path.slugs.map(async (slug) => ({
          saint: await getSaintBySlug(slug),
          guide: getSaintLearningGuide(slug),
        })),
      ),
    })),
  );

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
            <Link href="/saints" prefetch={false} className="hover:text-gold">
              Saints directory
            </Link>
          </nav>

          <header className="mt-12 max-w-3xl">
            <p className="label text-gold">Read, compare, reflect</p>
            <h1 className="display-xl mt-6">Go beyond a saint’s name</h1>
            <p className="mt-8 text-xl leading-relaxed text-ink-2">
              Choose a question, read two lives and compare what you discover. These study
              pairings are not rankings or claims that the saints’ lives were alike.
            </p>
          </header>

          <nav aria-label="Reading paths" className="mt-12">
            <h2 className="label text-gold">Choose a path</h2>
            <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
              {paths.map((path, i) => (
                <a
                  key={path.title}
                  href={"#path-" + (i + 1)}
                  className="label text-ink-2 hover:text-gold"
                >
                  {path.title}
                </a>
              ))}
            </div>
          </nav>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="max-w-3xl">
          <section className="border rule bg-night-2 p-8">
            <h2 className="display-md">Keep three kinds of notes</h2>
            <ol className="mt-6 list-decimal space-y-3 pl-6 leading-relaxed text-ink-2">
              <li>
                <strong className="font-medium text-ink">What the source says:</strong> record
                the event or claim and its source.
              </li>
              <li>
                <strong className="font-medium text-ink">What remains uncertain:</strong> note
                approximate dates, later traditions and questions the source does not answer.
              </li>
              <li>
                <strong className="font-medium text-ink">Your response:</strong> write an
                interpretation or application in your own words. Do not turn it into a quotation
                attributed to the saint.
              </li>
            </ol>
          </section>

          {paths.map((path, i) => (
            <section
              key={path.title}
              id={"path-" + (i + 1)}
              className="mt-16 scroll-mt-24 border-t rule pt-10"
            >
              <p className="label text-gold">Reading path {i + 1}</p>
              <h2 className="display-lg mt-4">{path.title}</h2>
              <p className="mt-6 leading-relaxed text-ink-2">{path.question}</p>
              <ul className="my-8 border-t rule">
                {path.saints.map(({ saint, guide }) =>
                  saint && guide ? (
                    <li key={saint.slug} className="border-b rule py-6">
                      <h3 className="display-md">
                        <Link
                          prefetch={false}
                          href={"/saints/" + saint.slug}
                          className="hover:text-gold"
                        >
                          {saint.name}
                        </Link>
                      </h3>
                      <p className="mt-3 text-ink-2">{guide.reading.title}</p>
                      <Link
                        prefetch={false}
                        href={"/saints/" + saint.slug + "#sources"}
                        className="label mt-4 inline-block text-ink-2 hover:text-gold"
                      >
                        Biography sources
                      </Link>
                    </li>
                  ) : null,
                )}
              </ul>
              <h3 className="label text-gold">Try the comparison</h3>
              <p className="mt-3 leading-relaxed text-ink-2">{path.exercise}</p>
            </section>
          ))}

          <p className="mt-16 border-t rule pt-10 leading-relaxed text-ink-2">
            For a group, let everyone choose whether to share a personal application. Discuss the
            text without requiring private disclosures.
          </p>

          <div className="label mt-8 flex flex-wrap gap-x-8 gap-y-3 text-ink-2">
            <a href={LIVE + "/editorial-policy"} className="hover:text-gold">
              How these resources are prepared <span aria-hidden="true">↗</span>
            </a>
            <Link prefetch={false} href="/resources/teachers" className="hover:text-gold">
              Printable teaching resources
            </Link>
            <Link prefetch={false} href="/saints" className="hover:text-gold">
              Browse all saints
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
