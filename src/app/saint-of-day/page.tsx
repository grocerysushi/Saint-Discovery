import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllSaints } from "@/lib/saints";
import {
  commemorationDays,
  commemorationFor,
  dayDescription,
  daySlug,
  neighbouringDays,
} from "@/lib/calendar";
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
  const asked = { month: now.getMonth(), day: now.getDate() };
  const commemoration = commemorationFor(saints, asked.month, asked.day);
  return {
    saints,
    commemoration,
    // Set only when today itself carries no reviewed feast day.
    requested: commemoration && commemoration.offsetDays !== 0 ? asked : null,
    todaySlug: daySlug(asked.month, asked.day),
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const { commemoration } = await today();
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
  const { saints, commemoration, requested, todaySlug } = await today();
  if (!commemoration) notFound();
  const days = commemorationDays(saints);
  const { previous, next } = neighbouringDays(days, commemoration.slug);
  const saint = commemoration.saint;
  const description = dayDescription(saint, commemoration, requested);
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
