import type { Metadata } from "next";
import Link from "next/link";
import { getAllSaints, getSaintBySlug } from "@/lib/saints";
import { plateFor } from "@/lib/plate";
import { commemorationFor, formatDay } from "@/lib/calendar";
import { solemnityForCivilDate, solemnityPlate } from "@/lib/daily-solemnities";
import { Bleed } from "@/components/Plate";
import { CandleLightLazy } from "@/components/CandleLightLazy";
import { DecemberChristmasTree } from "@/components/DecemberChristmasTree";
import HomeAppPromotion from "@/components/HomeAppPromotion";
import { QUIZ_QUESTIONS } from "@/lib/quiz";
import {
  SHARE_FALLBACK_SAINT,
  SITE_DESCRIPTION,
  absoluteUrl,
  serializeJsonLd,
  websiteJsonLd,
} from "@/lib/seo";

// The page reads the date, so it is served from cache and refreshed hourly
// rather than rendered on every request.
export const revalidate = 3600;

const HERO = SHARE_FALLBACK_SAINT;

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getSaintBySlug(HERO);
  const image = hero ? plateFor(hero).src : null;
  return {
    description: SITE_DESCRIPTION,
    alternates: { canonical: "/" },
    openGraph: {
      url: absoluteUrl("/"),
      description: SITE_DESCRIPTION,
      ...(image ? { images: [{ url: absoluteUrl(image), alt: "Saint Francis of Assisi in prayer" }] } : {}),
    },
    twitter: { ...(image ? { images: [absoluteUrl(image)] } : {}) },
  };
}

