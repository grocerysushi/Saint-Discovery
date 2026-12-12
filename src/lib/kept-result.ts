"use client";

import { useMemo, useSyncExternalStore } from "react";
import { RESULT_KEY } from "./quiz-storage";

const KEY = "saint-discovery:kept-result:v1";
const CHANGE = "saint-discovery:result-change";

export type Match = {
  version: 3;
  slug: string;
  profile: number[];
  alternatives: { slug: string; close: boolean }[];
};

type KeptResult = { match: Match; day: number };

function subscribe(update: () => void) {
  window.addEventListener(CHANGE, update);
  window.addEventListener("storage", update);
  window.addEventListener("pageshow", update);
  return () => {
    window.removeEventListener(CHANGE, update);
    window.removeEventListener("storage", update);
    window.removeEventListener("pageshow", update);
  };
}

function snapshot() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}

function slug(value: unknown) {
  return typeof value === "string" && /^[a-z0-9-]{1,120}$/.test(value);
}

// Keep just the fields needed to reconstruct this view. The tab also holds
// the preference and raw scores, which must not go into persistent storage.
function matchFrom(value: Match): Match | null {
  if (value?.version !== 3 || !slug(value.slug) ||
      !Array.isArray(value.profile) || value.profile.length !== 6 ||
      !value.profile.every(n => Number.isFinite(n) && n >= 0 && n <= 1) ||
      !Array.isArray(value.alternatives) || value.alternatives.length > 7 ||
      !value.alternatives.every(item => slug(item?.slug) && typeof item.close === "boolean")) return null;
  return {
    version: 3, slug: value.slug, profile: value.profile,
    alternatives: value.alternatives.map(({ slug, close }) => ({ slug, close })),
  };
}

function tabSnapshot() {
  try { return sessionStorage.getItem(RESULT_KEY); } catch { return null; }
}

export function useTabResult() {
  const raw = useSyncExternalStore(subscribe, tabSnapshot, () => undefined);
  return useMemo(() => {
    if (raw === undefined) return undefined;
    try { return matchFrom(JSON.parse(raw ?? "null")); } catch { return null; }
  }, [raw]);
}

function parse(raw: string | null): KeptResult | null {
  try {
    if (!raw) return null;
    const { match, day } = JSON.parse(raw);
    const result = matchFrom(match);
    return result ? { match: result, day: [0, 1, 2].includes(day) ? day : 0 } : null;
  } catch { return null; }
}

export function useKeptResult() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  return useMemo(() => parse(raw), [raw]);
}

export function storeResult(match: Match | null, day = 0) {
  try {
    if (match) localStorage.setItem(KEY, JSON.stringify({ match: matchFrom(match), day }));
    else localStorage.removeItem(KEY);
    window.dispatchEvent(new Event(CHANGE));
    return true;
  } catch { return false; }
}
