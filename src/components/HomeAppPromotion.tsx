export const APP_STORE_URL = "https://apps.apple.com/us/app/saint-discovery/id6828221648";

/**
 * The iPhone app, promoted on the home page as a quiet band in the site's own
 * palette. The phone floats: it rises, eases back and its shadow follows, so
 * the display never sits still. The motion is CSS only (see .app-phone in
 * globals.css) and stops for reduced motion.
 */
export default function HomeAppPromotion() {
  return (
    <section
      id="iphone-app"
      aria-labelledby="home-app-title"
      className="border-t rule bg-night scroll-mt-24"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-10 sm:px-8 min-[761px]:grid-cols-[minmax(0,36rem)_auto] min-[761px]:justify-center min-[761px]:gap-12 min-[761px]:py-12">
        <div className="max-w-xl">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- the approved App Store assets are already webp at their display size */}
            <img
              src="/app-promotion/app-icon.webp"
              alt="Saint Discovery app icon"
              width={64}
              height={64}
              className="h-11 w-11 rounded-[11px]"
            />
            <div>
              <p className="font-ui text-base font-medium text-ink">Saint Discovery</p>
              <p className="label mt-1 text-gold">Now available for iPhone</p>
            </div>
          </div>

          <h2
            id="home-app-title"
            className="mt-5 text-[clamp(1.5rem,2.4vw,2rem)] leading-[1.08] tracking-[-0.012em] text-ink"
          >
            Take Saint Discovery
            <br />
            with you
          </h2>

          <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
            A saint to meet. A story to explore. A moment to reflect. Make room for all three on
            your iPhone.
          </p>

          <ul className="mt-4 grid gap-1.5 text-[15px] text-ink-2">
            <li className="flex items-baseline gap-3">
              <span aria-hidden="true" className="text-gold">
                ✓
              </span>
              Discover your saint with the quiz
            </li>
            <li className="flex items-baseline gap-3">
              <span aria-hidden="true" className="text-gold">
                ✓
              </span>
              Explore biographies and patron-saint guides
            </li>
            <li className="flex items-baseline gap-3">
              <span aria-hidden="true" className="text-gold">
                ✓
              </span>
              Return for a daily moment of reflection
            </li>
          </ul>

          <a
            href={APP_STORE_URL}
            aria-label="View Saint Discovery on the App Store"
            className="label mt-6 inline-flex items-center gap-3 bg-gold px-5 py-3 text-night transition-colors hover:bg-gold-deep"
          >
            View on the App Store
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="14"
              height="14"
              className="size-[14px]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M6 18 18 6M6 6h12v12" />
            </svg>
          </a>

          <p className="mt-3 text-xs leading-relaxed text-ink-3">
            Free for iPhone · iOS 17+ · Ages 18+
          </p>
          <p className="mt-1 text-xs leading-relaxed text-ink-3">
            No account needed. You can also keep using the web quiz.
          </p>
        </div>

        <figure className="m-0 flex flex-col items-center">
          <div className="app-phone w-[140px] overflow-hidden rounded-[24px] border-[5px] border-[#1a0910] bg-[#f7f3e7] outline-1 outline-white/10 min-[761px]:w-[168px] min-[761px]:rounded-[28px]">
            {/* eslint-disable-next-line @next/next/no-img-element -- the approved App Store screenshot is already webp at its display size */}
            <img
              src="/app-promotion/app-home.webp"
              alt="Saint Discovery iPhone app showing the quiz introduction, Saint of the Day and Discover, Today, Explore and Settings tabs"
              width={598}
              height={1300}
              className="block h-auto w-full"
            />
          </div>
          <figcaption className="mt-3 text-xs text-ink-3">The Saint Discovery iPhone app</figcaption>
        </figure>
      </div>
    </section>
  );
}