export default async function HomePage() {
  const saints = await getAllSaints();
  const now = new Date();
  const isDecember = now.getMonth() === 11;
  const todaySolemnity = solemnityForCivilDate(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );
  const today = todaySolemnity ? null : commemorationFor(saints, now.getMonth(), now.getDate());
  const hero = await getSaintBySlug(HERO);

  // Two plates can only share a transition name if they show different saints.
  const heroTransition = today && today.saint.slug === HERO ? undefined : "plate-" + HERO;

  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(websiteJsonLd()) }}
      />

      {/* Hero: the artwork fills the frame and the question sits on top of it. */}
      {hero ? (
        <section>
          <Bleed
            artwork={plateFor(hero)}
            priority
            sizes="100vw"
            transitionName={heroTransition}
            className="min-h-[92vh]"
            layer={
              <>
                <CandleLightLazy />
                <DecemberChristmasTree initialIsDecember={isDecember} />
              </>
            }
          >
            <div className="mx-auto flex min-h-[92vh] max-w-7xl flex-col justify-end px-5 pt-24 pb-28 sm:px-8">
              <p className="label enter text-gold">A Catholic personality quiz</p>
              <h1 className="display-hero enter enter-1 mt-8 max-w-5xl">
                Whose story will speak to yours?
              </h1>
              <p className="enter enter-2 mt-8 max-w-xl text-xl leading-relaxed text-ink-2">
                The saints lived wonderfully different lives. Answer twenty short questions and
                meet one whose story, struggles and gifts resemble your own.
              </p>
              <div className="enter enter-3 mt-10 flex flex-wrap items-center gap-6">
                <Link
                  href="/quiz"
                  className="label bg-gold px-8 py-5 text-night transition-colors hover:bg-gold-deep"
                >
                  Take the saint quiz →
                </Link>
                <p className="label text-ink-2">
                  {QUIZ_QUESTIONS.length} questions · 3–5 minutes · Free
                </p>
              </div>
            </div>
          </Bleed>
        </section>
      ) : null}

      {/* The iPhone app, with the phone floating rather than sitting still. */}
      <HomeAppPromotion />

      {/* Today's solemnity (replaces Saint of the day on the days the 10 solemnities occur). */}
      {todaySolemnity ? (
        <section className="reveal border-t rule bg-night-2">
          <div className="grid lg:grid-cols-12">
            <div className="px-5 py-20 sm:px-8 lg:col-span-6 lg:py-32 lg:pr-16">
              <p className="label text-gold">
                Solemnity · {formatDay(now.getMonth(), now.getDate())}
              </p>
              <div className="relative mt-10">
                <p aria-hidden="true" className="display-numeral select-none text-ink/8">
                  {String(now.getDate()).padStart(2, "0")}
                </p>
                <h2 className="display-xl relative -mt-8 sm:-mt-14">{todaySolemnity.title}</h2>
              </div>
              <p className="mt-8 max-w-xl text-xl leading-relaxed text-ink-2">
                {todaySolemnity.summary}
              </p>
              <p className="label mt-4 text-ink-3">U.S. status · {todaySolemnity.usStatus}</p>
              <div className="mt-10 flex flex-wrap items-center gap-6">
                <Link
                  href={"/holy-days/" + todaySolemnity.slug}
                  className="label border border-ink/40 px-6 py-4 text-ink transition-colors hover:bg-ink hover:text-night"
                >
                  Read about this solemnity →
                </Link>
                <Link
                  href="/holy-days"
                  className="label text-ink-3 underline underline-offset-4 hover:text-gold"
                >
                  All 10 holy days
                </Link>
                <Link
                  href="/saint-of-day/archive"
                  className="label text-ink-3 underline underline-offset-4 hover:text-gold"
                >
                  Browse the calendar
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <Bleed
                artwork={solemnityPlate(todaySolemnity)}
                sizes="(max-width: 1024px) 100vw, 50vw"
                veil="soft"
                className="h-full min-h-[70vh]"
              />
            </div>
          </div>
        </section>
      ) : today ? (
        <section className="reveal border-t rule bg-night-2">
          <div className="grid lg:grid-cols-12">
            <div className="px-5 py-20 sm:px-8 lg:col-span-6 lg:py-32 lg:pr-16">
              <p className="label text-gold">
                {today.offsetDays === 0 ? "Saint of the day" : "Recently commemorated"} ·{" "}
                {formatDay(today.month, today.day)}
              </p>
              <div className="relative mt-10">
                <p aria-hidden="true" className="display-numeral select-none text-ink/8">
                  {String(today.day).padStart(2, "0")}
                </p>
                <h2 className="display-xl relative -mt-8 sm:-mt-14">{today.saint.name}</h2>
              </div>
              <p className="mt-8 max-w-xl text-xl leading-relaxed text-ink-2">
                {today.saint.heroSummary ?? today.saint.description}
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-6">
                <Link
                  href={"/saints/" + today.saint.slug}
                  className="label border border-ink/40 px-6 py-4 text-ink transition-colors hover:bg-ink hover:text-night"
                >
                  Read the life →
                </Link>
                <Link
                  href="/saint-of-day/archive"
                  className="label text-ink-3 underline underline-offset-4 hover:text-gold"
                >
                  Browse the calendar
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <Bleed
                artwork={plateFor(today.saint)}
                sizes="(max-width: 1024px) 100vw, 50vw"
                transitionName={"plate-" + today.saint.slug}
                veil="soft"
                className="h-full min-h-[70vh]"
              />
            </div>
          </div>
        </section>
      ) : null}

      {/* Close: one invitation, with the warmth at the top of the band. */}
      <section className="candle border-t rule">
        <div className="mx-auto max-w-7xl px-5 py-28 text-center sm:px-8 sm:py-40">
          <p className="label text-gold">Twenty questions · One life</p>
          <h2 className="display-lg mx-auto mt-6 max-w-4xl">
            Meet the saint whose story resembles yours.
          </h2>
          <Link
            href="/quiz"
            className="label mt-12 inline-block bg-gold px-8 py-5 text-night transition-colors hover:bg-gold-deep"
          >
            Take the saint quiz →
          </Link>
        </div>
      </section>
    </main>
  );
}
