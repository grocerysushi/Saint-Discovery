import type { Metadata } from "next";
import Link from "next/link";
import ConfirmationSaintPicker from "@/components/ConfirmationSaintPicker";
import { CONFIRMATION_FAQS, CONFIRMATION_PICKS } from "@/lib/confirmation-guide";
import { getAllSaints, getSaintBySlug } from "@/lib/saints";
import { plateFor } from "@/lib/plate";
import {
  SITE_NAME,
  absoluteUrl,
  breadcrumbJsonLd,
  faqPageSchema,
  serializeJsonLd,
  socialMetadata,
} from "@/lib/seo";

const PATH = "/confirmation-saint-guide";
const TITLE = "How to Choose a Confirmation Saint: Guide & Quiz";
const DESCRIPTION =
  "How to pick a Confirmation saint in five steps. Read a few lives, use the quiz for ideas, and compare a shortlist with your sponsor and your parish.";

/** The share card borrows the guide's own example saint. */
const SHARE_SAINT = "francis-of-assisi";

export async function generateMetadata(): Promise<Metadata> {
  const saint = await getSaintBySlug(SHARE_SAINT);
  const artwork = saint ? plateFor(saint) : null;
  return {
    title: TITLE,
    description: DESCRIPTION,
    ...socialMetadata({
      title: TITLE,
      description: DESCRIPTION,
      path: PATH,
      image: artwork?.src ?? null,
      imageAlt: artwork?.alt ?? null,
      type: "article",
    }),
  };
}

const STEPS = [
  {
    title: "Begin with prayer",
    text: "Ask the Holy Spirit for help as you prepare for Confirmation. Think about where you need to grow: patience, courage, generosity, a habit of prayer, or trust in God.",
  },
  {
    title: "Read a few lives",
    text: "Start with your baptismal name, someone you already admire, or one of the themes in this guide. Read the full biography and its sources. Notice the person’s choices and struggles, not just a famous story or patronage.",
  },
  {
    title: "Make a small shortlist",
    text: "Choose two or three people to learn about more deeply. You might recognize something of yourself in a saint, or feel challenged by a virtue you do not yet find easy.",
  },
  {
    title: "Talk with your sponsor",
    text: "Explain what draws you to each person. Ask your sponsor or catechist about your parish’s name requirements, deadlines, and any written reflection. Confirm your proposed choice with them.",
  },
  {
    title: "Put one virtue into practice",
    text: "Choose a concrete action: help someone quietly, set aside time for prayer, or show patience in a difficult conversation. Keep learning about your saint after Confirmation, too.",
  },
];

