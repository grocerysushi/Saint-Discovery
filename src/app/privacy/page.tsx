import type { Metadata } from "next";
import Link from "next/link";
import { breadcrumbJsonLd, serializeJsonLd, socialMetadata } from "@/lib/seo";

const PATH = "/privacy";
const TITLE = "Privacy Policy";
const DESCRIPTION =
  "How this build of Saint Discovery handles data: quiz progress kept in your browser tab, no analytics, no cookies, and no email collection.";

// Pages outside this build stay on the live site.
const LIVE = "https://www.saintdiscoveryquiz.com";
const CONTACT_EMAIL = "hello@saintdiscoveryquiz.com";
const EFFECTIVE_DATE = "December 5, 2026";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  ...socialMetadata({ title: TITLE, description: DESCRIPTION, path: PATH }),
};

const SECTIONS = [
  { id: "short-version", title: "The short version" },
  { id: "browser", title: "What stays in your browser" },
  { id: "servers", title: "What our servers receive" },
  { id: "cookies", title: "Cookies and analytics" },
  { id: "third-parties", title: "Third-party requests" },
  { id: "elsewhere", title: "The rest of Saint Discovery" },
  { id: "children", title: "Children" },
  { id: "changes", title: "Changes to this policy" },
  { id: "contact", title: "Contact" },
];

export default function PrivacyPage() {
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
            <span className="text-ink">Privacy</span>
          </nav>

          <header className="mt-12 max-w-3xl">
            <p className="label text-gold">Saint Discovery</p>
            <h1 className="display-xl mt-6">Privacy Policy</h1>
            <p className="mt-8 text-xl leading-relaxed text-ink-2">
              Effective {EFFECTIVE_DATE}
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
          <section id="short-version">
            <p className="label text-gold">What do I need to know?</p>
            <h2 className="display-lg mt-4">The short version</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                Saint Discovery is a free Catholic saint quiz and directory. You can take the quiz
                and read every page without creating an account or giving us your name. This build
                collects no email addresses, runs no analytics, sets no cookies of its own, and
                loads no advertising. Your quiz progress and result stay in the browser tab where
                you took the quiz and are never sent to a server.
              </p>
            </div>
          </section>

          <section id="browser" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <p className="label text-gold">What stays on your device?</p>
            <h2 className="display-lg mt-4">What stays in your browser</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                While you answer, this site keeps your saint gender preference, your chosen answer
                options, and the shuffled order of those options in this tab’s session storage, so
                you can resume after a refresh. Scores are rebuilt from the current quiz content
                when an attempt is restored.
              </p>
              <p>
                After you finish, this site keeps the matched saint’s identifier, your saint gender
                preference, your six trait scores, and the alternative saints in this tab’s session
                storage. That lets you read a biography and return to your result without repeating
                the quiz. Your individual answers are not included in the saved result.
              </p>
              <p>
                None of this is sent to a server or included in a link you share. Starting a new
                quiz clears the saved result and any unfinished progress, and choosing to start over
                clears your progress. Session storage normally ends when the tab closes, although
                browser session-restoration settings can retain it. If browser storage is blocked,
                progress and results are kept in memory while the page stays open and may be lost on
                refresh. You can also delete them yourself by clearing this site’s data in your
                browser settings.
              </p>
            </div>
          </section>

          <section id="servers" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <p className="label text-gold">What reaches our servers?</p>
            <h2 className="display-lg mt-4">What our servers receive</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                Every website receives ordinary request information. Our hosting provider processes
                the requests that serve these pages, including IP addresses, as any web host does.
              </p>
              <p>
                The result page also asks this site for display data about the saints in your
                result. That request carries only saint identifiers, which are public page slugs
                and contain nothing about you. The route stores nothing and writes no log of who
                asked.
              </p>
              <p>
                This site has no sign-up, no comment form, and no field that sends what you type to
                a server. The only email addresses on the site are{" "}
                <a
                  href={"mailto:" + CONTACT_EMAIL}
                  className="text-gold underline underline-offset-4"
                >
                  mailto
                </a>{" "}
                links. If you choose to use one, your own mail app sends the message and handles
                your address; this site does not receive it.
              </p>
            </div>
          </section>

          <section id="cookies" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <p className="label text-gold">Are you tracked?</p>
            <h2 className="display-lg mt-4">Cookies and analytics</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                This build sets no cookies of its own and loads no analytics, tag manager, or
                advertising script. Nothing measures which pages you read, which saints you look
                up, or whether you finish the quiz.
              </p>
              <p>
                Because there is nothing to track, there is also nothing to opt out of, so this site
                shows no cookie banner and offers no privacy settings control.
              </p>
            </div>
          </section>

          <section id="third-parties" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <p className="label text-gold">Who else is involved?</p>
            <h2 className="display-lg mt-4">Third-party requests</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                Artwork and fonts are served from this site, so reading a biography does not send a
                request to an image host, a font service, or any other third party. Links in a
                biography’s source list lead to the organisations that published those sources, and
                following one is your choice.
              </p>
              <p>
                The App Store link on the home page leads to Apple, which handles that page under
                its own privacy policy.
              </p>
            </div>
          </section>

          <section id="elsewhere" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <p className="label text-gold">What about the rest of the site?</p>
            <h2 className="display-lg mt-4">The rest of Saint Discovery</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                This policy covers the pages in this build. Other parts of Saint Discovery run on
                the live site and have their own practices, including optional email delivery of a
                quiz result, usage analytics, and the blog. Read the{" "}
                <a href={LIVE + "/privacy"} className="text-gold underline underline-offset-4">
                  live privacy policy <span aria-hidden="true">↗</span>
                </a>{" "}
                for those.
              </p>
              <p>
                The Saint Discovery iPhone app is a separate product with its own{" "}
                <a href={LIVE + "/app-privacy"} className="text-gold underline underline-offset-4">
                  app privacy policy <span aria-hidden="true">↗</span>
                </a>
                . Using the website does not install or involve the app.
              </p>
            </div>
          </section>

          <section id="children" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <p className="label text-gold">What about young people?</p>
            <h2 className="display-lg mt-4">Children</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                Our Confirmation and classroom resources may be used with young people. This build
                asks for no name, no email address, and no account, and it collects no analytics,
                so a student using it does not hand us personal information. Printed worksheets
                require no signup and do not send written answers to us.
              </p>
              <p>
                Adults should still supervise use and keep children’s personal reflections offline.
                If you believe we hold a child’s personal information, contact{" "}
                <a
                  href={"mailto:" + CONTACT_EMAIL}
                  className="text-gold underline underline-offset-4"
                >
                  {CONTACT_EMAIL}
                </a>{" "}
                so we can investigate and delete it.
              </p>
            </div>
          </section>

          <section id="changes" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <p className="label text-gold">Will this change?</p>
            <h2 className="display-lg mt-4">Changes to this policy</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                If we change how this build handles personal information, we will update this page
                and its effective date.
              </p>
            </div>
          </section>

          <section id="contact" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <p className="label text-gold">Who can I ask?</p>
            <h2 className="display-lg mt-4">Contact</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                Questions about this policy or your data:{" "}
                <a
                  href={"mailto:" + CONTACT_EMAIL}
                  className="text-gold underline underline-offset-4"
                >
                  {CONTACT_EMAIL}
                </a>
                . Depending on where you live, you may have legal rights to access, correct, or
                delete personal information; we honour those requests wherever you live.
              </p>
            </div>
          </section>

          <p className="mt-16 border-t rule pt-10">
            <Link href="/" prefetch={false} className="label text-ink-2 hover:text-gold">
              ← Back to the home page
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
