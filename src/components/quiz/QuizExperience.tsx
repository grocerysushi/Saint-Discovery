"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  rankClusters,
  rawTraitScores,
  selectMatches,
  shuffleOptions,
  softmax,
  standardize,
  traitMoments,
  type MatchCluster,
  type QuizQuestion,
  type WeightedOption,
} from "@/lib/scoring";

const PROGRESS_KEY = "saint-discovery:quiz-progress:v1";
const RESULT_KEY = "saint-discovery:quiz-result:v3";
const LETTERS = ["A", "B", "C", "D"];

type Gender = "Male" | "Female";

interface StoredProgress {
  gender: Gender | null;
  answers: string[];
  order: WeightedOption[][];
}

interface QuizExperienceProps {
  questions: QuizQuestion[];
  clusters: { Male: MatchCluster[]; Female: MatchCluster[] };
}

function serializeProgress(progress: StoredProgress): string {
  return JSON.stringify({
    version: 1,
    gender: progress.gender,
    answers: progress.answers,
    order: progress.order.map((options, index) => ({
      question: String(index),
      options: options.map((option) => option.id),
    })),
  });
}

function parseProgress(raw: string | null, questions: QuizQuestion[]): StoredProgress | null {
  if (!raw || raw.length > 32000) return null;
  try {
    const value = JSON.parse(raw);
    if (value?.version !== 1) return null;
    if (![null, "Male", "Female"].includes(value.gender)) return null;
    if (!Array.isArray(value.order) || value.order.length !== questions.length) return null;
    if (!Array.isArray(value.answers) || value.answers.length >= questions.length) return null;
    if (value.gender === null && value.answers.length > 0) return null;

    const order: WeightedOption[][] = questions.map((question, index) => {
      const stored = value.order[index];
      if (!Array.isArray(stored?.options) || stored.options.length !== question.options.length) {
        throw new Error("Outdated order");
      }
      return stored.options.map((id: unknown) => {
        const option = question.options.find((candidate) => candidate.id === id);
        if (!option) throw new Error("Unknown option");
        return option;
      });
    });

    const valid = value.answers.every((id: unknown, index: number) =>
      order[index].some((option) => option.id === id),
    );
    if (!valid) return null;
    return { gender: value.gender, answers: value.answers, order };
  } catch {
    return null;
  }
}

