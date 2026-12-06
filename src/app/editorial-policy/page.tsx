import type { Metadata } from "next";
import Link from "next/link";
import { breadcrumbJsonLd, serializeJsonLd, socialMetadata } from "@/lib/seo";

const PATH = "/editorial-policy";
const TITLE = "Editorial approach & corrections";
const DESCRIPTION =
  "How Saint Discovery prepares biographies, uses sources and AI assistance, distinguishes history from tradition, and handles corrections.";

// Pages outside this build stay on the live site.
const LIVE = "https://www.saintdiscoveryquiz.com";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  ...socialMetadata({ title: TITLE, description: DESCRIPTION, path: PATH }),
};

const SECTIONS = [
  { id: "who-prepares", title: "Who prepares the content" },
  { id: "review-progress", title: "What has been reviewed" },
  { id: "human-review", title: "Qualified human review" },
  { id: "sources", title: "Sources and uncertainty" },
  { id: "source-lists", title: "How to read a source list" },
  { id: "reflection", title: "Reflection, prayers, and the quiz" },
  { id: "artwork", title: "Artwork and attribution" },
  { id: "corrections", title: "Corrections and updates" },
  { id: "free-access", title: "Free access, without ads" },
];

export default function EditorialPolicy() {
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
            <span className="text-ink">Editorial approach</span>
          </nav>

          <header className="mt-12 max-w-3xl">
            <p className="label text-gold">About our content</p>
            <h1 className="display-xl mt-6">Editorial approach &amp; corrections</h1>
            <p className="mt-8 text-xl leading-relaxed text-ink-2">
              How we use sources, distinguish history from tradition, and handle corrections.
            </p>
          </header>

          <nav aria-label="On this page" className="mt-12">
            <h2 className="label text-gold">On this page</h2>
            <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
              {SECTIONS.map((section) => (
                <a
                  key={section.id}
                  href={"#" + section.id}
                  className="label text-ink-2 hover:text-gold"
                >
                  {section.title}
                </a>
              ))}
            </div>
          </nav>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="max-w-3xl">
          <p className="leading-relaxed text-ink-2">
            Saint Discovery is an independent Catholic learning project. We publish saint
            biographies, practical faith guides, and a personality quiz to help readers begin
            exploring the saints. The site is not an official publication of a diocese, the
            Vatican, or the USCCB, and citing those organizations does not imply their endorsement.
          </p>

          <section id="who-prepares" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <p className="label text-gold">Who writes this?</p>
            <h2 className="display-lg mt-4">Who prepares the content</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                Content credited to Saint Discovery is published under the site’s name. AI tools
                assist with research, drafting, and editing, including biography revisions. The
                articles on our{" "}
                <a href={LIVE + "/blog"} className="text-gold underline underline-offset-4">
                  blog <span aria-hidden="true">↗</span>
                </a>
                , published on the live site, follow the same approach. A source link or a
                “source-reviewed” label is not a claim of independent human fact-checking,
                theological review, or ecclesiastical approval. We do not claim those reviews where
                they have not taken place.
              </p>
            </div>
          </section>

          <section id="review-progress" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <p className="label text-gold">What has been checked?</p>
            <h2 className="display-lg mt-4">What has been reviewed, and what remains</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                The directory combines brief reference entries and longer biographies. A short
                account can be appropriate when the surviving evidence is limited; adding length
                does not make it more reliable. Our source lists are a starting point for checking
                claims, not a certification of completeness.
              </p>
              <p>
                The October 4, 2026 content pass corrected repeated chronology in{" "}
                <Link
                  href="/saints/ignatius-of-loyola"
                  prefetch={false}
                  className="text-gold underline underline-offset-4"
                >
                  Ignatius of Loyola
                </Link>{" "}
                and expanded the account of{" "}
                <Link
                  href="/saints/peter-faber"
                  prefetch={false}
                  className="text-gold underline underline-offset-4"
                >
                  Peter Faber
                </Link>{" "}
                using Jesuit and Vatican publications. It also added tailored reading exercises for
                those two saints,{" "}
                <Link
                  href="/saints/francis-of-assisi"
                  prefetch={false}
                  className="text-gold underline underline-offset-4"
                >
                  Francis of Assisi
                </Link>{" "}
                and{" "}
                <Link
                  href="/saints/catherine-of-siena"
                  prefetch={false}
                  className="text-gold underline underline-offset-4"
                >
                  Catherine of Siena
                </Link>
                .
              </p>
              <p>
                This was a focused revision, not a fresh fact-check of every directory entry.
                Remaining work includes comparing single-source accounts with additional evidence
                where available, reviewing repetitive interpretations, and checking local feast
                calendars. Unknown feast dates remain unknown. Reading guides are available for a
                selection of profiles, not the whole directory.
              </p>
              <p>
                <Link
                  href="/resources/reading"
                  prefetch={false}
                  className="text-gold underline underline-offset-4"
                >
                  Explore the guided reading paths
                </Link>
              </p>
            </div>
          </section>

          <section id="human-review" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <p className="label text-gold">Who has reviewed it?</p>
            <h2 className="display-lg mt-4">Qualified human review and credit</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                No named qualified human review is currently credited for these directory
                biographies. A credential alone does not mean a person has reviewed a page. When a
                reviewer actually completes a review, we will identify their name, relevant
                qualification, review date, the pages or passages examined, and the kind of review
                performed, with their permission to publish the credit. Historical, theological,
                liturgical, and classroom-suitability reviews are different scopes; review of one
                passage does not imply approval of the whole site.
              </p>
              <p>
                A credit must apply to the version the reviewer examined. Later substantive changes
                will be identified as such rather than automatically inheriting that credit.
                Qualified historians, theologians, and liturgy specialists interested in reviewing
                material can contact{" "}
                <a
                  href="mailto:hello@saintdiscoveryquiz.com?subject=Qualified%20content%20review"
                  className="text-gold underline underline-offset-4"
                >
                  hello@saintdiscoveryquiz.com
                </a>{" "}
                with their relevant experience and proposed scope. We do not describe a volunteer
                review as diocesan approval or an imprimatur.
              </p>
            </div>
          </section>

          <section id="sources" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <p className="label text-gold">What do we rely on?</p>
            <h2 className="display-lg mt-4">Sources and historical uncertainty</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                Our research draws on Scripture, Vatican and bishops’ conference publications,
                dioceses, religious communities, and historical reference works. Biographies
                include a source list. Readers can follow those links to examine the evidence and
                context.
              </p>
              <p>
                Documented history, biblical accounts, and later devotional traditions do not have
                the same evidential basis. We aim to identify those differences, explain uncertain
                dates or identities, and avoid adding details simply to make a short historical
                record longer. Feast-day observances can differ by location and calendar; consult
                your parish for its liturgical celebration.
              </p>
            </div>
          </section>

          <section id="source-lists" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <p className="label text-gold">How much does a link prove?</p>
            <h2 className="display-lg mt-4">How to read a source list</h2>
            <ul className="mt-6 list-disc space-y-3 pl-6 leading-relaxed text-ink-2">
              <li>
                A saint’s writing or an official document can supply direct evidence for what it
                says. It does not automatically establish every later story about its author.
              </li>
              <li>
                A papal audience, homily or religious community’s biography often offers a later
                account and theological interpretation. It can be valuable without being an
                eyewitness record.
              </li>
              <li>
                Several links may repeat one earlier account. The number of links alone does not
                establish independent corroboration.
              </li>
              <li>
                A modern reflection exercise is our suggested response to a text. It is identified
                separately from the historical account and from the saint’s own words.
              </li>
            </ul>
          </section>

          <section id="reflection" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <p className="label text-gold">What is the quiz?</p>
            <h2 className="display-lg mt-4">Reflection, prayers, and the quiz</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                Practical exercises are suggestions for reflection. Original prayers should be
                identified as original rather than attributed to a saint. The quiz compares your
                answers with a set of spiritual traits to suggest a saint to explore. It is not a
                psychological assessment, a spiritual diagnosis, or an authoritative decision about
                your patron or Confirmation name.
              </p>
              <p>
                Use the{" "}
                <Link
                  href="/confirmation-saint-guide"
                  prefetch={false}
                  className="text-gold underline underline-offset-4"
                >
                  Confirmation guide
                </Link>{" "}
                alongside your parish’s requirements and conversations with your sponsor. Personal
                pastoral questions belong in a conversation with a priest or another appropriate
                adviser.
              </p>
            </div>
          </section>

          <section id="artwork" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <p className="label text-gold">Where do the images come from?</p>
            <h2 className="display-lg mt-4">Artwork and attribution</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                Historical artwork and photographs are credited on the biography, with links to
                their source and available license information. Reusable images are saved locally
                and resized for the web without cropping or retouching; the original attribution
                stays with the image. An artwork’s subject does not establish that it is a portrait
                made during the saint’s lifetime.
              </p>
              <p>
                Where we have not verified a reusable portrait, we use original AI-generated
                illustrations informed by the biography’s documented period, place and role. They
                are clearly labeled “AI illustration” or “AI-generated illustration” and are
                artistic interpretations, not historical portraits or evidence of a person’s
                appearance. The cross-and-light symbol remains a clearly labeled fallback if an
                image cannot load. Artwork does not verify the biography’s historical claims.
                Please report an incorrect credit or a rights concern with the page URL and the
                image in question.
              </p>
            </div>
          </section>

          <section id="corrections" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <p className="label text-gold">What if something is wrong?</p>
            <h2 className="display-lg mt-4">Corrections and updates</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                Send corrections to{" "}
                <a
                  href="mailto:hello@saintdiscoveryquiz.com?subject=Content%20correction"
                  className="text-gold underline underline-offset-4"
                >
                  hello@saintdiscoveryquiz.com
                </a>
                . Include the page URL, the passage you are questioning, and a reliable source or
                explanation. This helps us investigate the specific claim. Publication dates
                identify when a blog article first appeared; biography review dates identify the
                recorded content revision, not a guarantee that every claim is beyond dispute.
              </p>
              <p>
                The{" "}
                <a
                  href={LIVE + "/editorial-policy/corrections"}
                  className="text-gold underline underline-offset-4"
                >
                  directory corrections log <span aria-hidden="true">↗</span>
                </a>{" "}
                records substantive corrections and clarifications from October 3, 2026, with the
                previous presentation, the change, and how it was checked. It distinguishes a
                factual or technical correction from an explanation added to an already careful
                account. Reports under investigation are not presented as completed corrections.
              </p>
              <p>
                Our{" "}
                <a
                  href={LIVE + "/editorial-policy/feast-calendars"}
                  className="text-gold underline underline-offset-4"
                >
                  guide to feast calendars <span aria-hidden="true">↗</span>
                </a>{" "}
                explains why a saint’s recurring date, local observance, and liturgical rank can
                differ.
              </p>
            </div>
          </section>

          <section id="free-access" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <p className="label text-gold">What does it cost?</p>
            <h2 className="display-lg mt-4">Free access, without ads</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                The quiz, biographies, and learning resources are free to use. Saint Discovery does
                not display advertisements or load advertising networks. See our{" "}
                <Link
                  href="/privacy"
                  prefetch={false}
                  className="text-gold underline underline-offset-4"
                >
                  privacy policy
                </Link>{" "}
                for information about data and service providers.
              </p>
            </div>
          </section>

          <p className="mt-16 border-t rule pt-10">
            <Link
              href="/about"
              prefetch={false}
              className="label text-ink-2 hover:text-gold"
            >
              About Saint Discovery →
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
