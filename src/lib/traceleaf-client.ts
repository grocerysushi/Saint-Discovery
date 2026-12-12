import { analyticsAllowed, clearTraceleaf, TRACELEAF_KEY, ATTEMPT_KEY, PRIVACY_DAYS } from "./visitor-privacy";
import { productionOrigins, reportingPath, validId, type TraceleafEvent } from "./traceleaf";

declare global {
  interface Window { traceleafEnabled?: boolean }
}

function allowed() {
  return window.traceleafEnabled && productionOrigins.includes(location.origin) &&
    window["ga-disable-G-C75CMC27YN"] !== true && analyticsAllowed();
}

function identity() {
  const now = Date.now();
  const saved = JSON.parse(localStorage.getItem(TRACELEAF_KEY) || "null");
  const age = now - saved?.last;
  const reuse = age >= 0 && age < PRIVACY_DAYS * 86400000 && validId.test(saved.visitor);
  const visitor = reuse ? saved.visitor : crypto.randomUUID();
  const session = reuse && age < 1800000 && validId.test(saved.session) ? saved.session : crypto.randomUUID();
  localStorage.setItem(TRACELEAF_KEY, JSON.stringify({ visitor, session, last: now }));
  return { visitor, session };
}

export function track(name: TraceleafEvent, value?: number) {
  try {
    if (!allowed()) return;
    const path = reportingPath(location.pathname);
    if (!path) return;
    const details: Record<string, string | number> = {};
    if (name === "pageview" && document.referrer) {
      const source = new URL(document.referrer);
      if (/^https?:$/.test(source.protocol) && !productionOrigins.includes(source.origin)) {
        details.referrer = source.hostname;
      }
    }
    if (name === "page_performance" && value) details.durationMs = value;
    if (name === "quiz_start" || name === "quiz_step" || name === "quiz_complete") {
      const prior = sessionStorage.getItem(ATTEMPT_KEY);
      if (!prior && name === "quiz_complete") return;
      const attempt = prior && validId.test(prior) ? prior : crypto.randomUUID();
      if (attempt !== prior) {
        sessionStorage.setItem(ATTEMPT_KEY, attempt);
        if (name !== "quiz_start") track("quiz_start");
      }
      details.attempt = attempt;
      if (name === "quiz_step" && value) details.step = value;
      if (name === "quiz_complete") sessionStorage.removeItem(ATTEMPT_KEY);
    }
    void fetch("/api/traceleaf", {
      method: "POST", keepalive: true, credentials: "omit", referrerPolicy: "origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...identity(), name, path, ...details }),
    }).catch(() => {});
  } catch {
    // Storage restrictions and measurement failures must never interrupt the quiz.
    clearTraceleaf();
  }
}

export function resetAttempt() {
  try { sessionStorage.removeItem(ATTEMPT_KEY); } catch { /* Storage unavailable. */ }
}
