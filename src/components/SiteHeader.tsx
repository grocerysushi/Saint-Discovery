import Link from "next/link";
import { GuidesMenu } from "@/components/GuidesMenu";

export function SiteHeader() {
  return (
    <header className="site-header sticky top-0 z-40 border-b rule bg-night/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4 sm:px-8">
        <Link href="/" className="group flex items-baseline gap-2.5">
          <span aria-hidden="true" className="text-lg text-gold">
            ✣
          </span>
          <span className="font-display text-xl tracking-tight text-ink transition-colors group-hover:text-gold">
            Saint Discovery
          </span>
        </Link>

        <nav aria-label="Primary" className="ml-auto flex flex-wrap items-center gap-x-7 gap-y-3">
          <Link
            href="/saints"
            className="label text-ink-2 transition-colors hover:text-gold"
          >
            Saints
          </Link>
          <Link
            href="/patron-saint-of"
            className="label text-ink-2 transition-colors hover:text-gold"
          >
            Patron saints
          </Link>
          <Link
            href="/saint-of-day"
            className="label text-ink-2 transition-colors hover:text-gold"
          >
            Saint of the day
          </Link>
          <GuidesMenu />
          <Link
            href="/quiz"
            className="label bg-gold px-5 py-3 text-night transition-colors hover:bg-gold-deep"
          >
            Take the quiz
          </Link>
        </nav>
      </div>
    </header>
  );
}
