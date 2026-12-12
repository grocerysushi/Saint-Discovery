"use client";

import Link from "next/link";
import { useMemo, type RefObject, useState, useSyncExternalStore } from "react";
import { storeResult, useKeptResult } from "@/lib/kept-result";
import { Icon } from "./Icons";

type Bookmark = { slug: string; name: string };
const KEY = "saint-discovery:saved:v1";
const CHANGE = "saint-discovery:saved-change";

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
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function parse(raw: string | null): Bookmark[] {
  try {
    const entries = JSON.parse(raw || "[]");
    if (Array.isArray(entries)) {
      return entries.filter(item => typeof item?.name === "string" &&
        typeof item.slug === "string" && /^[a-z0-9-]+$/.test(item.slug));
    }
  } catch {
    // Ignore unreadable local data.
  }
  return [];
}

function useBookmarks() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  const saved = useMemo(() => parse(raw), [raw]);
  const [error, setError] = useState(false);

  function toggle({ slug, name }: Bookmark) {
    const current = parse(snapshot());
    const next = current.some(item => item.slug === slug)
      ? current.filter(item => item.slug !== slug)
      : [{ slug, name }, ...current];
    try {
      if (next.length) localStorage.setItem(KEY, JSON.stringify(next));
      else localStorage.removeItem(KEY);
      window.dispatchEvent(new Event(CHANGE));
      setError(false);
    } catch {
      setError(true);
    }
  }
  return { saved, toggle, error };
}

const warning = <p className="text-sm text-rubric" role="alert">Your browser couldn’t update saved saints. Check site storage settings.</p>;

export function SaveSaint({ slug, name }: Bookmark) {
  const { saved, toggle, error } = useBookmarks();
  const active = saved.some(item => item.slug === slug);
  return (
    <div className="save-control">
      <button className="save-button" aria-pressed={active} onClick={() => toggle({ slug, name })}>
        <Icon name="bookmark" size={18} filled={active} />
        {active ? "Saved" : "Save saint"}
      </button>
      {error && warning}
    </div>
  );
}

export function SavedSaints({ dialog }: { dialog: RefObject<HTMLDialogElement | null> }) {
  const kept = useKeptResult();
  const [removeError, setRemoveError] = useState(false);
  const { saved, toggle, error } = useBookmarks();
  return (
    <>
      <button type="button" className="saved-trigger" aria-label={`Saved saints (${saved.length})`}
        aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <Icon name="bookmark" filled={saved.length > 0 || !!kept} />
        <span>Saved{saved.length ? ` (${saved.length})` : ""}</span>
      </button>
      <dialog ref={dialog} aria-labelledby="saved-title" className="saved-dialog">
        <div className="flex items-center justify-between gap-3">
          <h2 className="display-md" id="saved-title">Saved saints</h2>
          <button className="icon-action" onClick={() => dialog.current?.close()} aria-label="Close saved saints"><Icon name="close" /></button>
        </div>
        <p className="mt-3 text-ink-2">Your reading list stays in this browser on this device.</p>
        {kept && (
          <div className="kept-links">
            <Link className="story-link" href="/quiz/result?saved=1" onClick={() => dialog.current?.close()}>
              View saved quiz result <Icon name="arrow" size={16} />
            </Link>
            <button type="button" className="story-link" onClick={() => setRemoveError(!storeResult(null))}>
              Forget result
            </button>
            {removeError && <p role="alert">Unable to remove the result. Check browser storage settings.</p>}
          </div>
        )}
        {saved.length ? (
          <ul className="my-6 border-t rule">
            {saved.map(item => (
              <li className="flex items-center gap-2 border-b rule" key={item.slug}>
                <Link className="flex-1 py-4 text-gold hover:underline" href={"/saints/" + item.slug}
                  onClick={() => dialog.current?.close()}>{item.name}</Link>
                <button className="icon-action" aria-label={"Remove " + item.name} onClick={() => toggle(item)}>
                  <Icon name="bookmark" filled size={18} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="my-6 rounded-xl bg-night-2 p-5 text-ink-2">
            Choose “Save saint” on a biography, daily reading or quiz result to find it here.
          </p>
        )}
        {error && warning}
        <Link href="/saints" prefetch={false} className="action" onClick={() => dialog.current?.close()}>
          Explore saints <Icon name="arrow" />
        </Link>
      </dialog>
    </>
  );
}
