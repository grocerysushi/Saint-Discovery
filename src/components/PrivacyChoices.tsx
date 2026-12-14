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
  if (classroom) return "Classroom mode is on. Analytics and ads are off.";
  return enabled
    ? "Your site preferences allow analytics and Mediavine."
    : "Analytics and ads are off in this browser.";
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

  function save(allow: boolean) {
    window["ga-disable-G-C75CMC27YN"] = true;
    clearAnalyticsCookies();
    try {
      savePrivacyChoice(allow);
      location.reload();
    } catch {
      setNotice(
        "Your browser could not save this choice. Check your browser’s storage settings and try again.",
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
          Google Analytics and Traceleaf measure visits and quiz progress. Mediavine and
          its partners may use cookies and device identifiers to show and measure ads.
          You can turn off all three services here.
        </p>
        <p role="status" className="mt-4 text-ink-2">
          {statusText(classroom, enabled)}
        </p>
        <p className="mt-4 leading-relaxed text-ink-2">
          Mediavine manages separate ad consent choices where available. Allowing its script
          here does not override those choices.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => save(false)}
            className="label border rule px-5 py-3 text-ink transition-colors hover:border-gold hover:text-gold"
          >
            Turn off analytics and ads
          </button>
          <button
            type="button"
            onClick={() => save(true)}
            className="label bg-gold px-5 py-3 text-night transition-colors hover:bg-gold-deep"
          >
            Allow analytics and Mediavine
          </button>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-ink-3">
          Do Not Track and Global Privacy Control take priority. This preference stays on this device until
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
