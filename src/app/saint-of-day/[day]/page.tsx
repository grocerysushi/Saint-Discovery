import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getAllSaints } from "@/lib/saints";
import {
  commemorationDays,
  commemorationFor,
  commemorationFromDay,
  commemorationsFor,
  dayDescription,
  daySlug,
  formatDay,
  neighbouringDays,
  parseDaySlug,
} from "@/lib/calendar";
import { fixedSolemnityForDay, solemnityPlate } from "@/lib/daily-solemnities";
import { plateFor } from "@/lib/plate";
import { DayView } from "@/components/DayView";
import {
  articleJsonLd,
  breadcrumbJsonLd,
  serializeJsonLd,
  socialMetadata,
} from "@/lib/seo";

interface PageProps {
  params: Promise<{ day: string }>;
}

/** Every day that carries a commemoration is built ahead of time. */
export async function generateStaticParams() {
  const saints = await getAllSaints();
  return commemorationDays(saints).map((entry) => ({ day: entry.slug }));
}

async function resolve(day: string) {
  const parsed = parseDaySlug(day);
  if (!parsed) return null;
  const canonical = daySlug(parsed.month, parsed.day);
  const saints = await getAllSaints();
  const days = commemorationDays(saints);
  const fixedSolemnity = fixedSolemnityForDay(parsed.month, parsed.day);
  const exact = days.find((entry) => entry.slug === canonical);

  if (fixedSolemnity) {
    const exactSaints = commemorationsFor(saints, parsed.month, parsed.day);
    const relatedSet = new Set(fixedSolemnity.relatedSaintSlugs);
    const relatedSaints = fixedSolemnity.relatedSaintSlugs
      .map((slug) => saints.find((entry) => entry.slug === slug))
      .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
    const alsoCommemorated = exactSaints.filter((entry) => !relatedSet.has(entry.slug));
    const anchor = exact?.slug ?? commemorationFor(saints, parsed.month, parsed.day)?.slug ?? canonical;
    return {
      solemnity: fixedSolemnity,
      date: parsed,
      slug: canonical,
      relatedSaints,
      alsoCommemorated,
      commemoration: exact ? commemorationFromDay(exact) : null,
      requested: null as { month: number; day: number } | null,
      ...neighbouringDays(days, anchor),
    };
  }

  if (exact) {
    return {
      solemnity: null,
      date: parsed,
      slug: canonical,
      relatedSaints: [],
      alsoCommemorated: [],
      commemoration: commemorationFromDay(exact),
      requested: null as { month: number; day: number } | null,
      ...neighbouringDays(days, canonical),
    };
  }
  // A day with no reviewed feast day still resolves, to the nearest day that
  // has one, so a link from a visitor's own date never dead-ends. That view is
  // noindex and canonicalised to the day it shows, so it adds nothing thin to
  // the index.
  const fallback = commemorationFor(saints, parsed.month, parsed.day);
  if (!fallback) return null;
  return {
    solemnity: null,
    date: { month: fallback.month, day: fallback.day },
    slug: fallback.slug,
    relatedSaints: [],
    alsoCommemorated: [],
    commemoration: fallback,
    requested: parsed,
    ...neighbouringDays(days, fallback.slug),
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { day } = await params;
  const resolved = await resolve(day);
  if (!resolved) return { title: "Saint not found" };
  const { solemnity, date, commemoration, requested } = resolved;
  const label = formatDay(date.month, date.day);

  if (solemnity) {
    const path = "/saint-of-day/" + resolved.slug;
    const title = solemnity.title + " — " + label;
    const artwork = solemnityPlate(solemnity);
    return {
      title,
      description: solemnity.seoDescription,
      ...socialMetadata({
        title,
        description: solemnity.seoDescription,
        path,
        image: artwork.symbolic ? null : artwork.src,
        imageAlt: artwork.alt,
        type: "article",
      }),
    };
  }

  const saint = commemoration!.saint;
  const path = "/saint-of-day/" + commemoration!.slug;
  const title = saint.name + " — saint of the day for " + label;
  const description = dayDescription(saint, commemoration!, requested);
  const artwork = plateFor(saint);
  return {
    title,
    description,
    ...socialMetadata({
      title,
      description,
      path,
      image: artwork.src,
      imageAlt: artwork.alt,
      type: "article",
    }),
    ...(requested ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function DayPage({ params }: PageProps) {
  const { day } = await params;
  const parsed = parseDaySlug(day);
  if (!parsed) notFound();
  // "december-05" and "december-5" are the same day; only one URL should rank.
  const canonical = daySlug(parsed.month, parsed.day);
  if (canonical !== day) permanentRedirect("/saint-of-day/" + canonical);

  const resolved = await resolve(day);
  if (!resolved) notFound();
  const { solemnity, date, relatedSaints, alsoCommemorated, commemoration, requested, previous, next } =
    resolved;

  if (solemnity) {
    const path = "/saint-of-day/" + canonical;
    const label = formatDay(date.month, date.day);
    const artwork = solemnityPlate(solemnity);

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd([
              articleJsonLd({
                headline: solemnity.title + " — " + label,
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
                { name: "Saint of the day", path: "/saint-of-day" },
                { name: label, path },
              ]),
            ]),
          }}
        />
        <DayView
          commemoration={null}
          solemnity={solemnity}
          date={date}
          relatedSaints={relatedSaints}
          alsoCommemorated={alsoCommemorated}
          previous={previous}
          next={next}
        />
      </>
    );
  }

  const saint = commemoration!.saint;
  const path = "/saint-of-day/" + commemoration!.slug;
  const description = dayDescription(saint, commemoration!, requested);
  const artwork = plateFor(saint);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd([
            articleJsonLd({
              headline:
                saint.name +
                " — saint of the day for " +
                formatDay(commemoration!.month, commemoration!.day),
              description,
              path,
              image: artwork.symbolic ? null : artwork.src,
              about: saint.name,
            }),
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Saint of the day", path: "/saint-of-day" },
              { name: formatDay(commemoration!.month, commemoration!.day), path },
            ]),
          ]),
        }}
      />
      <DayView
        commemoration={commemoration}
        previous={previous}
        next={next}
        requested={requested}
      />
    </>
  );
}
