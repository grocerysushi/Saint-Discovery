"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  analyticsAllowed,
  classroomMode,
  clearAnalyticsCookies,
  savePrivacyChoice,
} from "@/lib/visitor-privacy";

function statusText(classroom: boolean, enabled: boolean) {
  if (classroom) return "Classroom mode is on, so analytics is off.";
  return enabled
    ? "Analytics is on in your browser preferences."
    : "Analytics is off in your browser preferences.";
}

export function PrivacyChoices() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [classroom, setClassroom] = useState(false);
  const [notice, setNotice] = useState("");

  function open() {
    setEnabled(analyticsAllowed());
    setClassroom(classroomMode());
    setNotice("");
    dialog.current?.showModal();
  }

  function save(analytics: boolean) {
    window["ga-disable-G-C75CMC27YN"] = true;
    clearAnalyticsCookies();
    try {
      savePrivacyChoice(analytics);
      location.reload();
    } catch {
      setNotice(
        "Your browser could not save this choice. Analytics is stopped on this page. Browser privacy settings can also block it.",
      );
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="label text-ink-2 transition-colors hover:text-gold"
      >
        Privacy &amp; cookie choices
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="privacy-choices-title"
        className="m-auto w-[min(34rem,calc(100vw-2.5rem))] border rule bg-night-2 p-8 text-ink backdrop:bg-black/70"
      >
        <h2 id="privacy-choices-title" className="font-display text-2xl text-ink">
          Your privacy choices
        </h2>
        <p className="mt-4 leading-relaxed text-ink-2">
          Google Analytics uses cookies and Traceleaf uses random browser IDs to measure visits and quiz progress. Google Signals and ad
          personalization are off. Saint Discovery runs without ads.
        </p>
        <p role="status" className="mt-4 text-ink-2">
          {statusText(classroom, enabled)}
        </p>
        <p className="mt-4 leading-relaxed text-ink-2">
          You can turn analytics off here. We also respect Do Not Track, Global Privacy Control
          and any earlier refusal. Local previews are never tracked.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => save(false)}
            className="label border rule px-5 py-3 text-ink transition-colors hover:border-gold hover:text-gold"
          >
            Turn analytics off
          </button>
          <button
            type="button"
            onClick={() => save(true)}
            className="label bg-gold px-5 py-3 text-night transition-colors hover:bg-gold-deep"
          >
            Enable analytics
          </button>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-ink-3">
          Browser privacy signals still take priority. This preference stays on this device until
          you change it or clear browser storage.
        </p>
        {notice && (
          <p role="alert" className="mt-4 text-sm text-rubric">
            {notice}
          </p>
        )}
        <p className="mt-4">
          <Link href="/privacy" prefetch={false} className="label text-ink-2 hover:text-gold">
            Read the privacy policy
          </Link>
        </p>
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          className="label mt-6 border rule px-5 py-3 text-ink-2 transition-colors hover:text-gold"
        >
          Done
        </button>
      </dialog>
    </>
  );
}
