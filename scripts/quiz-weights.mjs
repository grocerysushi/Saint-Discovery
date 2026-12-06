#!/usr/bin/env node
/**
 * Prints the full option/weight table and measures how redundant the
 * "more saints you might connect with" list is under the legacy matcher.
 *
 * Run: node scripts/quiz-weights.mjs
 */
import {
  TRAITS,
  loadCandidates,
  loadQuiz,
  legacyRank,
  normalizeScores,
} from "./scoring-audit.mjs";

function proportions(values) {
  const maximum = Math.max(...values);
  if (maximum === 0) return values.map(() => 0);
  const scaled = values.map((value) => value / maximum);
  const total = scaled.reduce((sum, value) => sum + value, 0);
  return scaled.map((value) => value / total);
}

const profileKey = (saint) =>
  proportions(TRAITS.map((key) => saint[`trait_${key}`]))
    .map((value) => value.toFixed(9))
    .join(",");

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

const questions = loadQuiz();
const candidates = loadCandidates();

console.log("=== Primary trait counts across all 80 options ===");
const primaryCounts = Object.fromEntries(TRAITS.map((key) => [key, 0]));
const secondaryCounts = Object.fromEntries(TRAITS.map((key) => [key, 0]));
for (const question of questions) {
  for (const option of question.options) {
    const weights = TRAITS.map((key) => option[`trait_${key}`]);
    const maximum = Math.max(...weights);
    const primary = TRAITS[weights.indexOf(maximum)];
    primaryCounts[primary]++;
    weights.forEach((weight, index) => {
      if (weight > 0 && weight < maximum) secondaryCounts[TRAITS[index]]++;
    });
  }
}
for (const key of TRAITS) {
  console.log(
    `  ${key.padEnd(14)} primary=${String(primaryCounts[key]).padStart(2)}  secondary=${String(
      secondaryCounts[key],
    ).padStart(2)}`,
  );
}

console.log("\n=== Full option table ===");
for (const question of questions) {
  console.log(`\n${question.id}. ${question.text}`);
  for (const option of question.options) {
    const weights = TRAITS.map((key) => option[`trait_${key}`]);
    const maximum = Math.max(...weights);
    const primary = TRAITS[weights.indexOf(maximum)];
    const secondary = TRAITS.filter(
      (key, index) => weights[index] > 0 && weights[index] < maximum,
    );
    console.log(
      `  ${option.id.padEnd(7)} [${weights.join("")}] ${primary.padEnd(13)} ${secondary
        .join(",")
        .padEnd(13)} ${option.label}`,
    );
  }
}

console.log("\n=== Legacy 'more saints' redundancy ===");
const clusterOf = new Map(candidates.map((saint) => [saint.slug, profileKey(saint)]));
const random = mulberry32(4242);
const SAMPLES = 8000;
let allThreeClones = 0;
let anyClone = 0;
let cloneTotal = 0;
const distinctAltCounts = new Map();

for (let index = 0; index < SAMPLES; index++) {
  const chosen = questions.map(
    (question) => question.options[Math.floor(random() * question.options.length)],
  );
  const raw = Object.fromEntries(TRAITS.map((key) => [key, 0]));
  chosen.forEach((option) => {
    for (const key of TRAITS) raw[key] += option[`trait_${key}`];
  });
  const scores = normalizeScores(raw, questions);
  const ranked = legacyRank(scores, candidates);
  const matched = ranked[0].saint;
  const more = ranked.filter((match) => match.saint.slug !== matched.slug).slice(0, 3);
  const matchedCluster = clusterOf.get(matched.slug);
  const clones = more.filter((match) => clusterOf.get(match.saint.slug) === matchedCluster).length;
  cloneTotal += clones;
  if (clones === 3) allThreeClones++;
  if (clones > 0) anyClone++;
  const distinct = new Set(more.map((match) => clusterOf.get(match.saint.slug))).size;
  distinctAltCounts.set(distinct, (distinctAltCounts.get(distinct) ?? 0) + 1);
}

console.log(`  samples: ${SAMPLES}`);
console.log(
  `  all 3 alternatives are profile clones of the match: ${allThreeClones} (${(
    (allThreeClones / SAMPLES) *
    100
  ).toFixed(1)}%)`,
);
console.log(
  `  at least one alternative is a clone: ${anyClone} (${((anyClone / SAMPLES) * 100).toFixed(
    1,
  )}%)`,
);
console.log(`  mean clones among the 3 alternatives: ${(cloneTotal / SAMPLES).toFixed(2)}`);
console.log(
  `  distinct profiles among the 3 alternatives: ${[...distinctAltCounts.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([count, n]) => `${count}->${((n / SAMPLES) * 100).toFixed(1)}%`)
    .join("  ")}`,
);
