import type { Metadata } from "next";
import Link from "next/link";
import { BirthdayFinder } from "@/components/BirthdayFinder";
import { Icon } from "@/components/Icons";
import { commemorationFor, MONTHS } from "@/lib/calendar";
import { getSaintArtwork } from "@/lib/saint-artwork";
import { thumbnailFor } from "@/lib/plate";
import { getAllSaints } from "@/lib/saints";
import { clampDescription, serializeJsonLd, socialMetadata, webPageJsonLd } from "@/lib/seo";

const title = "Birthday Saint Finder";
const description = "Find Catholic saints whose feast day falls on your birthday. Choose a month and day to discover a story and save a saint.";
const path = "/birthday-saint";

export const metadata: Metadata = {
  title,
  description,
  ...socialMetadata({ title, description, path, image: "/images/francis-assisi.webp", imageAlt: "Francis of Assisi with a dove" }),
};

export default async function BirthdayPage() {
  const saints = await getAllSaints();
  // Use the same eligibility, ordering and nearest-date rules as the daily calendar.
  // A leap year includes all possible birthdays. Only the index goes to the browser.
  const months = MONTHS.map((name, month) => ({
    name,
    days: Array.from({ length: new Date(2024, month + 1, 0).getDate() }, (_, i) => {
      const match = commemorationFor(saints, month, i + 1);
      if (!match) return null;
      const { saint } = match;
      return {
        feast: MONTHS[match.month] + " " + match.day,
        exact: match.offsetDays === 0,
        name: saint.name,
        slug: saint.slug,
        summary: clampDescription(saint.heroSummary || saint.description || "", 225),
        image: { ...getSaintArtwork(saint), ...thumbnailFor(saint) },
        others: match.others.map(({ name, slug }) => ({ name, slug })),
      };
    }),
  }));

  return (
    <main id="main" className="birthday-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(webPageJsonLd({ name: title, description, path })) }} />
      <div className="page-width">
        <header>
          <p className="label text-gold"><Icon name="calendar" /> Birthday saint finder</p>
          <h1 className="display-xl">Find your <em>birthday saint</em></h1>
          <p>Meet a saint whose feast falls on or near your birthday.</p>
        </header>
        <BirthdayFinder months={months} />
        <p className="birthday-note">
          A feast day commemorates a saint. It can differ from their birthday and may vary by location.{" "}
          <Link href="/editorial-policy/feast-calendars">How feast days work</Link>
        </p>
        <Link className="story-link" href="/saint-of-day/archive">Browse the feast calendar <Icon name="arrow" size={18} /></Link>
      </div>
    </main>
  );
}
