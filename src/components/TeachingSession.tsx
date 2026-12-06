"use client";

import { useEffect, useRef, useState } from "react";
import { teachingStages, teachingSources } from "@/lib/teaching-session";

// Numbered references stay next to the teaching they support, so a teacher can
// check a claim without leaving the stage they are presenting.
function TeachingText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[\d+(?:, \d+)*\])/g).map((part, index) =>
        /^\[\d/.test(part) ? (
          <span key={index}>
            [{part.slice(1, -1).split(", ").map((number, i) => (
              <span key={number}>
                {i > 0 && ", "}
                <a
                  href={teachingSources[Number(number) - 1].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={
                    "Source " +
                    number +
                    ": " +
                    teachingSources[Number(number) - 1].label +
                    " (opens in a new tab)"
                  }
                  className="text-gold underline underline-offset-4"
                >
                  {number}
                </a>
              </span>
            ))}]
          </span>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

export default function TeachingSession() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const stage = teachingStages[step];

  useEffect(() => {
    if (!open || !dialog.current) return;
    const element = dialog.current;
    const trigger = launcher.current;
    const overflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    heading.current?.focus();
    return () => {
      element.close();
      document.body.style.overflow = overflow;
      trigger?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (dialog.current?.open) heading.current?.focus();
  }, [step]);

  return (
    <>
      <section aria-labelledby="teaching-launch-title" className="border rule bg-night-2 p-8">
        <div className="label flex justify-between gap-4 text-ink-3">
          <span>Ready to teach</span>
          <span>45 minutes</span>
        </div>
        <h2 id="teaching-launch-title" className="display-md mt-5">
          One lesson. <br />One step at a time.
        </h2>
        <p className="mt-4 leading-relaxed text-ink-2">
          Keep your place while you lead. Open a focused view of the six-part Confirmation lesson.
        </p>
        <ol className="mt-6 border-t rule">
          {teachingStages.map((item) => (
            <li
              key={item.title}
              className="flex justify-between gap-4 border-b rule py-3 text-sm"
            >
              <span className="text-ink-2">{item.title}</span>
              <span className="shrink-0 text-ink-3">
                {item.timing.replace(" minutes", " min")}
              </span>
            </li>
          ))}
        </ol>
        <button
          ref={launcher}
          type="button"
          onClick={() => {
            setStep(0);
            setOpen(true);
          }}
          className="label mt-6 flex w-full items-center justify-between gap-6 bg-gold px-6 py-4 text-night transition-colors hover:bg-gold-deep"
        >
          Start teaching view <span aria-hidden="true">↗</span>
        </button>
        <p className="mt-4 text-sm text-ink-3">
          For a teacher-led session. No student answers are entered or saved here.
        </p>
        <noscript>
          <p className="mt-4 text-sm text-ink-3">
            <a href="#lesson" className="underline underline-offset-4 hover:text-gold">
              Read the full lesson below
            </a>
            . The teaching view needs JavaScript.
          </p>
        </noscript>
      </section>

      <dialog
        ref={dialog}
        aria-labelledby="teaching-dialog-title"
        className="m-auto h-[min(850px,calc(100dvh-40px))] w-[min(1180px,calc(100vw-40px))] max-h-none max-w-none overflow-hidden border rule bg-night p-0 text-ink backdrop:bg-night/80 open:flex open:flex-col"
        onCancel={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const controls =
            event.currentTarget.querySelectorAll<HTMLElement>(
              "button:not([disabled]), a[href]",
            );
          const first = controls[0];
          const last = controls[controls.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }}
      >
        <div className="flex shrink-0 items-center justify-between gap-6 border-b rule px-8 py-6">
          <div>
            <p className="label text-gold">Saint Discovery</p>
            <h2 id="teaching-dialog-title" className="display-md mt-2">
              Confirmation lesson
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close teaching view"
            className="label border rule px-4 py-3 text-ink-2 transition-colors hover:border-gold hover:text-gold"
          >
            Close <span aria-hidden="true">×</span>
          </button>
        </div>

        <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[280px_minmax(0,1fr)]">
          <nav
            aria-label="Lesson stages"
            className="border-b rule bg-night-2 p-6 lg:border-r lg:border-b-0"
          >
            <p className="label text-ink-3">Suggested 45-minute plan</p>
            <ol className="mt-4 grid gap-2">
              {teachingStages.map((item, i) => (
                <li key={item.title}>
                  <button
                    type="button"
                    aria-current={i === step ? "step" : undefined}
                    onClick={() => setStep(i)}
                    className="flex w-full items-center gap-3 px-3 py-3 text-left text-ink-2 transition-colors hover:bg-night-3 aria-[current=step]:bg-gold aria-[current=step]:text-night"
                  >
                    <span aria-hidden="true" className="font-display text-2xl">
                      {i + 1}
                    </span>
                    <span>
                      {item.title}
                      <small className="mt-1 block text-xs opacity-80">{item.timing}</small>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <a
              href="/downloads/educators/saint-reflection-worksheet.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 block text-sm text-ink-2 underline underline-offset-4 hover:text-gold"
            >
              Open worksheet PDF ↗
            </a>
            <a
              href="/downloads/educators/confirmation-lesson-guide.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 block text-sm text-ink-2 underline underline-offset-4 hover:text-gold"
            >
              Open full lesson PDF ↗
            </a>
          </nav>

          <section aria-labelledby="teaching-stage-title" className="flex min-w-0 flex-col p-8">
            <div className="label flex flex-wrap justify-between gap-4 text-gold">
              <span>
                Stage {step + 1} of {teachingStages.length}
              </span>
              <span>{stage.timing} · suggested timing</span>
            </div>
            <h3
              id="teaching-stage-title"
              ref={heading}
              tabIndex={-1}
              className="display-lg mt-6 focus:outline-none"
            >
              {stage.title}
            </h3>
            <div className="mt-8 max-w-[65ch] space-y-5 text-lg leading-relaxed text-ink-2">
              {stage.body.map((text) => (
                <p key={text}>
                  <TeachingText text={text} />
                </p>
              ))}
            </div>
            <p className="mt-8 border-t rule pt-6 text-sm leading-relaxed text-ink-3">
              Personal reflections can stay private. Use paper or discussion; do not enter
              children’s details on this site.
            </p>
          </section>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-4 border-t rule px-8 py-5">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((current) => current - 1)}
            className="label border rule px-5 py-3 text-ink-2 transition-colors hover:border-gold hover:text-gold disabled:opacity-45"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() =>
              step === teachingStages.length - 1
                ? setOpen(false)
                : setStep((current) => current + 1)
            }
            className="label flex items-center gap-6 bg-gold px-6 py-3 text-night transition-colors hover:bg-gold-deep"
          >
            {step === teachingStages.length - 1 ? "Finish teaching view" : "Next stage"}
            <span aria-hidden="true">
              {step === teachingStages.length - 1 ? "✓" : "→"}
            </span>
          </button>
        </div>
      </dialog>
    </>
  );
}
