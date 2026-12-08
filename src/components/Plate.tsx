import Link from "next/link";
import type { ReactNode } from "react";
import { ViewTransition } from "react";
import { tidyCredit } from "@/lib/credit";

export interface PlateArtwork {
  src: string;
  srcSet?: string | null;
  width?: number | null;
  height?: number | null;
  alt: string;
  credit?: string | null;
  license?: string | null;
  source?: string | null;
  generated?: boolean;
  symbolic?: boolean;
}

/**
 * The attribution and the generated-or-symbolic disclosure the site is
 * required to carry. Shared by the framed plate and the full-bleed artwork so
 * neither can quietly lose it.
 */
function Credit({ artwork, className = "" }: { artwork: PlateArtwork; className?: string }) {
  const externalSource =
    typeof artwork.source === "string" && artwork.source.startsWith("http");

  return (
    <p className={"leading-relaxed text-ink-3 " + className}>
      {artwork.symbolic ? (
        <>
          <strong className="font-medium text-ink-2">Symbolic artwork. Not a portrait.</strong>{" "}
          Original cross and light illustration by Saint Discovery.
        </>
      ) : artwork.generated ? (
        <>
          <strong className="font-medium text-ink-2">
            AI-generated illustration. Artistic interpretation by Saint Discovery.
          </strong>
        </>
      ) : (
        <>
          {tidyCredit(artwork.credit)}
          {artwork.license ? " · " + artwork.license : ""}
        </>
      )}
      {externalSource ? (
        <>
          {" · "}
          <a
            href={artwork.source ?? undefined}
            className="underline underline-offset-4 hover:text-gold"
            rel="noreferrer"
          >
            Source <span aria-hidden="true">↗</span>
          </a>
        </>
      ) : null}
    </p>
  );
}

interface PlateProps {
  artwork: PlateArtwork;
  /** Roman or arabic plate number, shown as on a catalogue plate. */
  number?: string;
  caption?: string;
  /** The subject's name, set in display type under the artwork. */
  title?: string;
  /**
   * Where the plate leads. The link wraps the artwork and its title only: the
   * caption carries its own source link, and an anchor may not contain another.
   */
  href?: string;
  priority?: boolean;
  className?: string;
  sizes?: string;
  /** Frame ratio, so plates in a row share a baseline instead of ragging. */
  aspect?: string;
  /**
   * Shared-element name. Give the same name to the plate a link leads to and
   * the artwork morphs across the navigation. Never repeat a name on one page.
   */
  transitionName?: string;
}

/** An artwork presented as a captioned plate. */
export function Plate({
  artwork,
  number,
  caption,
  title,
  href,
  priority = false,
  className = "",
  sizes = "(max-width: 768px) 92vw, 42vw",
  aspect = "4 / 5",
  transitionName,
}: PlateProps) {
  const framed = aspect !== "auto";

  const frame = (
    <div
      className={framed ? "w-full overflow-hidden bg-night-3" : "w-full bg-night-3"}
      style={framed ? { aspectRatio: aspect } : undefined}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- artwork ships as pre-built local responsive variants, so there is nothing left for next/image to optimise */}
      <img
        src={artwork.src}
        srcSet={artwork.srcSet ?? undefined}
        sizes={artwork.srcSet ? sizes : undefined}
        alt={artwork.alt}
        width={artwork.width ?? undefined}
        height={artwork.height ?? undefined}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : undefined}
        className={framed ? "h-full w-full object-contain" : "w-full object-contain"}
      />
    </div>
  );

  const artworkNode = transitionName ? (
    <ViewTransition name={transitionName} share="morph" default="none">
      {frame}
    </ViewTransition>
  ) : (
    frame
  );

  const heading = title ? (
    <p
      className={
        "mt-4 font-display text-2xl transition-colors" + (href ? " group-hover:text-gold" : "")
      }
    >
      {title}
    </p>
  ) : null;

  return (
    <figure className={"plate " + className}>
      {href ? (
        <Link href={href} className="group block">
          {artworkNode}
          {heading}
        </Link>
      ) : (
        <>
          {artworkNode}
          {heading}
        </>
      )}
      <figcaption className="mt-3 border-t rule pt-3">
        {number ? <span className="label block text-gold">Plate {number}</span> : null}
        {caption ? <p className="mt-1 text-sm text-ink-2">{caption}</p> : null}
        <Credit artwork={artwork} className="mt-1 text-sm" />
      </figcaption>
    </figure>
  );
}

