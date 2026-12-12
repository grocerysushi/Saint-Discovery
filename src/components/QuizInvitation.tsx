"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Icon } from "./Icons";
import { PROGRESS_KEY, RESULT_KEY } from "@/lib/quiz-storage";

function status() {
  try {
    if (sessionStorage.getItem(PROGRESS_KEY)) return "paused";
    if (sessionStorage.getItem(RESULT_KEY)) return "complete";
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
  return (
    <div className="quiz-invitation">
      <Link href="/quiz" className="action">
        {state === "paused" ? "Resume the quiz" : state === "complete" ? "Retake the quiz" : "Take the quiz"}
        <Icon name="arrow" size={22} />
      </Link>
      {state === "complete" && <Link className="story-link" href="/quiz/result">View my result <Icon name="arrow" /></Link>}
    </div>
  );
}
