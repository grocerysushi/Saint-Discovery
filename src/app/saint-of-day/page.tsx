import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllSaints } from "@/lib/saints";
import {
  commemorationDays,
  commemorationFor,
  commemorationsFor,
  dayDescription,
  daySlug,
  neighbouringDays,
} from "@/lib/calendar";
import { solemnityForCivilDate, solemnityPlate } from "@/lib/daily-solemnities";
import { plateFor } from "@/lib/plate";
import { DayView } from "@/components/DayView";
import {
  SITE_DESCRIPTION,
  articleJsonLd,
  breadcrumbJsonLd,
  serializeJsonLd,
  socialMetadata,
} from "@/lib/seo";

// The page reads the date, so it is served from cache and refreshed hourly
// rather than rendered on every request.
export const revalidate = 3600;

const PATH = "/saint-of-day";
const TITLE = "Saint of the day";

async function today() {
  const saints = await getAllSaints();
  const now = new Date();
  const asked = { year: now.getFullYear(), month: now.getMonth(), day: now.getDate() };
  const solemnity = solemnityForCivilDate(asked.year, asked.month, asked.day);
  const exactSaints = commemorationsFor(saints, asked.month, asked.day);
  const commemoration = commemorationFor(saints, asked.month, asked.day);
  return {
    saints,
    asked,
    solemnity,
    exactSaints,
    commemoration,
    // Set only when today itself carries no reviewed feast day.
    requested: commemoration && commemoration.offsetDays !== 0 ? asked : null,
    todaySlug: daySlug(asked.month, asked.day),
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const { solemnity, commemoration } = await today();
  if (solemnity) {
    const artwork = solemnityPlate(solemnity);
    return {
      title: solemnity.title + " — " + TITLE,
      description: solemnity.seoDescription,
      ...socialMetadata({
        title: TITLE + ": " + solemnity.title,
        description: solemnity.seoDescription,
        path: PATH,
        image: artwork.symbolic ? null : artwork.src,
        imageAlt: artwork.alt,
        type: "article",
      }),
    };
  }
  if (!commemoration) {
    return {
      title: TITLE,
      description: SITE_DESCRIPTION,
      ...socialMetadata({ title: TITLE, description: SITE_DESCRIPTION, path: PATH }),
    };
  }
  const saint = commemoration.saint;
  const description = dayDescription(saint, commemoration);
  const artwork = plateFor(saint);
  return {
    title: TITLE,
    description,
    ...socialMetadata({
      title: TITLE + ": " + saint.name,
      description,
      path: PATH,
      image: artwork.src,
      imageAlt: artwork.alt,
      type: "article",
    }),
  };
}

export default async function SaintOfTheDayPage() {
  const { saints, asked, solemnity, exactSaints, commemoration, requested, todaySlug } =
    await today();
  if (!solemnity && !commemoration) notFound();
  const days = commemorationDays(saints);
  const anchorSlug = commemoration?.slug ?? todaySlug;
  const { previous, next } = neighbouringDays(days, anchorSlug);

  if (solemnity) {
    const artwork = solemnityPlate(solemnity);
    const relatedSet = new Set(solemnity.relatedSaintSlugs);
    const relatedSaints = solemnity.relatedSaintSlugs
      .map((slug) => saints.find((entry) => entry.slug === slug))
      .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
    const alsoCommemorated = exactSaints.filter((entry) => !relatedSet.has(entry.slug));

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd([
              articleJsonLd({
                headline: TITLE + ": " + solemnity.title,
                description: solemnity.seoDescription,
                path: PATH,
                image: artwork.symbolic ? null : artwork.src,
                dateModified: solemnity.reviewedOn,
                about: solemnity.title,
                aboutType: "Thing",
                citations: solemnity.sources.map((source) => source.url),
              }),
              breadcrumbJsonLd([
                { name: "Home", path: "/" },
                { name: TITLE, path: PATH },
              ]),
            ]),
          }}
        />
        <DayView
          commemoration={null}
          solemnity={solemnity}
          date={{ month: asked.month, day: asked.day }}
          relatedSaints={relatedSaints}
          alsoCommemorated={alsoCommemorated}
          previous={previous}
          next={next}
          isToday
          todaySlug={todaySlug}
        />
      </>
    );
  }

  const saint = commemoration!.saint;
  const description = dayDescription(saint, commemoration!, requested);
  const artwork = plateFor(saint);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd([
            articleJsonLd({
              headline: TITLE + ": " + saint.name,
              description,
              path: PATH,
              image: artwork.symbolic ? null : artwork.src,
              about: saint.name,
            }),
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: TITLE, path: PATH },
            ]),
          ]),
        }}
      />
      <DayView
        commemoration={commemoration}
        previous={previous}
        next={next}
        requested={requested}
        isToday
        todaySlug={todaySlug}
      />
    </>
  );
}
