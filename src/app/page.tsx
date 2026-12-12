import type { Metadata } from "next";
import Link from "next/link";
import { getAllSaints, getSaintBySlug } from "@/lib/saints";
import { plateFor } from "@/lib/plate";
import { commemorationFor, MONTHS } from "@/lib/calendar";
import { solemnityForCivilDate, solemnityPlate } from "@/lib/daily-solemnities";
import { Credit } from "@/components/Plate";
import { Icon } from "@/components/Icons";
import { QuizInvitation } from "@/components/QuizInvitation";
import { SaveSaint } from "@/components/SavedSaints";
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
  const story = todaySolemnity ? {
    title: todaySolemnity.title,
    label: "Solemnity",
    date: MONTHS[now.getMonth()] + " " + now.getDate(),
    summary: todaySolemnity.summary,
    href: "/holy-days/" + todaySolemnity.slug,
    artwork: solemnityPlate(todaySolemnity),
  } : today ? {
    title: today.saint.name,
    label: today.offsetDays === 0 ? "Saint of the day" : "Nearby feast day",
    date: MONTHS[today.month] + " " + today.day,
    summary: today.saint.heroSummary ?? today.saint.description,
    href: "/saints/" + today.saint.slug,
    artwork: plateFor(today.saint),
  } : null;

  const destinations = [
    { href: "/birthday-saint", title: "Birthday saint finder", note: "Look up the feast on your birthday", icon: "calendar" },
    { href: "/saints", title: "Saints directory", note: `Explore all ${saints.length} biographies`, icon: "book" },
    { href: "/patron-saint-of", title: "Patron saints", note: "Find a saint by cause or vocation", icon: "heart" },
    { href: "/confirmation-saint-guide", title: "Confirmation guide", note: "Choose a saint to walk with you", icon: "cross" },
  ] as const;

  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(websiteJsonLd()) }} />
      <section className="home-hero">
        <div className="fresco">
          {/* eslint-disable-next-line @next/next/no-img-element -- precompressed local artwork */}
          <img src="/images/francis-assisi.webp" width="1774" height="887" fetchPriority="high"
            alt="St. Francis of Assisi holding a dove above the hills of Assisi" />
          <div className="absolute inset-0 pointer-events-none"><CandleLightLazy /></div>
          <details className="fresco-credit">
            <summary>St. Francis of Assisi <span aria-hidden="true">ⓘ</span></summary>
            <p>AI-generated illustration by Saint Discovery.</p>
            <Link href={"/saints/" + HERO}>Read his story →</Link>
          </details>
        </div>
        <div className="page-width hero-inner">
          <div className="hero-copy">
            <p className="label quiz-kicker"><span aria-hidden="true">✦</span> Catholic personality quiz</p>
            <h1>Which saint<br /><em>are you?</em></h1>
            <p className="hero-intro">Discover a Catholic saint whose story, struggles, and gifts reflect your own.</p>
            <QuizInvitation />
            <ul className="quiz-facts">
              <li><Icon name="list" size={17} />{QUIZ_QUESTIONS.length} questions</li>
              <li><Icon name="clock" size={16} />3–5 minutes</li>
              <li><Icon name="check" size={17} />Free</li>
            </ul>
          </div>
        </div>
      </section>

      <div className="page-width home-discover">
        {story && (
          <section className="daily">
            <div className="section-heading">
              <h2><Icon name="sun" size={29} /><Link href="/saint-of-day">{story.label}</Link></h2>
              <Link className="calendar-link" href="/saint-of-day/archive" title="Browse the calendar">
                <Icon name="calendar" size={17} />{story.date}
              </Link>
            </div>
            <div className="daily-content">
              <figure>
                <Link href={story.href} className="daily-picture">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local responsive art */}
                  <img src={story.artwork.src} srcSet={story.artwork.srcSet ?? undefined} sizes="200px"
                    alt={story.artwork.alt} loading="lazy" />
                </Link>
                <details className="art-credit">
                  <summary>Artwork credit</summary>
                  <Credit artwork={story.artwork} />
                </details>
              </figure>
              <div>
                <h3><Link href={story.href}>{story.title}</Link></h3>
                <p className="daily-summary">{story.summary}</p>
                {todaySolemnity && <p className="mt-2 text-sm text-ink-3">U.S. status · {todaySolemnity.usStatus}</p>}
                <div className="daily-actions">
                  <Link className="story-link" href={story.href}>
                    {todaySolemnity ? "Read the guide" : "Read the story"} <Icon name="arrow" size={18} />
                  </Link>
                  {today && <SaveSaint slug={today.saint.slug} name={today.saint.name} />}
                  {todaySolemnity && <Link className="story-link" href="/holy-days">All 10 holy days</Link>}
                </div>
              </div>
            </div>
          </section>
        )}
        <section className="explore">
          <div className="section-heading"><h2><Icon name="compass" size={26} />Explore</h2><Link className="calendar-link" href="/resources">All resources <Icon name="arrow" size={16} /></Link></div>
          {destinations.map(item => (
            <Link href={item.href} key={item.href} prefetch={false}>
              <span className="explore-icon"><Icon name={item.icon} size={22} /></span>
              <div><h3>{item.title}</h3><p>{item.note}</p></div>
              <Icon name="arrow" size={19} />
            </Link>
          ))}
        </section>
      </div>
      <HomeAppPromotion />
      <section className="closing">
        <DecemberChristmasTree initialIsDecember={isDecember} />
        <div className="page-width">
          <h2 className="display-lg">Who will you discover?</h2>
          <p>Take a few minutes to meet your saint. No account needed.</p>
          <QuizInvitation />
        </div>
      </section>
    </main>
  );
}
