"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Plate } from "@/components/Plate";
import type { PlateArtwork } from "@/components/Plate";
import { patronSearchMatch, PATRON_SEARCH_TERMS } from "@/lib/patron-finder";

export type FinderGuide = {
  slug: string;
  label: string;
  description: string;
  names: string[];
  portrait: { name: string; artwork: PlateArtwork; connection: string } | null;
};

export type FinderTopic = { slug: string; label: string; names: string[] };

const EXAMPLES = ["Family", "Study", "Nurses", "Grief", "Decisions"];

// The guides and the topic list are rendered from props, so every link is in
// the HTML for a crawler and the search only narrows what is shown. Prefetching
// is off on every link: each visible topic would otherwise queue its own route
// request as the list is read.
export default function PatronFinder({
  guides,
  topics,
}: {
  guides: FinderGuide[];
  topics: FinderTopic[];
}) {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const foundGuides = guides.filter((guide) =>
    patronSearchMatch(query, [
      guide.label,
      guide.description,
      ...guide.names,
      PATRON_SEARCH_TERMS[guide.slug] ?? "",
    ]),
  );
  const foundTopics = topics.filter((topic) =>
    patronSearchMatch(query, [topic.label, ...topic.names]),
  );
  const hasQuery = Boolean(query.trim());
  const clear = () => {
    setQuery("");
    input.current?.focus();
  };

  return (
    <div className="mx-auto max-w-7xl px-5 pt-7 pb-20 sm:px-8">
      <div className="rounded-xl border rule bg-night-2 p-5 sm:p-7">
        <label htmlFor="patron-search" className="label block text-gold">
          Find a guide or patronage
        </label>
        <div className="mt-4 flex items-center gap-4 rounded-lg border border-ink/30 bg-night px-5 focus-within:border-gold">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="h-6 w-6 shrink-0 text-ink-3"
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m16 16 5 5" />
          </svg>
          <input
            id="patron-search"
            ref={input}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try students, grief or Joseph"
            aria-describedby="patron-search-help"
            autoComplete="off"
            className="w-full min-w-0 bg-transparent py-3 text-lg text-ink placeholder:text-ink-3 focus:outline-none"
          />
          {hasQuery ? (
            <button
              type="button"
              onClick={clear}
              className="label shrink-0 text-ink-2 hover:text-gold"
            >
              Clear
            </button>
          ) : null}
        </div>
        <p id="patron-search-help" className="mt-4 text-sm text-ink-3">
          Search a concern, occupation, place or saint’s name.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="label text-ink-3">Start with:</span>
          {EXAMPLES.map((term) => (
            <button
              key={term}
              type="button"
              aria-pressed={query === term}
              onClick={() => setQuery(query === term ? "" : term)}
              className="border rule px-4 py-2 text-sm text-ink-2 transition-colors hover:border-gold hover:text-gold aria-pressed:border-gold aria-pressed:text-gold"
            >
              {term}
            </button>
          ))}
        </div>
        <noscript>
          <p className="mt-4 text-sm text-ink-3">
            Search needs JavaScript. All guides and patronage links are available below.
          </p>
        </noscript>
      </div>

      <div className="mt-16 flex flex-wrap items-baseline justify-between gap-4">
        <h2 className="display-lg">
          {hasQuery ? "Your starting points" : "Start with everyday life"}
        </h2>
        <p role="status" aria-live="polite" aria-atomic="true" className="label text-ink-3">
          {foundGuides.length} {foundGuides.length === 1 ? "guide" : "guides"} ·{" "}
          {foundTopics.length} patronage {foundTopics.length === 1 ? "topic" : "topics"}
          {hasQuery ? " for “" + query.trim() + "”" : ""}
        </p>
      </div>

      {foundGuides.length > 0 ? (
        <section
          aria-label="Guides for everyday life"
          className="mt-10 grid gap-12 sm:grid-cols-2 lg:grid-cols-3"
        >
          {foundGuides.map((guide) => (
            <article key={guide.slug} className="flex h-full flex-col">
              {guide.portrait ? (
                <Plate
                  artwork={guide.portrait.artwork}
                  title={guide.portrait.name}
                  sizes="(max-width: 640px) 92vw, 30vw"
                />
              ) : null}
              <div className="mt-6 flex flex-1 flex-col">
                <h3 className="display-md">
                  <Link
                    href={"/patron-saint-of/" + guide.slug}
                    prefetch={false}
                    className="hover:text-gold"
                  >
                    {guide.label}
                  </Link>
                </h3>
                {guide.portrait ? (
                  <p className="label mt-3 text-gold">{guide.portrait.connection}</p>
                ) : null}
                <p className="mt-4 leading-relaxed text-ink-2">{guide.description}</p>
                <Link
                  href={"/patron-saint-of/" + guide.slug}
                  prefetch={false}
                  className="label mt-auto pt-6 text-ink-2 hover:text-gold"
                >
                  Explore the {guide.label.toLowerCase()} guide →
                </Link>
              </div>
            </article>
          ))}
        </section>
      ) : null}

      {foundTopics.length > 0 ? (
        <section aria-labelledby="patron-topic-title" className="mt-20 border-t rule pt-12">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 id="patron-topic-title" className="display-md">
                {hasQuery ? "Matching patronages" : "Browse patronages A–Z"}
              </h2>
              <p className="mt-4 leading-relaxed text-ink-2">
                Connections recorded in our saint biographies. Open a topic to meet its saints.
              </p>
            </div>
            <div className="lg:col-span-8">
              <ol className="border-t rule sm:columns-2 sm:gap-x-10">
                {foundTopics.map((topic) => (
                  <li key={topic.slug} className="break-inside-avoid border-b rule">
                    <Link
                      href={"/patron-saint-of/" + topic.slug}
                      prefetch={false}
                      className="group flex items-baseline justify-between gap-4 py-3"
                    >
                      <span className="text-ink-2 transition-colors group-hover:text-ink">
                        {topic.label}
                      </span>
                      <span className="label shrink-0 text-ink-3 transition-colors group-hover:text-gold">
                        {topic.names.length} {topic.names.length === 1 ? "saint" : "saints"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      ) : null}

      {foundGuides.length === 0 && foundTopics.length === 0 ? (
        <section className="mt-10 max-w-2xl">
          <h3 className="display-md">No guide or patronage found for “{query.trim()}”.</h3>
          <p className="mt-4 leading-relaxed text-ink-2">
            Try a broader word, such as “family” or “study”. Our directory may still have the
            saint you’re looking for.
          </p>
          <div className="label mt-6 flex flex-wrap gap-x-8 gap-y-3">
            <button type="button" onClick={clear} className="text-gold hover:text-gold-deep">
              Show all starting points
            </button>
            <Link href="/saints" prefetch={false} className="text-ink-2 hover:text-gold">
              Search the saints directory
            </Link>
          </div>
        </section>
      ) : null}

      <aside className="mt-20 border rule bg-night-2 p-8">
        <h2 className="display-md">A patron or a companion?</h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-ink-2">
          Some connections are documented or traditional patronages. Others are invitations to
          reflect with a saint whose life speaks to a situation. Each guide explains the
          distinction and links its sources.
        </p>
        <Link
          href="/quiz"
          prefetch={false}
          className="label mt-6 inline-block text-gold hover:text-gold-deep"
        >
          Not sure where to begin? Take the saint quiz →
        </Link>
      </aside>
    </div>
  );
}
