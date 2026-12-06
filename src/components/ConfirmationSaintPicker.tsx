"use client";

import { useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Plate } from "@/components/Plate";
import type { PlateArtwork } from "@/components/Plate";
import { CONFIRMATION_THEMES, REFLECTION_PROMPTS } from "@/lib/confirmation-guide";

export interface ConfirmationCandidate {
  slug: string;
  name: string;
  theme: string;
  reason: string;
  description: string;
  artwork: PlateArtwork;
}

export default function ConfirmationSaintPicker({
  candidates,
}: {
  candidates: ConfirmationCandidate[];
}) {
  const [theme, setTheme] = useState<string>("Service");
  const [selected, setSelected] = useState<string[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [downloadStatus, setDownloadStatus] = useState<string | null>(null);
  const reflectionHeading = useRef<HTMLHeadingElement>(null);
  // Every selected slug comes from the candidate list, so nothing is dropped here.
  const shortlist = selected
    .map((slug) => candidates.find((candidate) => candidate.slug === slug))
    .filter((saint): saint is ConfirmationCandidate => Boolean(saint));

  function compare() {
    reflectionHeading.current?.scrollIntoView({ block: "start", behavior: "instant" });
    reflectionHeading.current?.focus({ preventScroll: true });
  }

  function downloadWorksheet() {
    const body = [
      "MY CONFIRMATION SAINT REFLECTION",
      "Saint Discovery",
      "",
      "Discuss your choice and your parish’s requirements with your sponsor or catechist.",
      "",
      ...shortlist.flatMap((saint) => [
        saint.name,
        window.location.origin + "/saints/" + saint.slug,
        "",
        ...REFLECTION_PROMPTS.flatMap((prompt, index) => [
          prompt,
          notes[saint.slug + "-" + index] || "____________________________",
          "",
        ]),
      ]),
      "My next step: ____________________________",
    ].join("\n");
    const url = URL.createObjectURL(new Blob([body], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "my-confirmation-saint-reflection.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDownloadStatus(
      "Download started. Check your downloads for my-confirmation-saint-reflection.txt.",
    );
  }

  const visible =
    theme === "All" ? candidates.length : candidates.filter((saint) => saint.theme === theme).length;

  return (
    <div>
      <noscript>
        <style>{".confirmation-life.hidden{display:flex!important}"}</style>
        <p className="mt-6 text-ink-2">
          Read all the suggestions below. For a reflection without JavaScript, use the{" "}
          <a href="/resources/teachers" className="text-gold underline underline-offset-4">
            printable saint-reflection worksheet
          </a>
          .
        </p>
      </noscript>

      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h3 className="display-md">What would you like to grow in?</h3>
          <p className="mt-3 text-ink-2">
            These are reading suggestions, not official patronages or rankings.
          </p>
        </div>
        <Link href="/saints" prefetch={false} className="label text-ink-2 hover:text-gold">
          Browse all saints ↗
        </Link>
      </div>

      <div
        className="mt-8 flex flex-wrap gap-3"
        role="group"
        aria-label="Explore saints by theme"
      >
        {CONFIRMATION_THEMES.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={theme === value}
            onClick={() => setTheme(value)}
            className="border rule px-4 py-2 text-sm text-ink-2 transition-colors hover:border-gold hover:text-gold aria-pressed:border-gold aria-pressed:text-gold"
          >
            {value === "All" ? "All suggestions" : value}
          </button>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p role="status" className="label text-ink-3">
          {visible} suggestions · {selected.length} of 3 shortlisted
          {selected.length === 3
            ? ". Your shortlist is full. Remove a saint to add another."
            : ""}
        </p>
        {selected.length > 0 ? (
          <button
            type="button"
            onClick={compare}
            className="label text-gold hover:text-gold-deep lg:hidden"
          >
            Reflect on my shortlist ↓
          </button>
        ) : null}
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:col-span-8">
          {candidates.map((saint) => {
            const chosen = selected.includes(saint.slug);
            const filtered = theme !== "All" && saint.theme !== theme;
            return (
              <article
                key={saint.slug}
                className={
                  (filtered ? "hidden " : "") +
                  "confirmation-life flex flex-col border rule bg-night-2 p-6"
                }
              >
                <Plate artwork={saint.artwork} sizes="(max-width: 640px) 92vw, 30vw" />
                <h3 className="display-md mt-6">{saint.name}</h3>
                <p className="mt-3 text-gold">{saint.reason}</p>
                <details className="mt-4">
                  <summary className="label cursor-pointer text-ink-2 hover:text-gold">
                    A little of this life
                  </summary>
                  <p className="mt-3 leading-relaxed text-ink-2">{saint.description}</p>
                </details>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t rule pt-4">
                  <Link
                    prefetch={false}
                    href={"/saints/" + saint.slug}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={"Read " + saint.name + "’s biography (opens in a new tab)"}
                    className="label text-ink-2 hover:text-gold"
                  >
                    Read biography ↗
                  </Link>
                  <button
                    type="button"
                    aria-pressed={chosen}
                    aria-label={(chosen ? "Remove " : "Shortlist ") + saint.name}
                    disabled={!chosen && selected.length >= 3}
                    onClick={() => {
                      setSelected((current) =>
                        chosen
                          ? current.filter((slug) => slug !== saint.slug)
                          : current.length < 3
                            ? [...current, saint.slug]
                            : current,
                      );
                    }}
                    className="label border rule px-4 py-2 text-ink-2 transition-colors hover:border-gold hover:text-gold disabled:opacity-45 aria-pressed:border-gold aria-pressed:text-gold"
                  >
                    {chosen ? "Added ✓" : "Shortlist +"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <aside
          aria-labelledby="tray-title"
          className="border rule bg-night-2 p-8 lg:col-span-4 lg:sticky lg:top-24 lg:self-start"
        >
          <p className="label text-gold">For your conversation with your sponsor</p>
          <h3 id="tray-title" className="display-md mt-4">
            A few lives.
            <br />A thoughtful choice.
          </h3>
          <ol className="mt-6 border-t rule">
            {Array.from({ length: 3 }, (_, i) => {
              const saint = shortlist[i];
              return (
                <li key={i} className="flex items-center gap-4 border-b rule py-3">
                  <span aria-hidden="true" className="font-display text-2xl text-ink-3">
                    {i + 1}
                  </span>
                  {saint ? (
                    <>
                      <span className="flex-1 text-ink">{saint.name}</span>
                      <button
                        type="button"
                        aria-label={"Remove " + saint.name + " from your shortlist"}
                        onClick={() => {
                          setSelected((current) =>
                            current.filter((slug) => slug !== saint.slug),
                          );
                        }}
                        className="label text-ink-3 hover:text-gold"
                      >
                        ×
                      </button>
                    </>
                  ) : (
                    <span className="flex-1 text-ink-3">
                      {i === 0
                        ? "Start with one life"
                        : i === 1
                          ? "Add another to compare"
                          : "A third, if helpful"}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
          <button
            type="button"
            onClick={compare}
            disabled={!selected.length}
            className="label mt-6 w-full bg-gold px-6 py-4 text-night transition-colors hover:bg-gold-deep disabled:opacity-45"
          >
            {selected.length > 1
              ? "Compare & reflect"
              : selected.length === 1
                ? "Reflect on this life"
                : "Choose a saint to begin"}
          </button>
          <p className="mt-4 text-sm leading-relaxed text-ink-2">
            Read the biographies first. Your shortlist is a starting point, not a final decision.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-ink-3">
            No account needed. Your selections and notes stay in this page only; download before
            leaving or refreshing.
          </p>
        </aside>
      </div>

      <section
        id="my-shortlist"
        aria-labelledby="shortlist-title"
        className="mt-20 scroll-mt-24 border-t rule pt-12"
      >
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label text-gold">Your shortlist &amp; reflection</p>
            <h2
              id="shortlist-title"
              ref={reflectionHeading}
              tabIndex={-1}
              className="display-lg mt-4 scroll-mt-24 focus:outline-none"
            >
              Bring a story to the conversation.
            </h2>
          </div>
          {shortlist.length > 0 ? (
            <button
              type="button"
              onClick={downloadWorksheet}
              className="label bg-gold px-6 py-4 text-night transition-colors hover:bg-gold-deep"
            >
              Download my reflection (.txt) ↓
            </button>
          ) : null}
        </div>
        <p className="mt-6 max-w-2xl leading-relaxed text-ink-2">
          Use an event you can trace to the biography’s sources. Keep personal details out of your
          notes, especially on a shared device. Nothing you type here is sent to us.
        </p>
        {downloadStatus ? (
          <p role="status" className="label mt-4 text-gold">
            {downloadStatus}
          </p>
        ) : null}

        {shortlist.length === 0 ? (
          <div className="mt-10 max-w-2xl border rule bg-night-2 p-8">
            <h3 className="display-md">One life is enough to begin.</h3>
            <p className="mt-4 leading-relaxed text-ink-2">
              Add a saint above to open four reflection prompts. You can compare up to three, then
              download your notes for a conversation with your sponsor.
            </p>
            <a
              href="#explore-saints"
              className="label mt-6 inline-block text-gold hover:text-gold-deep"
            >
              Explore the suggestions ↑
            </a>
          </div>
        ) : (
          <div
            className="mt-10 space-y-8"
            style={{ "--count": shortlist.length } as CSSProperties}
          >
            <div className="grid gap-6 [grid-template-columns:minmax(0,1fr)] sm:[grid-template-columns:repeat(var(--count),minmax(0,1fr))]">
              {shortlist.map((saint) => (
                <div key={saint.slug}>
                  <h3 className="display-md">{saint.name}</h3>
                  <Link
                    href={"/saints/" + saint.slug}
                    prefetch={false}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="label mt-3 inline-block text-ink-2 hover:text-gold"
                  >
                    Return to biography <span className="sr-only">(opens in a new tab)</span>↗
                  </Link>
                </div>
              ))}
            </div>
            {REFLECTION_PROMPTS.map((prompt, index) => (
              <div
                key={prompt}
                className="grid gap-6 [grid-template-columns:minmax(0,1fr)] sm:[grid-template-columns:repeat(var(--count),minmax(0,1fr))]"
              >
                {shortlist.map((saint) => {
                  const key = saint.slug + "-" + index;
                  return (
                    <div key={key}>
                      <label htmlFor={key} className="block text-sm leading-relaxed text-ink-2">
                        <span className="label mb-2 block text-gold sm:hidden">{saint.name}</span>
                        {prompt}
                      </label>
                      <textarea
                        id={key}
                        aria-label={saint.name + ": " + prompt}
                        rows={4}
                        maxLength={3000}
                        value={notes[key] ?? ""}
                        onChange={(event) => {
                          setNotes((current) => ({ ...current, [key]: event.target.value }));
                        }}
                        className="mt-2 w-full border border-ink/30 bg-night px-4 py-3 text-ink focus:border-gold focus:outline-none"
                      />
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {shortlist.length > 0 ? (
          <>
            <p className="mt-8 max-w-2xl leading-relaxed text-ink-2">
              Bring these notes to your sponsor or catechist. Confirm the name and any assignment
              requirements with your parish.
            </p>
            <button
              type="button"
              onClick={downloadWorksheet}
              className="label mt-6 bg-gold px-6 py-4 text-night transition-colors hover:bg-gold-deep"
            >
              Download my reflection (.txt) ↓
            </button>
            <p className="mt-4 text-sm text-ink-3">
              Download before refreshing or leaving. Your notes are not saved between visits.
            </p>
          </>
        ) : null}
      </section>
    </div>
  );
}
