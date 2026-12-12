"use client";

import Link from "next/link";
import { useState } from "react";
import { Credit, type PlateArtwork } from "./Plate";
import { track } from "@/lib/traceleaf-client";
import { Icon } from "./Icons";
import { SaveSaint } from "./SavedSaints";

interface Feast {
  feast: string;
  exact: boolean;
  name: string;
  slug: string;
  summary: string;
  image: PlateArtwork;
  others: { name: string; slug: string }[];
}

type Month = { name: string; days: (Feast | null)[] };

export function BirthdayFinder({ months }: { months: Month[] }) {
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const selected = months[Number(month) - 1];
  const count = selected?.days.length ?? 31;
  const result = submitted ? selected?.days[Number(day) - 1] : null;

  return (
    <div className="birthday-panel">
      <form autoComplete="off" onSubmit={event => {
        event.preventDefault();
        setSubmitted(true);
        track("birthday_lookup");
      }}>
        <label>
          <span className="label">Month</span>
          <select required value={month} onChange={event => {
            const value = event.target.value;
            setMonth(value);
            if (value && Number(day) > months[Number(value) - 1].days.length) setDay("");
            setSubmitted(false);
          }}>
            <option value="">Month</option>
            {months.map(({ name }, index) => <option key={name} value={index + 1}>{name}</option>)}
          </select>
        </label>
        <label>
          <span className="label">Day</span>
          <select required value={day} onChange={event => {
            setDay(event.target.value);
            setSubmitted(false);
          }}>
            <option value="">Day</option>
            {Array.from({ length: count }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
          </select>
        </label>
        <button className="action" type="submit">Find my saint <Icon name="arrow" size={18} /></button>
      </form>
      <p className="mt-4 text-sm text-ink-3">No year needed. Your date stays in this tab and isn’t saved.</p>
      <noscript>Enable JavaScript to look up a date, or browse the calendar below.</noscript>
      <div aria-live="polite" aria-atomic="true">
        {result ? (
          <section className="birthday-match">
            {!result.exact && (
              <p className="birthday-fallback">
                We have no recorded feast for {selected.name} {day}. The closest feast in our calendar is {result.feast}.
              </p>
            )}
            <div className="daily-content">
              <figure>
                <Link href={"/saints/" + result.slug} prefetch={false} className="daily-picture" aria-label={"Read about " + result.name}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- local directory thumbnail */}
                  <img src={result.image.src} alt={result.image.alt} />
                </Link>
                <details className="art-credit">
                  <summary>Artwork credit</summary>
                  <Credit artwork={result.image} />
                </details>
              </figure>
              <div>
                <p className="label text-gold">{result.exact ? "Birthday feast" : "Nearby feast"} · {result.feast}</p>
                <h2 className="display-md mt-3">{result.name}</h2>
                <p className="birthday-summary mt-3 text-ink-2">{result.summary}</p>
                <div className="daily-actions">
                  <Link href={"/saints/" + result.slug} prefetch={false} className="story-link">Read the story <Icon name="arrow" size={16} /></Link>
                  <SaveSaint name={result.name} slug={result.slug} />
                </div>
              </div>
            </div>
            {result.others.length > 0 && (
              <div className="mt-6 border-t rule pt-5">
                <h3 className="text-2xl">Also celebrated on {result.feast}</h3>
                <ul>
                  {result.others.map(other => (
                    <li key={other.slug}>
                      <Link className="story-link" prefetch={false} href={"/saints/" + other.slug}>{other.name} <Icon name="arrow" size={16} /></Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        ) : submitted && <p className="mt-6">We couldn’t find a nearby feast. Try another date or explore the calendar below.</p>}
      </div>
    </div>
  );
}
