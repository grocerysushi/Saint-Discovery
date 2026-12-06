#!/usr/bin/env node
/**
 * Compares the legacy matcher against the profile-v3 variants on identical
 * simulated answer patterns.
 *
 * Run: node scripts/build-match-data.mjs && node scripts/scoring-eval.mjs
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import {
  TRAITS,
  loadCandidates,
  loadQuiz,
  legacyRank,
  normalizeScores,
} from "./scoring-audit.mjs";
import {
  legacyCalibration,
  rankClusters,
  rawTraitScores,
  selectMatches,
  softmax,
  standardize,
  traitMoments,
} from "../src/lib/scoring.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(root, "src", "lib", "data");
const clusters = JSON.parse(readFileSync(path.join(dataDir, "match-clusters.json"), "utf8"));

const questions = loadQuiz();
const candidates = loadCandidates();
const moments = traitMoments(questions);

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const random = mulberry32(20261205);

function randomAnswers() {
  return questions.map((q) => q.options[Math.floor(random() * q.options.length)]);
}

function traitAnswers(trait, strength = 0.85) {
  return questions.map((q) => {
    const ranked = [...q.options].sort(
      (a, b) => b['trait_' + trait] - a['trait_' + trait],
    );
    return random() < strength
      ? ranked[0]
      : ranked[Math.floor(random() * ranked.length)];
  });
}

const dominant = (values) => {
  let best = 0;
  for (let index = 1; index < values.length; index++) {
    if (values[index] > values[best]) best = index;
  }
  return TRAITS[best];
};

const legacyRun = (chosen, gender) => {
  const raw = Object.fromEntries(TRAITS.map((key) => [key, 0]));
  chosen.forEach((option) => {
    for (const key of TRAITS) raw[key] += option['trait_' + key];
  });
  const scores = normalizeScores(raw, questions);
  const pool = candidates.filter((saint) => saint.gender === gender);
  const ranked = legacyRank(scores, pool);
  return {
    match: ranked[0].saint.slug,
    dominant: dominant(TRAITS.map((key) => ranked[0].saint['trait_' + key])),
    tied: ranked.filter((entry) => entry.bucket === ranked[0].bucket).length,
    alternatives: ranked.slice(1, 4).map((entry) => entry.saint.slug),
    close: undefined,
  };
};

const clusterRun = (method, distance) => (chosen, gender) => {
  const raw = rawTraitScores(chosen);
  const profile =
    method === "standardized" ? softmax(standardize(raw, moments)) : legacyCalibration(raw, questions);
  const ranked = rankClusters(profile, clusters.clusters[gender], distance);
  const selection = selectMatches(ranked);
  return {
    match: selection.match.cluster.rep,
    dominant: dominant(selection.match.cluster.profile),
    tied: 1,
    alternatives: selection.alternatives.map((entry) => entry.cluster.rep),
    close: selection.alternatives.filter((entry) => entry.close).length,
  };
};

const variants = [
  ["legacy (balanced-profile-v2)", legacyRun],
  ["v3 jsd + standardized", clusterRun("standardized", "jensen-shannon")],
  ["v3 jsd + legacy calibration", clusterRun("legacy-calibrated", "jensen-shannon")],
  ["v3 legacy metric + standardized", clusterRun("standardized", "legacy-similarity")],
  ["v3 cosine + standardized", clusterRun("standardized", "cosine")],
  ["v3 cosine + legacy calibration", clusterRun("legacy-calibrated", "cosine")],
];

const profileOf = new Map();
for (const saint of candidates) {
  const values = TRAITS.map((key) => saint['trait_' + key]);
  const total = values.reduce((a, b) => a + b, 0);
  profileOf.set(saint.slug, values.map((v) => (v / total).toFixed(9)).join(","));
}

const SAMPLES = 20000;
const shared = [];
for (let index = 0; index < SAMPLES; index++) {
  shared.push({ gender: index % 2 === 0 ? "Male" : "Female", chosen: randomAnswers() });
}

console.log("questions: " + questions.length + "   candidates: " + candidates.length + "   samples: " + SAMPLES);
console.log("");

for (const [name, run] of variants) {
  const winners = new Map();
  let tieDecided = 0;
  let cloneAlternatives = 0;
  let closeTotal = 0;
  let closeSamples = 0;

  for (const sample of shared) {
    const result = run(sample.chosen, sample.gender);
    winners.set(result.match, (winners.get(result.match) ?? 0) + 1);
    if (result.tied > 1) tieDecided++;
    if (
      result.alternatives.some(
        (slug) => profileOf.get(slug) === profileOf.get(result.match),
      )
    ) {
      cloneAlternatives++;
    }
    if (result.close !== undefined) {
      closeTotal += result.close;
      closeSamples++;
    }
  }

  const sorted = [...winners.entries()].sort((a, b) => b[1] - a[1]);
  const top10 = sorted.slice(0, 10).reduce((sum, [, count]) => sum + count, 0) / SAMPLES;

  console.log("=== " + name + " ===");
  console.log("  winner decided by a tie:         " + ((tieDecided / SAMPLES) * 100).toFixed(1) + "%");
  console.log("  distinct saints that ever win:    " + sorted.length);
  console.log("  top 10 winners take:              " + (top10 * 100).toFixed(1) + "%");
  console.log("  results with a clone alternative: " + ((cloneAlternatives / SAMPLES) * 100).toFixed(1) + "%");
  if (closeSamples > 0) {
    console.log("  mean alternatives marked close:   " + (closeTotal / closeSamples).toFixed(2) + " of 3");
  }
  console.log("  trait-consistent answerers:");

  for (const trait of TRAITS) {
    const TRIALS = 1500;
    let correct = 0;
    const traitWinners = new Map();
    for (let index = 0; index < TRIALS; index++) {
      const gender = index % 2 === 0 ? "Male" : "Female";
      const result = run(traitAnswers(trait), gender);
      if (result.dominant === trait) correct++;
      traitWinners.set(result.match, (traitWinners.get(result.match) ?? 0) + 1);
    }
    const top = [...traitWinners.entries()].sort((a, b) => b[1] - a[1]);
    console.log(
      "    " + trait.padEnd(14) +
        " accuracy " + ((correct / TRIALS) * 100).toFixed(1) + "%" +
        "   winners " + String(top.length).padStart(3) +
        "   top " + top[0][0] + "(" + ((top[0][1] / TRIALS) * 100).toFixed(0) + "%)",
    );
  }
  console.log("");
}