export function QuizExperience({ questions, clusters }: QuizExperienceProps) {
  const router = useRouter();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [ready, setReady] = useState(false);
  const [order, setOrder] = useState<WeightedOption[][]>(() =>
    questions.map((question) => question.options),
  );
  const [gender, setGender] = useState<Gender | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  const [paused, setPaused] = useState(false);

  const moments = useMemo(() => traitMoments(questions), [questions]);
  const totalSteps = questions.length + 1;

  // Saved progress can only be read after hydration: the server has no
  // sessionStorage, so the first client render has to match the server's.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    let restored: StoredProgress | null = null;
    try {
      restored = parseProgress(sessionStorage.getItem(PROGRESS_KEY), questions);
    } catch {
      restored = null;
    }
    if (restored) {
      setOrder(restored.order);
      setGender(restored.gender);
      setAnswers(restored.answers);
    } else {
      setOrder(shuffleOptions(questions).map((question) => question.options));
    }
    setReady(true);
  }, [questions]);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!ready) return;
    try {
      if (gender === null) sessionStorage.removeItem(PROGRESS_KEY);
      else sessionStorage.setItem(PROGRESS_KEY, serializeProgress({ gender, answers, order }));
    } catch {
      /* Storage can be unavailable; the quiz still works in memory. */
    }
  }, [ready, gender, answers, order]);

  const step = gender === null ? 0 : answers.length + 1;

  useEffect(() => {
    if (!ready) return;
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [ready, step]);

  const finish = useCallback(
    (finalAnswers: string[], chosenGender: Gender) => {
      const chosen = finalAnswers
        .map((id, index) => order[index]?.find((option) => option.id === id))
        .filter((option): option is WeightedOption => Boolean(option));
      const raw = rawTraitScores(chosen);
      const profile = softmax(standardize(raw, moments));
      const ranked = rankClusters(profile, clusters[chosenGender]);
      const selection = selectMatches(ranked);

      const result = {
        version: 3,
        slug: selection.match.cluster.rep,
        gender: chosenGender,
        scores: raw,
        profile,
        alternatives: selection.alternatives.map((entry) => ({
          slug: entry.cluster.rep,
          close: entry.close,
        })),
      };

      try {
        sessionStorage.setItem(RESULT_KEY, JSON.stringify(result));
        sessionStorage.removeItem(PROGRESS_KEY);
      } catch {
        /* Ignore storage failures; navigation still proceeds. */
      }
      router.push("/quiz/result");
    },
    [clusters, moments, order, router],
  );

  const answer = useCallback(
    (optionId: string) => {
      if (gender === null) return;
      const next = [...answers, optionId];
      if (next.length === questions.length) finish(next, gender);
      else setAnswers(next);
    },
    [answers, finish, gender, questions.length],
  );

  const back = useCallback(() => {
    if (answers.length > 0) setAnswers(answers.slice(0, -1));
    else setGender(null);
  }, [answers]);

  const startOver = useCallback(() => {
    setGender(null);
    setAnswers([]);
    setOrder(shuffleOptions(questions).map((question) => question.options));
    try {
      sessionStorage.removeItem(PROGRESS_KEY);
      sessionStorage.removeItem(RESULT_KEY);
    } catch {
      /* Ignore. */
    }
  }, [questions]);

  useEffect(() => {
    if (!ready || paused || gender === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const current = order[answers.length];
      if (!current) return;
      const key = event.key.toLowerCase();
      const index = ["1", "2", "3", "4"].indexOf(key);
      const letter = LETTERS.indexOf(key.toUpperCase());
      const choice = index >= 0 ? index : letter;
      if (choice >= 0 && choice < current.length) {
        event.preventDefault();
        answer(current[choice].id);
        return;
      }
      if (key === "backspace" || key === "arrowleft") {
        event.preventDefault();
        back();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [ready, paused, gender, order, answers.length, answer, back]);

  // The first screen renders on the server as well: until hydration gender is
  // null and no answers exist, so the markup matches and the page is a real
  // page rather than an empty shell. Saved progress arrives in the effect
  // above and swaps the screen in one step.
  const currentOptions = gender === null ? [] : (order[answers.length] ?? []);
  const currentQuestion = gender === null ? null : questions[answers.length];
  const progress = Math.round((step / totalSteps) * 100);
  const numeral = String(step + 1).padStart(2, "0");

  return (
    <div className="candle mx-auto flex min-h-[calc(100vh-5rem)] max-w-3xl flex-col px-5 py-12 sm:px-8 sm:py-16">
      {/* Progress */}
      <div className="flex items-center justify-between gap-4">
        <p className="label text-ink-3">
          Step {step + 1} of {totalSteps}
        </p>
        {gender !== null ? (
          <button
            type="button"
            onClick={() => setPaused(true)}
            className="label text-ink-3 transition-colors hover:text-gold"
          >
            Pause
          </button>
        ) : null}
      </div>
      <div
        role="progressbar"
        aria-label="Quiz progress"
        aria-valuemin={0}
        aria-valuemax={totalSteps}
        aria-valuenow={step}
        aria-valuetext={step + " of " + totalSteps + " steps completed"}
        className="mt-3 h-px w-full bg-ink/15"
      >
        <div className="h-px bg-gold transition-all" style={{ width: progress + "%" }} />
      </div>

      {/* Keyed by step, so each question rises into place instead of being
          swapped in. */}
      <div key={step} className="enter flex-1">
        {gender === null ? (
          <section>
            <p className="label mt-12 text-gold">Let us start with you</p>
            <div className="relative mt-6">
              <p aria-hidden="true" className="display-numeral select-none text-ink/6">
                {numeral}
              </p>
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="display-lg relative -mt-4 outline-none sm:-mt-14"
              >
                What is your gender?
              </h1>
            </div>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-ink-2">
              Your answer determines whether your match is selected from male or female saints.
            </p>
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {(["Male", "Female"] as const).map((option, index) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setGender(option)}
                  className={
                    "enter enter-" + (index + 1) +
                    " border rule bg-night-2 px-6 py-8 text-left font-display text-3xl text-ink transition-colors hover:border-gold hover:bg-night-3"
                  }
                >
                  {option}
                </button>
              ))}
            </div>
            <p className="label mt-10 text-ink-3">
              {questions.length} questions to follow · about 3–5 minutes · no account needed
            </p>
            <p className="mt-3 text-sm text-ink-3">
              No right or wrong answers. Choose what feels most like you.
            </p>
            <Link href="/" className="label mt-10 inline-block text-ink-3 hover:text-gold">
              ← Back to discovery
            </Link>
          </section>
        ) : (
          <section>
            <p className="label mt-12 text-gold">Take a moment to reflect</p>
            <div className="relative mt-6">
              <p aria-hidden="true" className="display-numeral select-none text-ink/6">
                {numeral}
              </p>
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="display-lg relative -mt-4 outline-none sm:-mt-14"
              >
                {currentQuestion?.text}
              </h1>
            </div>
            <ul className="mt-10 space-y-3">
              {currentOptions.map((option, index) => (
                <li key={option.id} className={"enter enter-" + Math.min(index + 1, 4)}>
                  <button
                    type="button"
                    onClick={() => answer(option.id)}
                    className="group flex w-full items-start gap-5 border rule bg-night-2 px-6 py-5 text-left transition-colors hover:border-gold hover:bg-night-3"
                  >
                    <span
                      aria-hidden="true"
                      className="font-display text-2xl text-gold transition-colors group-hover:text-ink"
                    >
                      {LETTERS[index]}
                    </span>
                    <span className="text-lg leading-snug text-ink">{option.label}</span>
                  </button>
                  {option.source ? (
                    <p className="mt-1 pl-14 text-sm text-ink-3">
                      <a
                        href={option.source.url}
                        className="underline underline-offset-4 hover:text-gold"
                        rel="noreferrer"
                      >
                        {option.source.label} <span aria-hidden="true">↗</span>
                      </a>
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t rule pt-5">
              <button
                type="button"
                onClick={back}
                className="label text-ink-3 transition-colors hover:text-gold"
              >
                ← Previous question
              </button>
              <p className="label text-ink-3">Press 1–4 to answer</p>
            </div>
            <p className="mt-4 text-sm text-ink-3">
              Progress is saved in this browser tab. Start over clears your answers.
            </p>
            <button
              type="button"
              onClick={startOver}
              className="label mt-6 text-ink-3 underline underline-offset-4 hover:text-gold"
            >
              Start over
            </button>
          </section>
        )}
      </div>

      {paused ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pause-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-night/85 px-5 backdrop-blur-sm"
        >
          <div className="w-full max-w-md border rule bg-night-2 p-8">
            <h2 id="pause-title" className="display-md">
              Come back to it.
            </h2>
            <p className="mt-4 text-ink-2">
              Your progress stays in this browser tab. Take a breath or explore without starting
              over. Browser settings may limit recovery.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="label bg-gold px-5 py-3 text-night transition-colors hover:bg-gold-deep"
              >
                Keep going
              </button>
              <Link
                href="/"
                className="label border border-ink/40 px-5 py-3 text-ink transition-colors hover:bg-ink hover:text-night"
              >
                Pause and explore
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
