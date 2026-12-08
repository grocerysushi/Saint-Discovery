import type { Metadata } from "next";

/** The canonical origin. Every canonical, sitemap entry and JSON-LD node uses it. */
export const SITE_URL = "https://www.saintdiscoveryquiz.com";
export const SITE_NAME = "Saint Discovery";

/** The saint whose artwork stands in for a page that has no saint of its own. */
export const SHARE_FALLBACK_SAINT = "francis-of-assisi";

export const SITE_DESCRIPTION =
  "A free Catholic personality quiz that introduces you to a saint whose life, struggles and gifts resemble your own.";

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

/** Trims to a whole word, so a search description is never cut mid-word. */
export function clampDescription(value: string, max = 155): string {
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  const kept = space > max * 0.6 ? cut.slice(0, space) : cut;
  return kept.replace(/[.,;:!?—–-]+$/, "") + "…";
}

/** JSON-LD is injected as markup, so it must not be able to close its own script element. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

function publisher() {
  return { "@type": "Organization", name: SITE_NAME, url: SITE_URL };
}

function siteRef() {
  return { "@type": "WebSite", name: SITE_NAME, url: SITE_URL };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    inLanguage: "en",
    publisher: publisher(),
  };
}

export function webPageJsonLd(input: { name: string; description: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    isPartOf: siteRef(),
    inLanguage: "en",
  };
}

export function collectionJsonLd(input: {
  name: string;
  description: string;
  path: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    isPartOf: siteRef(),
    inLanguage: "en",
  };
}

export function articleJsonLd(input: {
  headline: string;
  description: string;
  path: string;
  image?: string | null;
  dateModified?: string | null;
  about?: string | null;
  aboutType?: "Person" | "Thing";
  citations?: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.headline,
    description: input.description,
    url: absoluteUrl(input.path),
    mainEntityOfPage: absoluteUrl(input.path),
    ...(input.image ? { image: [absoluteUrl(input.image)] } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
    ...(input.about ? { about: { "@type": input.aboutType ?? "Person", name: input.about } } : {}),
    ...(input.citations?.length ? { citation: input.citations } : {}),
    author: publisher(),
    publisher: publisher(),
    isPartOf: siteRef(),
    inLanguage: "en",
  };
}

export function faqPageSchema(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export interface SocialInput {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  imageAlt?: string | null;
  type?: "website" | "article";
}

/**
 * Canonical, Open Graph and Twitter in one shape, so a page cannot set one and
 * forget the others.
 */
export function socialMetadata(
  input: SocialInput,
): Pick<Metadata, "alternates" | "openGraph" | "twitter"> {
  const images = input.image
    ? [{ url: absoluteUrl(input.image), ...(input.imageAlt ? { alt: input.imageAlt } : {}) }]
    : [];
  return {
    alternates: { canonical: input.path },
    openGraph: {
      type: input.type ?? "website",
      siteName: SITE_NAME,
      locale: "en_US",
      url: absoluteUrl(input.path),
      title: input.title,
      description: input.description,
      ...(images.length ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      ...(images.length ? { images: images.map((image) => image.url) } : {}),
    },
  };
}
