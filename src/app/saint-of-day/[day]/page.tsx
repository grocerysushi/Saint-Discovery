import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getAllSaints } from "@/lib/saints";
import {
  commemorationDays,
  commemorationFor,
  commemorationFromDay,
  dayDescription,
  daySlug,
  formatDay,
  neighbouringDays,
  parseDaySlug,
} from "@/lib/calendar";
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
  const exact = days.find((entry) => entry.slug === canonical);
  if (exact) {
    return {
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
    commemoration: fallback,
    requested: parsed,
    ...neighbouringDays(days, fallback.slug),
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { day } = await params;
  const resolved = await resolve(day);
  if (!resolved) return { title: "Saint not found" };
  const { commemoration, requested } = resolved;
  const saint = commemoration.saint;
  const path = "/saint-of-day/" + commemoration.slug;
  const label = formatDay(commemoration.month, commemoration.day);
  const title = saint.name + " — saint of the day for " + label;
  const description = dayDescription(saint, commemoration, requested);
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
  const { commemoration, requested, previous, next } = resolved;
  const saint = commemoration.saint;
  const path = "/saint-of-day/" + commemoration.slug;
  const description = dayDescription(saint, commemoration, requested);
  const artwork = plateFor(saint);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd([
            articleJsonLd({
              headline:
                saint.name + " — saint of the day for " + formatDay(commemoration.month, commemoration.day),
              description,
              path,
              image: artwork.symbolic ? null : artwork.src,
              about: saint.name,
            }),
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Saint of the day", path: "/saint-of-day" },
              { name: formatDay(commemoration.month, commemoration.day), path },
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
