"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

/**
 * The directory itself is rendered on the server, so every saint is a real link
 * in the HTML and a crawler sees the whole catalogue. This wrapper only filters
 * it: the query is matched against each entry's data-saint text, which keeps the
 * saint data out of the client bundle entirely.
 */
export function DirectorySearch({
  total,
  children,
}: {
  total: number;
  children: ReactNode;
}) {
  const [query, setQuery] = useState("");
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scope = root.current;
    if (!scope) return;

    const needle = query.trim().toLowerCase();
    let visible = 0;

    scope.querySelectorAll<HTMLElement>("[data-saint]").forEach((entry) => {
      const matches = needle === "" || (entry.dataset.saint ?? "").includes(needle);
      entry.hidden = !matches;
      if (matches) visible += 1;
    });

    // A letter with nothing left under it takes its heading and its jump link
    // with it, so a filtered directory reads as a shorter index rather than a
    // list of empty sections.
    scope.querySelectorAll<HTMLElement>("[data-letter-section]").forEach((section) => {
      section.hidden = section.querySelector("[data-saint]:not([hidden])") === null;
    });

    scope.querySelectorAll<HTMLElement>("[data-jump]").forEach((jump) => {
      const section = scope.querySelector<HTMLElement>(
        '[data-letter-section="' + jump.dataset.jump + '"]',
      );
      jump.hidden = section === null || section.hidden;
    });

    const count = scope.querySelector<HTMLElement>("[data-count]");
    if (count) count.textContent = String(visible);

    const empty = scope.querySelector<HTMLElement>("[data-empty]");
    if (empty) empty.hidden = visible > 0;
  }, [query]);

  return (
    <div ref={root}>
      <div className="mx-auto max-w-7xl px-5 pt-14 sm:px-8">
        <label htmlFor="saint-search" className="label block text-gold">
          Find a saint
        </label>
        <div className="mt-5 flex flex-wrap items-baseline gap-x-8 gap-y-3">
          <input
            id="saint-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
            placeholder="Name, other name, feast day or patronage"
            className="w-full max-w-md border border-ink/30 bg-night-2 px-5 py-4 text-lg text-ink placeholder:text-ink-3 focus:border-gold focus:outline-none"
          />
          <p className="label text-ink-3" aria-live="polite">
            <span data-count>{total}</span> of {total} shown
          </p>
        </div>
      </div>
      {children}
    </div>
  );
}
