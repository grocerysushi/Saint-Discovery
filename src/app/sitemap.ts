import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { getAllSaints } from "@/lib/saints";
import { getBiographyReview } from "@/lib/saint-reviews";
import { getSaintArtwork } from "@/lib/saint-artwork";
import { commemorationDays } from "@/lib/calendar";
import { DAILY_SOLEMNITIES, solemnityPlate } from "@/lib/daily-solemnities";
import { PATRON_TOPICS } from "@/lib/patronage";
import { PATRON_GUIDES } from "@/lib/patron-guides";
import educatorResources from "@/data/educator-resources.json";

export const revalidate = 86400;

// Bump when the catalogue meaningfully changes. A stable date keeps lastmod
// honest: stamping every URL with build time teaches Google to ignore it.
const CONTENT_UPDATED = new Date("2026-12-05");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const saints = await getAllSaints();
  const days = commemorationDays(saints);

  const core: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: CONTENT_UPDATED, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/birthday-saint"), lastModified: new Date("2026-12-11"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/quiz"), lastModified: CONTENT_UPDATED, changeFrequency: "monthly", priority: 0.9 },
    {
      url: absoluteUrl("/saints"),
      lastModified: CONTENT_UPDATED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: absoluteUrl("/patron-saint-of"),
      lastModified: CONTENT_UPDATED,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    // Changes every day, so it carries no lastmod rather than a misleading one.
    { url: absoluteUrl("/saint-of-day"), changeFrequency: "daily", priority: 0.9 },
    {
      url: absoluteUrl("/saint-of-day/archive"),
      lastModified: CONTENT_UPDATED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: absoluteUrl("/holy-days"),
      lastModified: new Date("2026-12-08"),
      changeFrequency: "monthly",
      priority: 0.85,
    },
    { url: absoluteUrl("/resources"), lastModified: new Date("2026-12-12"), changeFrequency: "monthly", priority: 0.8 },
    {
      url: absoluteUrl("/resources/reading"),
      lastModified: CONTENT_UPDATED,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: absoluteUrl("/confirmation-saint-guide"),
      lastModified: CONTENT_UPDATED,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    // Dated by the resources themselves, not by this build.
    {
      url: absoluteUrl("/resources/teachers"),
      lastModified: new Date(educatorResources.updated),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    // Standing pages: they change rarely and are not part of the catalogue.
    { url: absoluteUrl("/about"), lastModified: CONTENT_UPDATED, changeFrequency: "yearly", priority: 0.5 },
    {
      url: absoluteUrl("/editorial-policy"),
      lastModified: CONTENT_UPDATED,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    // Dated by the guide's own source comparison, not by this build.
    {
      url: absoluteUrl("/editorial-policy/feast-calendars"),
      lastModified: new Date("2026-10-03"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    { url: absoluteUrl("/privacy"), lastModified: CONTENT_UPDATED, changeFrequency: "yearly", priority: 0.4 },
  ];

  const dayEntries: MetadataRoute.Sitemap = days.map((day) => ({
    url: absoluteUrl("/saint-of-day/" + day.slug),
    lastModified: CONTENT_UPDATED,
    changeFrequency: "yearly",
    priority: 0.6,
  }));

  const saintEntries: MetadataRoute.Sitemap = saints
    .filter((saint) => saint.slug)
    .map((saint) => {
      // Historical artwork only: AI-generated likenesses and symbolic
      // placeholders stay out of image search as saint portraits.
      const artwork = getSaintArtwork(saint);
      const reviewedOn = getBiographyReview(saint.slug)?.reviewed_on;
      return {
        url: absoluteUrl("/saints/" + saint.slug),
        lastModified: new Date(reviewedOn ?? CONTENT_UPDATED),
        changeFrequency: "monthly",
        priority: 0.7,
        ...(!artwork.generated && !artwork.symbolic ? { images: [absoluteUrl(artwork.src)] } : {}),
      };
    });

  // A guide owns its slug, so /patron-saint-of/nurses is listed once, as a guide.
  const guideSlugs = new Set(PATRON_GUIDES.map((guide) => guide.slug));

  const patronEntries: MetadataRoute.Sitemap = PATRON_TOPICS.filter(
    (topic) => !guideSlugs.has(topic.slug),
  ).map((topic) => ({
    url: absoluteUrl("/patron-saint-of/" + topic.slug),
    lastModified: CONTENT_UPDATED,
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  // Each guide carries the date its sources were last checked.
  const guideEntries: MetadataRoute.Sitemap = PATRON_GUIDES.map((guide) => ({
    url: absoluteUrl("/patron-saint-of/" + guide.slug),
    lastModified: new Date(guide.reviewedOn),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const holyDayEntries: MetadataRoute.Sitemap = DAILY_SOLEMNITIES.map((solemnity) => {
    const artwork = solemnityPlate(solemnity);
    return {
      url: absoluteUrl("/holy-days/" + solemnity.slug),
      lastModified: new Date(solemnity.reviewedOn),
      changeFrequency: "monthly",
      priority: 0.8,
      ...(!artwork.generated && !artwork.symbolic ? { images: [absoluteUrl(artwork.src)] } : {}),
    };
  });

  return [...core, ...holyDayEntries, ...dayEntries, ...saintEntries, ...patronEntries, ...guideEntries];
}
