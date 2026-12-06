import type { Metadata } from "next";
import Link from "next/link";
import { breadcrumbJsonLd, serializeJsonLd, socialMetadata } from "@/lib/seo";

const PATH = "/app-privacy";
const TITLE = "iPhone App Privacy Policy";
const DESCRIPTION =
  "How the Saint Discovery iPhone app handles quiz progress, the confession tracker, artwork and sharing.";
const CONTACT_EMAIL = "hello@saintdiscoveryquiz.com";
const EFFECTIVE_DATE = "October 28, 2026";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  // Apple's listing links here as the app's privacy policy. The page stays out
  // of search results, as it was on the site this build replaced.
  robots: { index: false, follow: true },
  ...socialMetadata({ title: TITLE, description: DESCRIPTION, path: PATH }),
};

const SECTIONS = [
  { id: "scope", title: "Scope" },
  { id: "app-information", title: "The app and your information" },
  { id: "quiz-progress", title: "Quiz progress" },
  { id: "confession-tracker", title: "Confession tracker" },
  { id: "classroom-mode", title: "Classroom mode" },
  { id: "artwork", title: "Artwork and network requests" },
  { id: "sharing", title: "Sharing and external links" },
  { id: "retention", title: "Retention and your choices" },
  { id: "changes", title: "Changes and contact" },
];

export default function AppPrivacyPage() {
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
            <span className="text-ink">iPhone app privacy</span>
          </nav>

          <header className="mt-12 max-w-3xl">
            <p className="label text-gold">Saint Discovery</p>
            <h1 className="display-xl mt-6">iPhone App Privacy Policy</h1>
            <p className="mt-8 text-xl leading-relaxed text-ink-2">Effective {EFFECTIVE_DATE}</p>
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
          <section id="scope" className="scroll-mt-24">
            <h2 className="display-lg mt-4">Scope</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                This policy describes the Saint Discovery iPhone app. The{" "}
                <Link
                  href="/privacy"
                  prefetch={false}
                  className="text-gold underline underline-offset-4"
                >
                  Saint Discovery website privacy policy
                </Link>{" "}
                describes the website, including its optional email features, analytics and
                advertising choices. If you open the website or another service from the app, that
                service’s privacy practices apply.
              </p>
            </div>
          </section>

          <section id="app-information" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <h2 className="display-lg mt-4">The app and your information</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                You can use the app without an account. The current app does not include
                advertising, analytics, an email signup, or an upload of quiz answers or results to
                Saint Discovery. Quiz matching happens on your device.
              </p>
            </div>
          </section>

          <section id="quiz-progress" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <h2 className="display-lg mt-4">Quiz progress</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                Outside classroom mode, the app saves your saint gender preference, selected answer
                identifiers and shuffled answer order in its preferences so that you can resume a
                quiz. These preferences may be included in device backups. The app calculates your
                result on your device. Start over or choose{" "}
                <strong>End session &amp; clear quiz</strong> in Settings to remove the saved quiz
                session.
              </p>
            </div>
          </section>

          <section id="confession-tracker" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <h2 className="display-lg mt-4">Confession tracker</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                The optional tracker stores the dates and any private notes you choose to enter
                only on your device. Its data file uses device file protection and is excluded from
                device backups. Anyone who can use your unlocked device may be able to read this
                history. You can edit or delete individual entries or clear the history in the
                tracker. The app does not upload or share the tracker history. Deleting the app
                removes its local data; data saved in a prior device backup may be restored if you
                restore that backup, except for the tracker data which the app excludes from backup.
              </p>
            </div>
          </section>

          <section id="classroom-mode" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <h2 className="display-lg mt-4">Classroom mode</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                Turning on classroom mode clears the saved quiz session, keeps quiz progress in
                memory rather than saving it, disables result sharing, and hides the confession
                tracker. Existing tracker history remains on the device and is not deleted. End the
                quiz session between learners on a shared device. External websites have their own
                privacy settings; the app’s classroom setting does not control them.
              </p>
            </div>
          </section>

          <section id="artwork" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <h2 className="display-lg mt-4">Artwork and network requests</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                App content and included artwork are available offline. Artwork that is not
                included in the app is represented by a symbolic placeholder. The app does not load
                artwork from websites.
              </p>
            </div>
          </section>

          <section id="sharing" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <h2 className="display-lg mt-4">Sharing and external links</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                Sharing is optional. When you use an invitation, the shared message or image can
                include your matched saint’s name and a link identifying that saint. Quiz answers
                and trait scores are not included. The app offers the iOS share sheet, copy options
                and links to services including email, X, Facebook and WhatsApp. The destination
                you choose handles the information you share under its own practices.
              </p>
              <p>
                Daily Mass readings open the USCCB website. Some guides, articles, artwork credits
                and sources also open websites outside the app. Those sites may process your visit
                and offer their own privacy choices. Saint Discovery website features such as
                analytics, advertising and optional email are governed by the separate website
                policy and its on-site choices; they are not native app features.
              </p>
            </div>
          </section>

          <section id="retention" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <h2 className="display-lg mt-4">Retention and your choices</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                Quiz progress remains in app preferences until you start over, clear the session,
                turn on classroom mode, or delete the app. Tracker dates and notes remain on the
                device until you delete individual entries, clear the tracker or delete the app.
                Device backups can retain app preferences as described above. If you contact us,
                information in your message is handled through the email services used for that
                correspondence. For questions or requests about information you send us, contact{" "}
                <a
                  href={"mailto:" + CONTACT_EMAIL}
                  className="text-gold underline underline-offset-4"
                >
                  {CONTACT_EMAIL}
                </a>
                .
              </p>
            </div>
          </section>

          <section id="changes" className="mt-16 scroll-mt-24 border-t rule pt-10">
            <h2 className="display-lg mt-4">Changes and contact</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-ink-2">
              <p>
                If the app’s information practices change, we will update this policy. Questions
                about privacy:{" "}
                <a
                  href={"mailto:" + CONTACT_EMAIL}
                  className="text-gold underline underline-offset-4"
                >
                  {CONTACT_EMAIL}
                </a>
                .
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
