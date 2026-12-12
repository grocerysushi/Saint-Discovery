"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ResultCard } from "./ResultCard";
import { SaveSaint } from "@/components/SavedSaints";
import { Portrait, Plate, type PlateArtwork } from "@/components/Plate";
import { companionDays, companionDocument } from "@/lib/saint-companion";

import { track } from "@/lib/traceleaf-client";
import { useSearchParams } from "next/navigation";
import { storeResult, useKeptResult, useTabResult, type Match } from "@/lib/kept-result";
import { supportUrl } from "@/components/Support";
import { Icon } from "@/components/Icons";

const TRAIT_LABELS = [
  "Contemplative",
  "Charitable",
  "Intellectual",
  "Courageous",
  "Joyful",
  "Mystical",
] as const;

interface ResultSaint {
  slug: string;
  name: string;
  description: string;
  heroSummary: string | null;
  feastDay: string | null;
  dates: string | null;
  origin: string | null;
  patronOf: string | null;
  prayer: string | null;
  image: PlateArtwork;
}

const DISMISSED = "saint-discovery:support-dismissed";

export function ResultView() {
  const savedOnly = useSearchParams().get("saved") === "1";
  const current = useTabResult();
  const kept = useKeptResult();
  const result = savedOnly && kept ? kept.match : current ?? kept?.match;
  if (current === undefined) return <p className="page-width py-20" role="status">Preparing your result…</p>;
  if (!result) {
    return (
      <div className="candle mx-auto max-w-2xl px-5 py-32 sm:px-8">
        <h1 className="display-lg">No quiz result here yet</h1>
        <p className="mt-8 text-xl leading-relaxed text-ink-2">
          Complete the quiz to meet your saint. You can keep your result in this browser for your next visit.
        </p>
        <Link
          href="/quiz"
          className="label mt-10 inline-block bg-gold px-7 py-4 text-night transition-colors hover:bg-gold-deep"
        >
          Take the quiz →
        </Link>
      </div>
    );
  }

  const matchKey = JSON.stringify(result);
  const same = matchKey === JSON.stringify(kept?.match);
  return (
    <MatchView key={matchKey} result={result} initialDay={same && kept ? kept.day : 0}
      saved={same} replacing={!!kept && !same} />
  );
}

