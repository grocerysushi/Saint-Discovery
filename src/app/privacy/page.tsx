import type { Metadata } from "next";
import Link from "next/link";
import { breadcrumbJsonLd, serializeJsonLd, socialMetadata } from "@/lib/seo";

const PATH = "/privacy";
const TITLE = "Privacy Policy";
const DESCRIPTION =
  "How Saint Discovery handles data: quiz progress kept in your browser tab, Google Analytics and Traceleaf on the production site unless you turn analytics off, and no email collection.";

const CONTACT_EMAIL = "hello@saintdiscoveryquiz.com";
const EFFECTIVE_DATE = "December 12, 2026";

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
  { id: "choices", title: "Your choices" },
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
                and read every page without creating an account or giving us your name. This site
                collects no email addresses. On the production site it uses Google Analytics and Traceleaf
                unless you turn analytics off, your browser sends Do Not Track or
                Global Privacy Control, or you are looking at a local preview. Your answers and scores stay on your device. You can choose to keep a result in this browser.
                We request public saint information to display your result.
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
                “Keep my result” optionally saves one match, the six profile percentages,
                related saints and your current reflection day in local storage. This copy
                excludes your answers, raw scores and gender preference. It survives closing
                the tab and is visible to anyone using this browser. A new quiz leaves it
                in place until you choose to replace it. Select “Forget result” under Saved
                to remove that copy. Close the quiz tab to end the current session.
              </p>
              <p>
                Dismissing the optional support invitation stores a flag for this tab’s session.
              </p>
              <p>
                Your browser creates your share card. The card and public link identify the
                matched saint. Neither includes your answers, scores or gender preference.
                You choose whether to share them. Session storage normally ends when the tab
                closes, though browser settings can restore it. Clearing site data removes it.
              </p>
              <p>
                The birthday finder uses only a month and day. It looks up the date in your
                browser without saving it or including it in the URL. Opening a biography
                requests that saint’s page.
              </p>
              <p>
                Choosing “Save saint” keeps the saint’s name and identifier in local storage on
                this device, even after you close the tab. Open Saved saints to remove individual
                entries, or clear site data to remove the whole list.
              </p>
              <p>
                If you change your privacy choice, this site stores that choice in this browser’s
                local storage so it can remember your decision. The choice stays on your device, is
                never sent to a server, and is removed when you clear this site’s data.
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
                This site sets no cookies of its own. On the production site, at
                www.saintdiscoveryquiz.com and saintdiscoveryquiz.com, it uses Google Analytics and Traceleaf
                unless you have turned analytics off or your browser sends Do Not Track or Global
                Privacy Control.
              </p>
              <p>
                Google Analytics measures which pages are read and how visits unfold. It uses
                cookies and browser identifiers. Google Signals is off, and advertising
                personalisation signals are off.
              </p>
              <p>
                Traceleaf is our private analytics dashboard. Your browser stores a random
                visitor ID and a session ID. We start a new session after 30 minutes of
                inactivity and replace the visitor ID after 180 days of inactivity.
                A random quiz attempt ID stays in the tab while you take the quiz.
                Turning analytics off clears these IDs on this device.
              </p>
              <p>
                Our server forwards page paths, referring domains, device categories,
                load times and interactions to Traceleaf. We count quiz starts, numbered
                steps, completions and load errors, directory searches, birthday lookups,
                sharing actions and clicks to the quiz, App Store and Ko-fi. We exclude
                search terms, birthdays, quiz answers, scores, payment details and full
                referring URLs from Traceleaf. We group all shared result links together
                so their addresses do not reveal the match in these reports.
                Reading a saint’s biography records that public page path.
              </p>
              <p>
                Saint Discovery does not display ads.
              </p>
              <p>
                Local previews and any other hostname are never tracked, and no Google script is
                loaded there.
              </p>
            </div>
          </section>

          <section id="choices" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <p className="label text-gold">What can I change?</p>
            <h2 className="display-lg mt-4">Your choices</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                The footer of every page has a Privacy &amp; cookie choices control. From there you
                can turn analytics off or turn it back on. Turning analytics off stops future
                analytics requests and deletes the Google Analytics cookies this site
                can reach.
              </p>
              <p>
                Your choice is remembered in this browser and stays in effect until you change it
                or clear this site’s data. Do Not Track and Global Privacy Control take priority
                over a saved choice to allow analytics.
              </p>
            </div>
          </section>

          <section id="third-parties" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <p className="label text-gold">Who else is involved?</p>
            <h2 className="display-lg mt-4">Third-party requests</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                Artwork and fonts are served from this site, so reading a biography does not send a
                request to an image host or a font service. Links in a biography’s source list lead
                to the organisations that published those sources, and following one is your choice.
              </p>
              <p>
                When analytics is on, your browser loads the Google tag from
                googletagmanager.com and sends measurement requests to Google.
              </p>
              <p>
                Optional support links open Ko-fi in a new tab. Ko-fi and its payment
                providers handle one-time and monthly payments under their own terms and
                privacy policies. This site does not collect card numbers.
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
                This policy covers every page on this site. The Saint Discovery iPhone app is a
                separate product with its own{" "}
                <Link
                  href="/app-privacy"
                  prefetch={false}
                  className="text-gold underline underline-offset-4"
                >
                  privacy policy
                </Link>
                . Using the website does not install or involve the app.
              </p>
            </div>
          </section>

          <section id="children" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <p className="label text-gold">What about young people?</p>
            <h2 className="display-lg mt-4">Children</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                Our Confirmation and classroom resources may be used with young people. This site
                asks for no name, no email address, and no account, so a student using it does not
                hand us personal information. Analytics is off for any browser that
                sends Do Not Track or Global Privacy Control, and a teacher can turn analytics off
                for a shared device from the footer control. Printed worksheets require no signup
                and do not send written answers to us.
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
                If we change how this site handles personal information, we will update this page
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
