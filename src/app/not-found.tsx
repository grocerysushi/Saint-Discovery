import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="candle mx-auto max-w-5xl px-5 py-32 sm:px-8 sm:py-44">
      <p className="label text-gold">Not found</p>
      <h1 className="display-xl mt-8">This page is not here.</h1>
      <p className="mt-8 max-w-xl text-xl leading-relaxed text-ink-2">
        The address may have changed, or the day you asked for carries no commemoration in this
        catalogue.
      </p>
      <div className="mt-12 flex flex-wrap items-center gap-6">
        <Link
          href="/quiz"
          className="label bg-gold px-8 py-5 text-night transition-colors hover:bg-gold-deep"
        >
          Take the saint quiz →
        </Link>
        <Link
          href="/saint-of-day"
          className="label text-ink-2 underline underline-offset-4 hover:text-gold"
        >
          Saint of the day
        </Link>
        <Link
          href="/saint-of-day/archive"
          className="label text-ink-2 underline underline-offset-4 hover:text-gold"
        >
          Browse the calendar
        </Link>
      </div>
    </main>
  );
}
