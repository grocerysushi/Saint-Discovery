import type { Metadata } from "next";
import Link from "next/link";
import EducatorDownload from "@/components/EducatorDownload";
import TeachingSession from "@/components/TeachingSession";
import content from "@/data/educator-resources.json";
import { getSaintBySlug } from "@/lib/saints";
import { plateFor } from "@/lib/plate";
import {
  SITE_NAME,
  absoluteUrl,
  breadcrumbJsonLd,
  serializeJsonLd,
  socialMetadata,
} from "@/lib/seo";

const PATH = "/resources/teachers";
const TITLE = "Free Saint Worksheets & Confirmation Lesson Guide";
const DESCRIPTION =
  "Free printable saint activities, a sponsor conversation guide, and a Confirmation lesson for teachers and catechists. Read online or download, with no signup.";

// The source-checking activity works from Kateri Tekakwitha, so she shares the card.
const SHARE_SAINT = "kateri-tekakwitha";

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
    }),
  };
}

// Numbered references stay next to the teaching they support in the online edition.
function CitedText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[\d+(?:, \d+)*\])/g).map((part, index) =>
        /^\[\d/.test(part) ? (
          <span key={index}>
            [
            {part
              .slice(1, -1)
              .split(", ")
              .map((number, i) => (
                <span key={number}>
                  {i > 0 && ", "}
                  <a
                    href={"#teacher-source-" + number}
                    aria-label={"Source " + number}
                    className="text-gold underline underline-offset-4"
                  >
                    {number}
                  </a>
                </span>
              ))}
            ]
          </span>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

export default function TeacherResources() {
  const resources = [
    {
      ...content.worksheet,
      anchor: "worksheet",
      type: "Worksheet",
      label: "2 pages · Student worksheet",
      preview: "A life worth\nlearning from.",
      tagline: "READ · REFLECT · ACT",
      download: "Download worksheet (PDF)",
      online: "Read the worksheet online",
    },
    {
      ...content.lesson,
      anchor: "lesson",
      type: "Lesson plan",
      label: "3 pages · 45-minute lesson",
      preview: "A saint to\nwalk with.",
      tagline: "PREPARE · TEACH · FOLLOW UP",
      download: "Download lesson (PDF)",
      online: "Read the lesson online",
    },
    {
      ...content.sponsorGuide,
      anchor: "sponsor-guide",
      type: "Discussion guide",
      label: "1 page · Sponsor conversation",
      preview: "A conversation\nto remember.",
      tagline: "LISTEN · REFLECT · ENCOURAGE",
      download: "Download sponsor guide (PDF)",
      online: "Read the sponsor guide online",
    },
    {
      ...content.sourceActivity,
      anchor: "source-activity",
      type: "Activity",
      label: "1 page · Source-checking activity",
      preview: "Read closely.\nAsk questions.",
      tagline: "READ · CHECK · COMPARE",
      download: "Download source activity (PDF)",
      online: "Read the source activity online",
    },
  ];

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: TITLE,
      description: DESCRIPTION,
      url: absoluteUrl(PATH),
      hasPart: resources.map((resource) => ({
        "@type": "LearningResource",
        name: resource.title,
        description: resource.description,
        url: absoluteUrl(PATH + "#" + resource.anchor),
        learningResourceType: resource.type,
        inLanguage: "en",
        isAccessibleForFree: true,
        educationalLevel: ["Middle school", "High school"],
        audience: { "@type": "EducationalAudience", educationalRole: "teacher" },
        author: { "@type": "Organization", name: SITE_NAME },
        encoding: {
          "@type": "MediaObject",
          contentUrl: absoluteUrl("/downloads/educators/" + resource.filename),
          encodingFormat: "application/pdf",
        },
      })),
    },
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Teachers & catechists", path: PATH },
    ]),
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
            <span className="text-ink">Teachers &amp; catechists</span>
          </nav>

          <div className="mt-12 grid gap-12 lg:grid-cols-12">
            <header className="lg:col-span-7">
              <p className="label text-gold">For teachers &amp; catechists</p>
              <h1 className="display-xl mt-6">
                Bring a saint’s story
                <br />
                into your next lesson.
              </h1>
              <p className="mt-8 text-xl leading-relaxed text-ink-2">
                Free saint activities, sponsor conversation prompts, and a Confirmation lesson,
                ready to print or read online.
              </p>
              <p className="label mt-6 text-gold">
                Free to use. No signup. Print-friendly PDFs.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
                <a
                  href="#worksheet"
                  className="label bg-gold px-6 py-4 text-night transition-colors hover:bg-gold-deep"
                >
                  View the worksheet <span aria-hidden="true">↓</span>
                </a>
                <a
                  href="#lesson"
                  className="label text-ink-2 transition-colors hover:text-gold"
                >
                  Explore the lesson <span aria-hidden="true">↓</span>
                </a>
              </div>
              <p className="mt-8 border-t rule pt-6 text-sm leading-relaxed text-ink-3">
                Use printed worksheets for younger learners. Do not submit children’s names, email
                addresses or private reflections.
              </p>
            </header>
            <div className="lg:col-span-5">
              <TeachingSession />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <section aria-label="Download teaching resources">
          <div className="grid gap-8 md:grid-cols-2">
            {resources.map((resource) => (
              <article key={resource.filename} className="border rule bg-night-2 p-8">
                <div aria-hidden="true" className="border rule bg-night p-6">
                  <span className="label text-ink-3">{resource.tagline}</span>
                  <strong className="display-md mt-4 block whitespace-pre-line text-ink">
                    {resource.preview}
                  </strong>
                  <div className="mt-6 space-y-3">
                    <span className="block border-t rule" />
                    <span className="block border-t rule" />
                    <span className="block w-2/3 border-t rule" />
                  </div>
                  <small className="label mt-6 block text-ink-3">Saint Discovery</small>
                </div>
                <p className="label mt-8 text-gold">{resource.label}</p>
                <h2 className="display-md mt-4">{resource.title}</h2>
                <p className="mt-4 leading-relaxed text-ink-2">{resource.description}</p>
                <EducatorDownload filename={resource.filename}>
                  {resource.download}
                </EducatorDownload>
                <a
                  href={"#" + resource.anchor}
                  className="label mt-4 block text-ink-2 transition-colors hover:text-gold"
                >
                  {resource.online} <span aria-hidden="true">↓</span>
                </a>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="classroom-start"
          className="mt-20 max-w-3xl border-t rule pt-10"
        >
          <p className="label text-gold">A little preparation. A meaningful conversation.</p>
          <h2 id="classroom-start" className="display-lg mt-4">
            Start with your group.
          </h2>
          <ol className="mt-8 list-decimal space-y-4 pl-6 leading-relaxed text-ink-2">
            <li>
              <strong className="font-medium text-ink">Choose a life.</strong> Preview a biography
              from the{" "}
              <Link
                prefetch={false}
                href="/saints"
                className="text-gold underline underline-offset-4"
              >
                saints directory
              </Link>{" "}
              for your learners’ reading level.
            </li>
            <li>
              <strong className="font-medium text-ink">Print or share.</strong> Print on US Letter
              paper at actual size, or fit to A4. Attach the PDF or this page to a Google Classroom
              assignment.
            </li>
            <li>
              <strong className="font-medium text-ink">Make room for reflection.</strong> Learners
              can write on paper or answer in a separate document. Personal prayers and reflections
              can stay private.
            </li>
          </ol>
          <p className="mt-8 leading-relaxed text-ink-2">
            Designed for middle and high school groups, with adaptations for younger learners and
            adult OCIA. Use alongside your parish’s preparation program. The PDFs are printable
            documents, not interactive forms.
          </p>
        </section>

        <section
          id="worksheet"
          aria-labelledby="worksheet-heading"
          className="mt-20 max-w-3xl scroll-mt-24 border-t rule pt-10"
        >
          <p className="label text-gold">Student resource · Online edition</p>
          <h2 id="worksheet-heading" className="display-lg mt-4">
            {content.worksheet.title}
          </h2>
          {content.worksheet.pages.map((page) => (
            <div key={page.title} className="mt-10">
              <h3 className="display-md">{page.title}</h3>
              <p className="mt-4 leading-relaxed text-ink-2">{page.intro}</p>
              <ul className="mt-6 border-t rule">
                {page.fields.map((field) => (
                  <li key={field.label} className="border-b rule py-4 leading-relaxed text-ink-2">
                    {field.label}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="mt-8 leading-relaxed text-ink-2">
            Find a biography in the{" "}
            <Link
              prefetch={false}
              href="/saints"
              className="text-gold underline underline-offset-4"
            >
              saints directory
            </Link>
            , or explore the{" "}
            <Link
              prefetch={false}
              href="/saint-of-day"
              className="text-gold underline underline-offset-4"
            >
              Saint of the Day
            </Link>{" "}
            together.
          </p>
        </section>

        <section
          id="lesson"
          aria-labelledby="lesson-heading"
          className="mt-20 max-w-3xl scroll-mt-24 border-t rule pt-10"
        >
          <p className="label text-gold">Teacher resource · Online edition</p>
          <h2 id="lesson-heading" className="display-lg mt-4">
            {content.lesson.title}
          </h2>
          <p className="mt-6 leading-relaxed text-ink-2">{content.lesson.description}</p>
          <div className="mt-10 border-t rule">
            {content.lesson.pages.map((page, i) => (
              <details key={page.title} open={i === 0} className="border-b rule py-5">
                <summary className="display-md cursor-pointer">
                  <span className="text-gold">{String(i + 1).padStart(2, "0")}</span> · {page.title}
                </summary>
                <div className="mt-6 space-y-8">
                  {page.sections.map((section) => {
                    const parts = section.title.split(" | ");
                    const timing = parts.length > 1 ? parts[0] : null;
                    const heading = parts[parts.length - 1];
                    return (
                      <div key={section.title}>
                        {timing ? <p className="label text-gold">{timing}</p> : null}
                        <h3 className={timing ? "display-md mt-2" : "display-md"}>{heading}</h3>
                        {section.body.map((body) => (
                          <p key={body} className="mt-4 leading-relaxed text-ink-2">
                            <CitedText text={body} />
                          </p>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </details>
            ))}
          </div>
          <p className="mt-8 leading-relaxed text-ink-2">
            For a candidate’s next step, use the{" "}
            <Link
              prefetch={false}
              href="/confirmation-saint-guide"
              className="text-gold underline underline-offset-4"
            >
              Confirmation saint selection guide
            </Link>{" "}
            with their sponsor or catechist.
          </p>
        </section>

        {[
          {
            resource: content.sponsorGuide,
            id: "sponsor-guide",
            heading: "sponsor-guide-heading",
          },
          {
            resource: content.sourceActivity,
            id: "source-activity",
            heading: "source-activity-heading",
          },
        ].map(({ resource, id, heading }) => (
          <section
            key={id}
            id={id}
            aria-labelledby={heading}
            className="mt-20 max-w-3xl scroll-mt-24 border-t rule pt-10"
          >
            <p className="label text-gold">Teaching resource · Online edition</p>
            <h2 id={heading} className="display-lg mt-4">
              {resource.title}
            </h2>
            <p className="mt-6 leading-relaxed text-ink-2">{resource.description}</p>
            {resource.pages.map((page) => (
              <div key={page.title} className="mt-10">
                <h3 className="display-md">{page.title}</h3>
                <p className="mt-4 leading-relaxed text-ink-2">{page.intro}</p>
                <ul className="mt-6 border-t rule">
                  {page.fields.map((field) => (
                    <li key={field.label} className="border-b rule py-4 leading-relaxed text-ink-2">
                      {field.label}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {id === "source-activity" ? (
              <p className="mt-8 leading-relaxed text-ink-2">
                Worked example source:{" "}
                <a
                  href={content.sourceActivity.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gold underline underline-offset-4"
                >
                  {content.sourceActivity.source.label}
                </a>
                .
              </p>
            ) : null}
          </section>
        ))}

        <section aria-labelledby="teacher-sources" className="mt-20 max-w-3xl border-t rule pt-10">
          <h2 id="teacher-sources" className="display-md">
            Sources &amp; classroom use
          </h2>
          <ol className="mt-6 space-y-3">
            {content.sources.map((source, i) => (
              <li key={source.url} id={"teacher-source-" + (i + 1)} className="scroll-mt-24">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink-2 underline underline-offset-4 hover:text-gold"
                >
                  {i + 1}. {source.label}
                </a>
              </li>
            ))}
          </ol>
          <p className="mt-6 leading-relaxed text-ink-2">{content.permission}</p>
          <p className="mt-4 text-sm leading-relaxed text-ink-3">
            Prepared September 23, 2026. These independent teaching resources are not an official
            diocesan curriculum.
          </p>
        </section>
      </div>
    </main>
  );
}
