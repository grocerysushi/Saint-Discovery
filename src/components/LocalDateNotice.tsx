"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

const MONTH_SLUGS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

function localDaySlug(): string {
  const now = new Date();
  return MONTH_SLUGS[now.getMonth()] + "-" + now.getDate();
}

// The date only changes at midnight, so there is nothing to subscribe to.
function subscribe(): () => void {
  return () => {};
}

/**
 * The page is cached on the server, which cannot know the visitor timezone.
 * Reading the date through useSyncExternalStore keeps the server render
 * intact and lets React correct it after hydration.
 */
export function LocalDateNotice({ serverSlug }: { serverSlug: string }) {
  const slug = useSyncExternalStore(subscribe, localDaySlug, () => serverSlug);
  if (slug === serverSlug) return null;

  return (
    <p className="mt-6 max-w-xl text-sm leading-relaxed text-ink-3">
      It is a different day where you are.{" "}
      <Link
        href={"/saint-of-day/" + slug}
        className="text-gold underline underline-offset-4 hover:text-ink"
      >
        See the saint for your day →
      </Link>
    </p>
  );
}
