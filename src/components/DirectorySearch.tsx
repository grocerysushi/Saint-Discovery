"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { track } from "@/lib/traceleaf-client";
import { Icon } from "./Icons";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const ACCENTS = /[\u0300-\u036f]/g;
const BATCH_SIZE = 48;

function fold(value: string): string {
  return value.normalize("NFD").replace(ACCENTS, "").toLowerCase().trim();
}

/**
 * The directory itself is rendered on the server, so every saint is a real link
 * in the HTML and crawlers see the whole catalogue. This wrapper handles search,
 * gender/month/letter filters, card vs. compact A-Z view, and progressive display
 * without shipping the full saint catalogue in the client JavaScript bundle.
 */
export function DirectorySearch({
  total,
  letters,
  children,
}: {
  total: number;
  letters: string[];
  children: ReactNode;
}) {
  const [query, setQuery] = useState("");
  const [gender, setGender] = useState<"" | "female" | "male">("");
  const [month, setMonth] = useState("");
  const [letter, setLetter] = useState("");
  const [view, setView] = useState<"cards" | "list">("cards");
  const [limit, setLimit] = useState(BATCH_SIZE);
  const root = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLParagraphElement>(null);
  const moreWrapRef = useRef<HTMLDivElement>(null);
  const moreBtnRef = useRef<HTMLButtonElement>(null);
  const allBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!query.trim()) return;
    const timer = setTimeout(() => track("directory_search"), 700);
    return () => clearTimeout(timer);
  }, [query]);

  const hasFilters = Boolean(query.trim() || gender || month || letter);

  useEffect(() => {
    const scope = root.current;
    if (!scope) return;

    const needle = fold(query);
    const paginate = view === "cards" && !hasFilters;
    let matched = 0;
    let shown = 0;

    scope.querySelectorAll<HTMLElement>("[data-saint]").forEach((entry) => {
      const text = entry.dataset.saint ?? "";
      const entryGender = entry.dataset.gender ?? "";
      const entryMonth = entry.dataset.month ?? "";
      const entryLetter = entry.dataset.letter ?? "";

      const isMatch =
        (needle === "" || text.includes(needle)) &&
        (gender === "" || entryGender === gender) &&
        (month === "" || entryMonth === month) &&
        (letter === "" || entryLetter === letter);

      if (!isMatch) {
        entry.hidden = true;
        return;
      }

      matched += 1;
      const withinLimit = !paginate || shown < limit;
      entry.hidden = !withinLimit;
      if (withinLimit) shown += 1;
    });

    scope.querySelectorAll<HTMLElement>("[data-letter-section]").forEach((section) => {
      const visibleInSection = section.querySelectorAll("[data-saint]:not([hidden])").length;
      section.hidden = visibleInSection === 0;
      const badge = section.querySelector<HTMLElement>("[data-letter-count]");
      if (badge) badge.textContent = String(visibleInSection);
    });

    const empty = scope.querySelector<HTMLElement>("[data-empty]");
    if (empty) empty.hidden = matched > 0;

    if (countRef.current) {
      countRef.current.textContent =
        shown < matched
          ? `Showing ${shown} of ${matched} saints`
          : `${matched} of ${total} saints`;
    }

    const remaining = Math.max(0, matched - shown);
    if (moreWrapRef.current) moreWrapRef.current.hidden = remaining === 0;
    if (moreBtnRef.current) {
      moreBtnRef.current.textContent = `Show ${Math.min(BATCH_SIZE, remaining)} more saints (${remaining} remaining)`;
    }
    if (allBtnRef.current) {
      allBtnRef.current.textContent = `Show all ${matched}`;
    }
  }, [query, gender, month, letter, view, limit, hasFilters, total]);

  function filterByLetter(value: string) {
    setLetter(current => current === value ? "" : value);
    setLimit(BATCH_SIZE);
    // The sticky alphabet can be used far down the page. Return to the first match.
    if (root.current && root.current.getBoundingClientRect().top < 0) {
      root.current.scrollIntoView({ block: "start" });
    }
  }

  const clearFilters = () => {
    setQuery("");
    setGender("");
    setMonth("");
    setLetter("");
    setLimit(BATCH_SIZE);
  };

  return (
    <div ref={root} data-view={view} className="directory group/dir">
      <div className="border-t rule bg-night-2/60">
        <div className="mx-auto max-w-7xl px-5 py-7 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="w-full lg:min-w-72 lg:flex-1">
              <label htmlFor="saint-search" className="label block text-gold">
                Search saints
              </label>
              <div className="search-field">
                <Icon name="search" />
                <input
                  id="saint-search"
                  type="search"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setLimit(BATCH_SIZE);
                  }}
                  autoComplete="off"
                  placeholder="Try Francis, Italy or October"
                  className="min-w-0 flex-1 text-base text-ink placeholder:text-ink-3 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-end gap-4">
              <div>
                <span className="label block text-ink-3">Filter</span>
                <div className="mt-3 flex border border-ink/25 bg-night">
                  {(
                    [
                      ["", "All"],
                      ["female", "Women"],
                      ["male", "Men"],
                    ] as const
                  ).map(([value, label]) => (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={gender === value}
                      onClick={() => {
                        setGender(value);
                        setLimit(BATCH_SIZE);
                      }}
                      className={
                        "label px-4 py-3 transition-colors " +
                        (gender === value
                          ? "bg-gold text-night"
                          : "text-ink-2 hover:text-gold")
                      }
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="saint-month" className="label block text-ink-3">
                  Feast month
                </label>
                <select
                  id="saint-month"
                  value={month}
                  onChange={(event) => {
                    setMonth(event.target.value);
                    setLimit(BATCH_SIZE);
                  }}
                  className="label mt-3 border border-ink/25 bg-night px-4 py-3 text-ink focus:border-gold focus:outline-none"
                >
                  <option value="">All months</option>
                  {MONTHS.map((m) => (
                    <option key={m} value={m.toLowerCase()}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="label block text-ink-3">View</span>
                <div className="mt-3 flex border border-ink/25 bg-night">
                  <button
                    type="button"
                    aria-pressed={view === "cards"}
                    onClick={() => setView("cards")}
                    className={
                      "label px-4 py-3 transition-colors " +
                      (view === "cards"
                        ? "bg-gold text-night"
                        : "text-ink-2 hover:text-gold")
                    }
                  >
                    Cards
                  </button>
                  <button
                    type="button"
                    aria-pressed={view === "list"}
                    onClick={() => setView("list")}
                    className={
                      "label px-4 py-3 transition-colors " +
                      (view === "list"
                        ? "bg-gold text-night"
                        : "text-ink-2 hover:text-gold")
                    }
                  >
                    A–Z List
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t rule pt-5">
            <p ref={countRef} className="label text-ink-3" aria-live="polite">
              {total} of {total} saints
            </p>
            {hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="label text-gold underline underline-offset-4 hover:text-ink"
              >
                Clear filters
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Interactive A–Z letter bar: click any letter to focus the catalogue cleanly. */}
      <div className="border-y rule bg-night/95 backdrop-blur-md lg:sticky lg:top-[var(--header-size)] lg:z-30">
        <nav aria-label="Filter by first letter" className="mx-auto max-w-7xl px-5 py-3.5 sm:px-8">
          <ol className="flex flex-wrap items-center justify-between gap-1">
            <li>
              <button
                type="button"
                aria-pressed={letter === ""}
                onClick={() => filterByLetter("")}
                className={
                  "label px-2.5 py-1.5 transition-colors " +
                  (letter === ""
                    ? "bg-gold text-night"
                    : "text-ink-2 hover:text-gold")
                }
              >
                All
              </button>
            </li>
            {letters.map((entry) => (
              <li key={entry}>
                <button
                  type="button"
                  aria-pressed={letter === entry}
                  onClick={() => filterByLetter(entry)}
                  className={
                    "label px-2.5 py-1.5 transition-colors " +
                    (letter === entry
                      ? "bg-gold text-night"
                      : "text-ink-2 hover:text-gold")
                  }
                >
                  {entry}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      {children}

      <div
        ref={moreWrapRef}
        hidden
        className="mx-auto -mt-12 flex max-w-7xl flex-wrap items-center justify-center gap-5 px-5 pb-24 sm:px-8"
      >
        <button
          ref={moreBtnRef}
          type="button"
          onClick={() => setLimit((current) => current + BATCH_SIZE)}
          className="label bg-gold px-7 py-4 text-night transition-colors hover:bg-gold-deep"
        >
          Show more saints
        </button>
        <button
          ref={allBtnRef}
          type="button"
          onClick={() => setLimit(total)}
          className="label border border-ink/30 px-6 py-4 text-ink-2 transition-colors hover:border-gold hover:text-gold"
        >
          Show all {total}
        </button>
      </div>
    </div>
  );
}
