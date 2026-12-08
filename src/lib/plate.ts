import { getSaintArtwork } from "@/lib/saint-artwork";
import { preparedImage } from "@/lib/static-images";
import type { PlateArtwork } from "@/components/Plate";

/**
 * Hands out shared-element names, one per saint, in the order given.
 * A name may appear only once on a page: two plates carrying the same name
 * break the transition, so a repeat comes back undefined.
 */
export function plateNames(slugs: string[]): (string | undefined)[] {
  const seen = new Set<string>();
  return slugs.map((slug) => {
    if (seen.has(slug)) return undefined;
    seen.add(slug);
    return "plate-" + slug;
  });
}

/**
 * Resolves a saint's artwork to a locally hosted responsive image, so pages
 * never hotlink a third-party origin and never ship the image manifest.
 */
export function plateFor(saint: { slug: string; name: string }): PlateArtwork {
  const artwork = getSaintArtwork(saint);
  const prepared = preparedImage(artwork.src);
  const variants = prepared?.variants ?? [];
  const chosen =
    variants.find(([width]) => width === 768) ?? variants[variants.length - 1] ?? null;

  return {
    src: chosen ? chosen[1] : artwork.src,
    srcSet: variants.length
      ? variants.map(([width, src]) => src + " " + width + "w").join(", ")
      : null,
    width: prepared?.width ?? null,
    height: prepared?.height ?? null,
    alt: artwork.alt,
    credit: artwork.credit,
    license: artwork.license,
    source: artwork.source,
    generated: artwork.generated ?? false,
    symbolic: artwork.symbolic ?? false,
  };
}

/**
 * Resolves the smallest local WebP variant (~384w) for dense directory cards
 * so browsing the full saint catalogue stays fast and lightweight.
 */
export function thumbnailFor(saint: { slug: string; name: string }): {
  src: string;
  alt: string;
  symbolic: boolean;
} {
  const artwork = getSaintArtwork(saint);
  const prepared = preparedImage(artwork.src);
  const variants = prepared?.variants ?? [];
  const smallest = variants[0]?.[1];
  return {
    src: smallest ?? artwork.src,
    alt: artwork.alt,
    symbolic: artwork.symbolic ?? false,
  };
}
