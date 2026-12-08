import Link from "next/link";
import { PrivacyChoices } from "@/components/PrivacyChoices";
import { SITE_NAME } from "@/lib/seo";

const SITE_LINKS = [
  { label: "About", href: "/about" },
  { label: "Editorial approach", href: "/editorial-policy" },
  { label: "Privacy", href: "/privacy" },
];

export function SiteFooter() {
  return (
    <footer className="border-t rule bg-night-2">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-10">
          <div className="max-w-sm">
            <p className="font-display text-2xl text-ink">{SITE_NAME}</p>
            <p className="mt-3 text-sm leading-relaxed text-ink-3">
              Saint Discovery is an independent project, not an official Church publication. AI
              tools assist with research and writing.
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-3">
            <Link href="/saint-of-day" className="label text-ink-2 hover:text-gold">
              Saint of the day
            </Link>
            <Link href="/holy-days" className="label text-ink-2 hover:text-gold">
              Holy days
            </Link>
            <Link href="/quiz" className="label text-ink-2 hover:text-gold">
              Take the quiz
            </Link>
            {SITE_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="label text-ink-2 hover:text-gold">
                {link.label}
              </Link>
            ))}
            <PrivacyChoices />
          </nav>
        </div>

        {/* The name set as a monument, so the page ends on its own subject. */}
        <p
          aria-hidden="true"
          className="display-xl mt-16 select-none text-ink/8"
        >
          Saint Discovery
        </p>

        <p className="mt-8 border-t rule pt-6 text-sm text-ink-3">© 2026 Saint Discovery.</p>
      </div>
    </footer>
  );
}