export default async function ConfirmationSaintGuide() {
  const saints = await getAllSaints();
  const candidates = CONFIRMATION_PICKS.map((pick) => {
    const saint = saints.find((entry) => entry.slug === pick.slug);
    if (!saint || saint.kind !== "saint") {
      throw new Error("Confirmation suggestion requires a reviewed Catholic saint: " + pick.slug);
    }
    return {
      ...pick,
      name: saint.name,
      description: saint.description ?? "",
      artwork: plateFor(saint),
    };
  });

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: TITLE,
      description: DESCRIPTION,
      url: absoluteUrl(PATH),
      mainEntityOfPage: absoluteUrl(PATH),
      author: { "@type": "Organization", name: SITE_NAME },
      citation: [
        "https://www.usccb.org/sites/default/files/flipbooks/uscca/files/assets/basic-html/page-234.html",
        "https://www.usccb.org/sites/default/files/flipbooks/catechism/523/",
      ],
    },
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Confirmation saint guide", path: PATH },
    ]),
    faqPageSchema(CONFIRMATION_FAQS.map((faq) => ({ question: faq.q, answer: faq.a }))),
  ];

  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />

      <section className="candle border-b rule">
        <div className="mx-auto max-w-7xl px-5 pt-16 pb-20 sm:px-8">
          <nav aria-label="Breadcrumb" className="label text-ink-2">
            <Link href="/" prefetch={false} className="hover:text-gold">
              Home
            </Link>
            <span aria-hidden="true"> / </span>
            <span className="text-ink">Confirmation saint guide</span>
          </nav>

          <header className="mt-12 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="label text-gold">Preparing for Confirmation</p>
              <h1 className="display-xl mt-6">
                Your Confirmation saint
                <br />starts with a story.
              </h1>
            </div>
            <div className="lg:col-span-5">
              <p className="text-xl leading-relaxed text-ink-2">
                Read a life. Keep a small shortlist. Bring your reflections to your sponsor.
              </p>
              <details className="mt-6 border-t rule pt-5">
                <summary className="label cursor-pointer text-ink-2 hover:text-gold">
                  Start with your parish’s guidance
                </summary>
                <p className="mt-4 leading-relaxed text-ink-2">
                  Your baptismal name may already offer a meaningful connection. A patron saint
                  offers an example of Christian life and someone whose intercession you can ask
                  for. Follow your parish’s requirements when choosing a name.
                </p>
                <a
                  href="#guide-sources"
                  className="label mt-4 inline-block text-gold hover:text-gold-deep"
                >
                  Read the Church sources
                </a>
              </details>
            </div>
          </header>

          <nav aria-label="On this page" className="mt-12 flex flex-wrap gap-x-8 gap-y-2">
            <a href="#explore-saints" className="label text-ink-2 hover:text-gold">
              Explore saints
            </a>
            <a href="#my-shortlist" className="label text-ink-2 hover:text-gold">
              Your reflection
            </a>
            <a href="#choosing" className="label text-ink-2 hover:text-gold">
              How to pick
            </a>
            <a href="#questions" className="label text-ink-2 hover:text-gold">
              Common questions
            </a>
          </nav>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <section id="explore-saints" aria-labelledby="explore-title" className="scroll-mt-24">
          <h2 id="explore-title" className="sr-only">
            Build your Confirmation saint shortlist
          </h2>
          <ConfirmationSaintPicker candidates={candidates} />
        </section>

        <aside className="mt-20 border rule bg-night-2 p-8">
          <p className="text-lg leading-relaxed text-ink-2">
            Leading a Confirmation group?{" "}
            <Link
              prefetch={false}
              href="/resources/teachers"
              className="text-gold underline underline-offset-4"
            >
              Get the free lesson plan and printable saint-reflection worksheet
            </Link>{" "}
            <span aria-hidden="true">↗</span>
          </p>
        </aside>

        <section id="choosing" aria-labelledby="choosing-title" className="mt-20 max-w-3xl scroll-mt-24">
          <p className="label text-gold">A thoughtful beginning</p>
          <h2 id="choosing-title" className="display-lg mt-4">
            How to pick a saint for Confirmation
          </h2>
          <ol className="mt-10 border-t rule">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-6 border-b rule py-6">
                <span aria-hidden="true" className="font-display text-3xl text-gold">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="display-md">{step.title}</h3>
                  <p className="mt-3 leading-relaxed text-ink-2">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="compare-title" className="mt-20 max-w-3xl border-t rule pt-10">
          <h2 id="compare-title" className="display-lg">Choosing between two saints</h2>
          <p className="mt-6 leading-relaxed text-ink-2">
            For each person on your shortlist, finish three sentences: “The event I want to
            understand is…”, “The virtue I want to practice is…”, and “One thing I will do this
            week is…”. Use an event you can trace to the biography’s sources.
          </p>
          <p className="mt-6 leading-relaxed text-ink-2">
            For example, after reading about{" "}
            <Link prefetch={false} href="/saints/francis-of-assisi" className="text-gold underline underline-offset-4">
              Francis of Assisi
            </Link>
            , you might choose a specific act of service. After reading about{" "}
            <Link prefetch={false} href="/saints/therese-of-lisieux" className="text-gold underline underline-offset-4">
              Thérèse of Lisieux
            </Link>
            , you might practice patience in an ordinary task. These are reflection examples, not
            a test with a correct winner.
          </p>
          <p className="mt-6 leading-relaxed text-ink-2">
            Bring the two answers to your sponsor. If one choice helps you explain both why the
            saint matters and how you hope to grow, you have a useful starting point. Confirm the
            name and any assignment requirements with your parish.
          </p>
        </section>

        <section className="mt-20 max-w-3xl border rule bg-night-2 p-8">
          <p className="label text-gold">Still looking for a starting point?</p>
          <h2 className="display-md mt-4">Let curiosity lead you to a story.</h2>
          <p className="mt-4 leading-relaxed text-ink-2">
            Our personality quiz can suggest another life to explore. Bring any result back to
            prayer, research, and a conversation with your sponsor.
          </p>
          <Link
            href="/quiz"
            prefetch={false}
            className="label mt-8 inline-block border border-gold/40 px-6 py-4 text-gold transition-colors hover:bg-gold/10"
          >
            Take the saint quiz <span aria-hidden="true">↗</span>
          </Link>
        </section>

        <section id="questions" aria-labelledby="questions-title" className="mt-20 max-w-3xl scroll-mt-24">
          <p className="label text-gold">Common questions</p>
          <h2 id="questions-title" className="display-lg mt-4">Before you choose</h2>
          <div className="mt-8 border-t rule">
            {CONFIRMATION_FAQS.map((faq) => (
              <details key={faq.q} className="border-b rule py-5">
                <summary className="display-md cursor-pointer">{faq.q}</summary>
                <p className="mt-4 leading-relaxed text-ink-2">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section
          id="guide-sources"
          aria-labelledby="sources-title"
          className="mt-20 max-w-3xl scroll-mt-24 border-t rule pt-10"
        >
          <h2 id="sources-title" className="display-md">Sources &amp; further reading</h2>
          <p className="mt-4 leading-relaxed text-ink-2">
            This guide offers reflection prompts for candidates and sponsors. Your parish provides
            the requirements for your preparation.
          </p>
          <ul className="mt-6 space-y-3">
            <li>
              <a
                href="https://www.usccb.org/sites/default/files/flipbooks/uscca/files/assets/basic-html/page-234.html"
                className="text-ink-2 underline underline-offset-4 hover:text-gold"
              >
                US Catholic Catechism for Adults, p. 206: Confirmation and the baptismal name
              </a>
            </li>
            <li>
              <a
                href="https://www.usccb.org/sites/default/files/flipbooks/catechism/523/"
                className="text-ink-2 underline underline-offset-4 hover:text-gold"
              >
                Catechism of the Catholic Church, §2156: the Christian name and patron saint
              </a>
            </li>
            <li>
              <a
                href="https://www.usccb.org/prayer-and-worship/sacraments-and-sacramentals/confirmation"
                className="text-ink-2 underline underline-offset-4 hover:text-gold"
              >
                USCCB: the Sacrament of Confirmation
              </a>
            </li>
          </ul>
          <p className="mt-6 text-sm leading-relaxed text-ink-3">
            Historical sources for each suggested saint appear on their biography page.
          </p>
        </section>
      </div>
    </main>
  );
}