function MatchView({ result, initialDay, saved, replacing }: {
  result: Match; initialDay: number; saved: boolean; replacing: boolean;
}) {
  const [saints, setSaints] = useState<Record<string, ResultSaint>>({});
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [day, setDay] = useState(initialDay);
  const [storageError, setStorageError] = useState(false);
  const [invitation, setInvitation] = useState<"card" | "reflection" | "dismissed" | null>(null);
  const [finished, setFinished] = useState(false);
  const slugs = [result.slug, ...result.alternatives.map((entry) => entry.slug)].join(",");

  function offerSupport(place: "card" | "reflection") {
    if (invitation) return;
    try {
      if (!sessionStorage.getItem(DISMISSED)) setInvitation(place);
    } catch { /* Skip the invitation if we cannot remember a dismissal. */ }
  }

  const invitationContent = (
    <aside className="support-invite" aria-label="Optional support">
      <div>
        <p>Enjoying Saint Discovery? A small tip helps keep it free for everyone.</p>
        <a className="story-link" href={supportUrl} target="_blank" rel="noopener noreferrer">
          <Icon name="heart" size={16} /> Support on Ko-fi
        </a>
      </div>
      <button className="icon-action" aria-label="Dismiss support invitation" onClick={() => {
        setInvitation("dismissed");
        try { sessionStorage.setItem(DISMISSED, "1"); } catch { /* Dismissed for this view. */ }
      }}>
        <Icon name="close" size={18} />
      </button>
    </aside>
  );

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/result?slugs=" + encodeURIComponent(slugs), { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Request failed");
        return response.json();
      })
      .then((payload: { saints: ResultSaint[] }) => {
        const map: Record<string, ResultSaint> = {};
        for (const saint of payload.saints) map[saint.slug] = saint;
        setSaints(map);
        setState("ready");
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        track("quiz_load_error");
        setState("error");
      });
    return () => controller.abort();
  }, [slugs]);

  if (state === "loading") {
    return (
      <div className="candle mx-auto max-w-2xl px-5 py-32 sm:px-8" role="status">
        <p className="label text-gold">Preparing your result</p>
        <p className="display-lg mt-6">One moment.</p>
      </div>
    );
  }

  const match = saints[result.slug];

  if (state === "error" || !match) {
    return (
      <div className="candle mx-auto max-w-2xl px-5 py-32 sm:px-8" role="alert">
        <h1 className="display-lg">We could not load your result</h1>
        <p className="mt-8 text-xl leading-relaxed text-ink-2">
          Check your connection and try again.
        </p>
        <Link
          href="/quiz"
          className="label mt-10 inline-block border border-ink/40 px-6 py-4 text-ink transition-colors hover:bg-ink hover:text-night"
        >
          Return to the quiz
        </Link>
      </div>
    );
  }

  const ranked = [...result.profile]
    .map((value, index) => ({ value, index }))
    .sort((a, b) => b.value - a.value);
  const strongest = ranked.slice(0, 2).map((entry) => TRAIT_LABELS[entry.index]);
  const days = companionDays(match.name);
  const current = days[day];

  const download = () => {
    const html = companionDocument(match.name, match.slug);
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "three-days-with-" + match.slug + ".html";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    offerSupport("reflection");
  };

  return (
    <>
      {/* Match, biography and reading list */}
      <section className="enter">
        <Portrait artwork={match.image}>
          <div className="portrait-text">
            <p className="label text-gold">Your saint match</p>
            <h1 className="display-hero mt-6 max-w-5xl">{match.name}</h1>
            {match.feastDay ? (
              <p className="label mt-6 text-ink-2">Feast day · {match.feastDay}</p>
            ) : null}
            <p className="mt-8 max-w-2xl text-xl leading-relaxed text-ink-2">
              {match.heroSummary ?? match.description}
            </p>
            <p className="mt-6 max-w-2xl text-ink-2">
              Your answers leaned toward{" "}
              <strong className="font-medium text-ink">{strongest[0]}</strong>
              {strongest[1] ? (
                <>
                  {" and "}
                  <strong className="font-medium text-ink">{strongest[1]}</strong>
                </>
              ) : null}
              .
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href={"/saints/" + match.slug}
                className="label bg-gold px-7 py-4 text-night transition-colors hover:bg-gold-deep"
              >
                Read the full story →
              </Link>
              <SaveSaint slug={match.slug} name={match.name} />
              <a className="story-link" href="#share">Share result</a>
            </div>
            <div className="keep-result">
              <button type="button" className="story-link" onClick={() => setStorageError(!storeResult(saved ? null : result, day))}>
                <Icon name={saved ? "close" : "bookmark"} size={17} />
                {saved ? "Forget saved result" : replacing ? "Replace saved result" : "Keep my result"}
              </button>
              <p role="status">{saved ? "Saved in this browser. Find it under Saved." :
                "Keeps your match, profile, related saints and reflection day in this browser. Anyone using it can see them."}</p>
              {storageError && <p role="alert">Couldn’t update this result. Check your browser’s storage settings.</p>}
            </div>
          </div>
        </Portrait>
      </section>

      <ResultCard saint={match} onDownload={() => offerSupport("card")}>
        {invitation === "card" && invitationContent}
      </ResultCard>

      {/* Profile */}
      <section id="profile" className="reveal border-t rule bg-night-2">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="display-lg">Your spiritual profile</h2>
              <p className="mt-6 text-sm leading-relaxed text-ink-3">
                These quiz themes are starting points for reflection, not a measure of holiness or an
                exact personality assessment.
              </p>
            </div>
            <dl className="grid gap-6 lg:col-span-8">
              {result.profile.map((value, index) => (
                <div key={TRAIT_LABELS[index]} className="grid grid-cols-12 items-center gap-4">
                  <dt className="col-span-4 text-sm text-ink-2 sm:col-span-3">
                    {TRAIT_LABELS[index]}
                  </dt>
                  <dd className="col-span-8 sm:col-span-9">
                    <div
                      role="meter"
                      aria-label={TRAIT_LABELS[index]}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(value * 100)}
                      className="h-2 w-full bg-ink/12"
                    >
                      <div
                        className="h-2 bg-gold"
                        style={{ width: Math.max(2, Math.round(value * 100)) + "%" }}
                      />
                    </div>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Alternatives */}
      <section className="reveal border-t rule">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <h2 className="display-lg">Lives that came close</h2>
          <p className="mt-6 max-w-2xl text-ink-2">
            Each of these saints has a different profile from your match, so they are genuinely
            different lives to explore rather than repeats of the same answer.
          </p>
          <ul className="mt-14 grid gap-10 sm:grid-cols-3">
            {result.alternatives.map((entry, index) => {
              const saint = saints[entry.slug];
              if (!saint) return null;
              return (
                <li key={entry.slug} className="flex h-full flex-col">
                  <Plate
                    artwork={saint.image}
                    number={["II", "III", "IV"][index] ?? String(index + 2)}
                    sizes="(max-width: 640px) 92vw, 28vw"
                    href={"/saints/" + saint.slug}
                    title={saint.name}
                  />
                  {/* Pinned to the bottom so the row's labels share a baseline. */}
                  <p className="label mt-auto pt-1 text-ink-3">
                    {entry.close ? "Also close" : "Another life to explore"}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Companion */}
      <section
        className="reveal border-t rule bg-night-2"
        aria-label={"Three days with " + match.name}
      >
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="label text-gold">Three days</p>
              <h2 className="display-md mt-4">Give this life a little room in yours</h2>
              <p className="mt-6 text-sm leading-relaxed text-ink-3">
                Original suggestions by Saint Discovery, not quotations or religious obligations.
                Move through the days at your own pace. No reminders are scheduled.
              </p>
            </div>
            <div className="lg:col-span-8">
              <div role="group" aria-label="Choose a day" className="flex flex-wrap gap-2">
                {days.map((entry, index) => (
                  <button
                    key={entry.label}
                    type="button"
                    aria-pressed={index === day}
                    onClick={() => {
                      setDay(index);
                      if (saved) setStorageError(!storeResult(result, index));
                    }}
                    className={
                      "label border px-4 py-2.5 transition-colors " +
                      (index === day
                        ? "border-gold bg-gold text-night"
                        : "rule text-ink-2 hover:border-gold hover:text-ink")
                    }
                  >
                    Day {index + 1} · {entry.label}
                  </button>
                ))}
              </div>
              <div aria-live="polite" className="mt-8 border-t rule pt-6">
                <h3 className="display-md">{current.title}</h3>
                <p className="mt-4 max-w-2xl text-ink-2">{current.copy}</p>
                <p className="mt-3 max-w-2xl text-ink-3">{current.prompt}</p>
              </div>
              {day === days.length - 1 && (
                <div className="mt-6">
                  {finished ? <p role="status" className="text-gold">Three-day reflection complete.</p> : (
                    <button type="button" className="action" onClick={() => {
                      setFinished(true);
                      offerSupport("reflection");
                    }}>Finish reflection <Icon name="check" size={17} /></button>
                  )}
                </div>
              )}
              <button
                type="button"
                onClick={download}
                className="label mt-8 border border-ink/40 px-5 py-3 text-ink transition-colors hover:bg-ink hover:text-night"
              >
                Keep the three-day reflection ↓
              </button>
              <p className="mt-3 text-sm text-ink-3">
                Downloads a reading card. No email or account needed.
              </p>
              {invitation === "reflection" && invitationContent}
            </div>
          </div>
        </div>
      </section>

      {/* Prayer */}
      {match.prayer ? (
        <section className="reveal candle border-t rule">
          <div className="mx-auto max-w-3xl px-5 py-28 text-center sm:px-8 sm:py-36">
            <p className="label text-ink-3">A prayer to take with you</p>
            <p className="display-md mt-8 leading-relaxed text-ink">{match.prayer}</p>
            <p className="mt-8 text-sm text-ink-3">
              The biography records where this prayer comes from.
            </p>
          </div>
        </section>
      ) : null}

      {/* Close */}
      <section className="border-t rule">
        <div className="mx-auto max-w-7xl px-5 py-16 text-center sm:px-8">
          <Link
            href="/quiz"
            className="label text-ink-3 underline underline-offset-4 hover:text-gold"
          >
            Take the quiz again
          </Link>
        </div>
      </section>
    </>
  );
}
