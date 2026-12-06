import type { Metadata } from "next";
import Link from "next/link";
import { getAllSaints } from "@/lib/saints";
import { SITE_DESCRIPTION, breadcrumbJsonLd, serializeJsonLd, socialMetadata } from "@/lib/seo";

const PATH = "/about";
const TITLE = "About Saint Discovery";
const DESCRIPTION =
  "Learn about Saint Discovery, a free Catholic saint quiz and source-linked directory of saint biographies, feast days, and patronages.";

// Pages outside this build stay on the live site.
const LIVE = "https://www.saintdiscoveryquiz.com";
const CONTACT_EMAIL = "hello@saintdiscoveryquiz.com";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  ...socialMetadata({ title: TITLE, description: DESCRIPTION, path: PATH }),
};

export default async function AboutPage() {
  const saintCount = (await getAllSaints().catch(() => [])).length;

  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: TITLE, path: PATH },
            ]),
          ),
        }}
      />

      <section className="candle border-b rule">
        <div className="mx-auto max-w-7xl px-5 pt-16 pb-20 sm:px-8">
          <nav aria-label="Breadcrumb" className="label text-ink-2">
            <Link href="/" prefetch={false} className="hover:text-gold">
              Home
            </Link>
            <span aria-hidden="true"> / </span>
            <span className="text-ink">About</span>
          </nav>

          <header className="mt-12 max-w-3xl">
            <p className="label text-gold">Saint Discovery</p>
            <h1 className="display-xl mt-6">About Saint Discovery</h1>
            <p className="mt-8 text-xl leading-relaxed text-ink-2">{SITE_DESCRIPTION}</p>
          </header>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="max-w-3xl">
          <div className="space-y-5 leading-relaxed text-ink-2">
            <p>
              Saint Discovery began with a simple idea: the saints are not marble statues — they
              were real people with distinct personalities, struggles, and gifts, and every one of
              us has more in common with some of them than we might guess. The quiz matches your
              answers against six spiritual traits — contemplative, charitable, intellectual,
              courageous, joyful, and mystical — and suggests a saint to explore based on your
              answers. It is a starting point for reflection, not an authoritative choice of patron
              saint.
            </p>
            <p>
              Behind the quiz sits a growing directory of {saintCount > 0 ? saintCount + " " : ""}
              entries exploring recognized Catholic saints, including saints honored in Eastern
              Catholic traditions. Reviewed biographies link to sources, with feast days and
              patronages where documented. Whether you arrived here looking for a confirmation
              saint, the patron of your profession, or just five minutes of fun that turns into a
              friendship with someone who ran the race before you — welcome.
            </p>
            <p>
              The quiz is free, requires no account, and always will. Your result stays in the
              browser tab where you took it, so you can read a biography and come back to it without
              repeating the quiz, and nothing you answer is sent to a server. Our{" "}
              <Link href="/privacy" prefetch={false} className="text-gold underline underline-offset-4">
                privacy policy
              </Link>{" "}
              describes exactly what this build stores.
            </p>
            <p>
              Questions, corrections, or saint suggestions:{" "}
              <a
                href={"mailto:" + CONTACT_EMAIL}
                className="text-gold underline underline-offset-4"
              >
                {CONTACT_EMAIL}
              </a>
              . Corrections are especially welcome — hagiography is a field where legend and
              history intertwine, and we do our best to be honest about the difference.
            </p>
          </div>

          <section className="mt-16 border-t rule pt-10">
            <p className="label text-gold">Where to go next</p>
            <h2 className="display-lg mt-4">Learn, reflect, and keep exploring</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                Use the{" "}
                <Link
                  href="/confirmation-saint-guide"
                  prefetch={false}
                  className="text-gold underline underline-offset-4"
                >
                  Confirmation guide
                </Link>{" "}
                to compare possible patrons and prepare for a conversation with your sponsor. Our{" "}
                <Link
                  href="/resources/teachers"
                  prefetch={false}
                  className="text-gold underline underline-offset-4"
                >
                  teacher resources
                </Link>{" "}
                include a printable reflection worksheet and lesson guide. The{" "}
                <a href={LIVE + "/blog"} className="text-gold underline underline-offset-4">
                  blog <span aria-hidden="true">↗</span>
                </a>{" "}
                connects Catholic teaching and saint stories with practical questions.
              </p>
              <p>
                Saint Discovery is an independent project, not an official Church publication. AI
                tools assist with research and writing. Read our{" "}
                <Link
                  href="/editorial-policy"
                  prefetch={false}
                  className="text-gold underline underline-offset-4"
                >
                  editorial approach
                </Link>{" "}
                for how we use sources, describe uncertainty, and accept corrections. The site is
                ad-free. The quiz and learning resources remain free to use.
              </p>
            </div>
          </section>

          <div className="mt-16 flex flex-wrap items-center gap-6 border-t rule pt-10">
            <Link
              href="/quiz"
              className="label inline-block bg-gold px-8 py-5 text-night transition-colors hover:bg-gold-deep"
            >
              Take the saint quiz →
            </Link>
            <Link
              href="/saints"
              className="label inline-block border border-ink/40 px-8 py-5 text-ink transition-colors hover:bg-ink hover:text-night"
            >
              Browse all saints
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