interface BleedProps {
  artwork: PlateArtwork;
  priority?: boolean;
  sizes?: string;
  className?: string;
  transitionName?: string;
  /** How much night is laid over the artwork. */
  veil?: "deep" | "soft" | "none";
  /** Show the credit over the foot of the image. */
  credit?: boolean;
  /** An atmospheric layer over the veil and under the content: it never covers the type. */
  layer?: ReactNode;
  children?: ReactNode;
}

const VEILS = {
  deep: "bg-gradient-to-t from-night via-night/60 to-transparent lg:bg-[linear-gradient(90deg,rgba(11,10,8,0.9)_0%,rgba(11,10,8,0.62)_40%,rgba(11,10,8,0.12)_68%,transparent_100%),linear-gradient(0deg,rgba(11,10,8,0.8)_0%,rgba(11,10,8,0.18)_28%,transparent_55%)]",
  soft: "bg-gradient-to-t from-night/65 via-transparent to-transparent",
  none: "",
};

/**
 * Artwork presented in full (never cropped) over a soft blurred ambient echo of
 * the painting so the entire work stays visible on both portrait and widescreen
 * screens. Never wrap this in a link: the credit carries its own source link.
 */
export function Bleed({
  artwork,
  priority = false,
  sizes = "100vw",
  className = "",
  transitionName,
  veil = "deep",
  credit = true,
  layer,
  children,
}: BleedProps) {
  const hasOverlayContent = Boolean(children);

  const image = (
    /* eslint-disable-next-line @next/next/no-img-element -- artwork ships as pre-built local responsive variants, so there is nothing left for next/image to optimise */
    <img
      src={artwork.src}
      srcSet={artwork.srcSet ?? undefined}
      sizes={artwork.srcSet ? sizes : undefined}
      alt={artwork.alt}
      width={artwork.width ?? undefined}
      height={artwork.height ?? undefined}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
      className={
        "h-full w-full object-contain drop-shadow-[0_24px_60px_rgba(0,0,0,0.65)] " +
        (hasOverlayContent ? "object-top lg:object-right" : "object-center")
      }
    />
  );

  return (
    <div className={"relative overflow-hidden bg-night " + className}>
      {/* Soft blurred ambient backdrop fills widescreen margins without cropping the painting. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={artwork.src}
          alt=""
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="h-full w-full scale-110 object-cover opacity-30 blur-2xl saturate-125"
        />
      </div>

      {/* Full, uncropped painting framed with breathing room above the credit bar. */}
      <div
        className={
          "absolute inset-0 " +
          (hasOverlayContent
            ? "px-4 pt-6 pb-12 sm:px-8 sm:pt-8 sm:pb-14 lg:pr-12"
            : "p-6 pb-14 sm:p-10 sm:pb-16")
        }
      >
        {transitionName ? (
          <ViewTransition name={transitionName} share="morph" default="none">
            {image}
          </ViewTransition>
        ) : (
          image
        )}
      </div>

      {veil !== "none" ? (
        <div aria-hidden="true" className={"pointer-events-none absolute inset-0 " + VEILS[veil]} />
      ) : null}
      {layer ? <div className="pointer-events-none absolute inset-0 z-[5]">{layer}</div> : null}
      <div className="relative z-10 h-full">{children}</div>
      {credit ? (
        <div className="absolute inset-x-4 bottom-3 z-10 text-right">
          <Credit artwork={artwork} className="text-xs" />
        </div>
      ) : null}
    </div>
  );
}
