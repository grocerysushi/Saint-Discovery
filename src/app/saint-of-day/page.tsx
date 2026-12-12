import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { todayFor, type TodayProps } from "@/lib/today";
import { LocalDaySync } from "@/components/LocalDaySync";
import {
  commemorationDays,
  formatDay,
  type Commemoration,
  commemorationsFor,
  dayDescription,
  daySlug,
  neighbouringDays,
} from "@/lib/calendar";
import { solemnityPlate } from "@/lib/daily-solemnities";
import { plateFor } from "@/lib/plate";
import { DayView } from "@/components/DayView";
import {
  SITE_DESCRIPTION,
  articleJsonLd,
  breadcrumbJsonLd,
  serializeJsonLd,
  socialMetadata,
} from "@/lib/seo";

const PATH = "/saint-of-day";
const TITLE = "Saint of the day";

function readingDescription(commemoration: Commemoration, asked: { month: number; day: number }) {
  if (!commemoration.offsetDays) return dayDescription(commemoration.saint, commemoration);
  return `Featured for ${formatDay(asked.month, asked.day)}. ${commemoration.saint.name} is commemorated on ${formatDay(commemoration.month, commemoration.day)}.`;
}

export async function generateMetadata(props: TodayProps): Promise<Metadata> {
  const { solemnity, commemoration, asked } = await todayFor(props);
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
  const description = readingDescription(commemoration, asked);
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

export default async function SaintOfTheDayPage(props: TodayProps) {
  const { saints, key, asked, solemnity, commemoration, celebration } = await todayFor(props);
  const days = commemorationDays(saints);
  const { previous, next } = neighbouringDays(days, daySlug(asked.month, asked.day));

  if (solemnity) {
    const exactSaints = commemorationsFor(saints, asked.month, asked.day);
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
        <LocalDaySync dateKey={key} />
        <DayView
          commemoration={null}
          solemnity={solemnity}
          date={{ month: asked.month, day: asked.day }}
          relatedSaints={relatedSaints}
          alsoCommemorated={alsoCommemorated}
          previous={previous}
          next={next}
          isToday
        />
      </>
    );
  }

  if (!commemoration) notFound();
  const saint = commemoration.saint;
  const description = readingDescription(commemoration, asked);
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
      <LocalDaySync dateKey={key} />
      <DayView
        commemoration={commemoration}
        previous={previous}
        next={next}
        requested={commemoration.offsetDays ? asked : null}
        celebration={celebration}
        isToday
      />
    </>
  );
}
