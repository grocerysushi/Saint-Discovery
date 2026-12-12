"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Icon } from "./Icons";
import { useTabResult, useKeptResult } from "@/lib/kept-result";
import { PROGRESS_KEY } from "@/lib/quiz-storage";

function status() {
  try {
    if (sessionStorage.getItem(PROGRESS_KEY)) return "paused";
  } catch {
    return "new";
  }
  return "new";
}

function subscribe(update: () => void) {
  window.addEventListener("pageshow", update);
  return () => window.removeEventListener("pageshow", update);
}

export function QuizInvitation() {
  const state = useSyncExternalStore(subscribe, status, () => "new");
  const current = useTabResult();
  const kept = useKeptResult();
  const complete = current || kept;
  return (
    <div className="quiz-invitation">
      <Link href="/quiz" className="action">
        {state === "paused" ? "Resume the quiz" : complete ? "Retake the quiz" : "Take the quiz"}
        <Icon name="arrow" size={22} />
      </Link>
      {complete && <Link className="story-link" href={current ? "/quiz/result" : "/quiz/result?saved=1"}>View my result <Icon name="arrow" /></Link>}
    </div>
  );
}
