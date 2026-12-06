import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { getAllSaints, getSaintBySlug, getRelatedSaints } from "@/lib/saints";
import { canonicalSaintSlug } from "@/lib/saint-reviews";
import { plateFor, plateNames } from "@/lib/plate";
import { Bleed, Plate } from "@/components/Plate";
import { socialMetadata } from "@/lib/seo";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const saint = await getSaintBySlug(slug);
  if (!saint) return { title: "Saint not found" };
  const title = saint.name + " — a Saint Discovery quiz match";
  const description =
    "A saint match worth exploring: " + saint.name + ". Read their story, then take the free quiz to discover your own match.";
  const artwork = plateFor(saint);
  // A link preview needs the saint's artwork. The canonical is left out on
  // purpose: it would argue with the noindex on this page.
  const social = socialMetadata({
    title,
    description,
    path: "/quiz/results/" + saint.slug,
    image: artwork.src,
    imageAlt: artwork.alt,
    type: "article",
  });
  return {
    title,
    description,
    openGraph: social.openGraph,
    twitter: social.twitter,
    robots: { index: false, follow: true },
  };
}

export default async function SharedResultPage({ params }: PageProps) {
  const { slug } = await params;
  const saint = await getSaintBySlug(slug);
  if (!saint || saint.kind !== "saint" || saint.directory_only) notFound();
  if (canonicalSaintSlug(slug) !== saint.slug) {
    permanentRedirect("/quiz/results/" + encodeURIComponent(saint.slug));
  }

  const all = await getAllSaints();
  const related = getRelatedSaints(saint, all, 3);
  const [mainPlateName, ...relatedPlateNames] = plateNames([
    saint.slug,
    ...related.map((entry) => entry.slug),
  ]);

  return (
    <main id="main">
      <section>
        <Bleed
          artwork={plateFor(saint)}
          priority
          sizes="100vw"
          transitionName={mainPlateName}
          className="min-h-[80vh]"
        >
          <div className="mx-auto flex min-h-[80vh] max-w-7xl flex-col justify-end px-5 pt-16 pb-24 sm:px-8">
            <p className="label text-gold">A Saint Discovery quiz match</p>
            <h1 className="display-hero mt-6 max-w-5xl">{saint.name}</h1>
            {saint.feast_day ? (
              <p className="label mt-6 text-ink-2">Feast day · {saint.feast_day}</p>
            ) : null}
            <p className="mt-8 max-w-2xl text-xl leading-relaxed text-ink-2">
              Every result is an invitation to get to know a life. This is the saint match someone
              shared with you. Discover your own through the quiz.
            </p>
            <p className="mt-5 max-w-2xl text-ink-2">
              {saint.heroSummary ?? saint.description}
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href="/quiz"
                className="label bg-gold px-7 py-4 text-night transition-colors hover:bg-gold-deep"
              >
                Find my saint match →
              </Link>
              <Link
                href={"/saints/" + saint.slug}
                className="label border border-ink/40 px-7 py-4 text-ink transition-colors hover:bg-ink hover:text-night"
              >
                Read their story →
              </Link>
            </div>
            <p className="label mt-8 text-ink-3">Free · No account needed · About 3–5 minutes</p>
          </div>
        </Bleed>
      </section>

      {related.length > 0 ? (
        <section className="reveal border-t rule bg-night-2">
          <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
            <h2 className="display-lg">Get to know another saint</h2>
            <p className="mt-4 max-w-2xl text-ink-3">
              Related reading suggestions, not the original visitor&rsquo;s quiz scores.
            </p>
            <ul className="mt-14 grid gap-10 sm:grid-cols-3">
              {related.map((entry, index) => (
                <li key={entry.slug}>
                  <Plate
                    artwork={plateFor(entry)}
                    number={["II", "III", "IV"][index] ?? String(index + 2)}
                    sizes="(max-width: 640px) 92vw, 28vw"
                    transitionName={relatedPlateNames[index]}
                    href={"/saints/" + entry.slug}
                    title={entry.name}
                  />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </main>
  );
}
