#!/usr/bin/env node
/**
 * Audit of the legacy matcher (lib/scoring.ts, "balanced-profile-v2").
 *
 * Answers one question with numbers: how often is the top match decided by the
 * tie-break hash rather than by a real difference in profile similarity?
 *
 * Run: node scripts/scoring-audit.mjs
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(root, "src", "lib", "data");
const read = (name) => JSON.parse(readFileSync(path.join(dataDir, name), "utf8"));

export const TRAITS = [
  "contemplative",
  "charitable",
  "intellectual",
  "courageous",
  "joyful",
  "mystical",
];

// ---------------------------------------------------------------- review index
// Mirrors lib/saint-reviews.ts so the audit uses the production candidate pool.
const reviews = {};
for (const file of [
  "saint-reviews.json",
  "saint-reviews-research1.json",
  "saint-reviews-research2.json",
  "saint-reviews-research3.json",
  "saint-reviews-root.json",
]) {
  for (const [slug, review] of Object.entries(read(file))) reviews[slug] = review;
}
for (const entry of read("directory-additions.json")) reviews[entry.saint.slug] = entry.review;

const canonicalSlug = (slug) =>
  reviews[slug]?.status === "duplicate" ? reviews[slug].canonical_slug : slug;
const isPublished = (slug) =>
  reviews[slug]?.status === "source-reviewed" && reviews[slug].kind === "saint";

export function loadCandidates() {
  return read("quiz-saints.json")
    .filter((saint) => canonicalSlug(saint.slug) === saint.slug)
    .filter((saint) => isPublished(saint.slug));
}

export function loadQuiz() {
  const quiz = read("quiz.json");
  return quiz.questions.map((question) => ({
    ...question,
    options: quiz.options.filter((option) => option.question_id === question.id),
  }));
}

// ------------------------------------------------------------ legacy algorithm
export function normalizeScores(scores, questions) {
  const out = {};
  for (const key of TRAITS) {
    const maximum = questions.reduce(
      (sum, question) =>
        sum + Math.max(0, ...question.options.map((option) => option[`trait_${key}`])),
      0,
    );
    out[key] = maximum > 0 ? (scores[key] / maximum) * 100 : 0;
  }
  return out;
}

function proportions(values) {
  if (values.some((value) => !Number.isFinite(value) || value < 0)) return null;
  const maximum = Math.max(...values);
  if (maximum === 0) return values.map(() => 0);
  const scaled = values.map((value) => value / maximum);
  const total = scaled.reduce((sum, value) => sum + value, 0);
  return scaled.map((value) => value / total);
}

function tieKey(profile, slug) {
  let hash = 2166136261;
  for (const character of `${profile}:${slug}`) {
    hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  }
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
  return (hash ^ (hash >>> 16)) >>> 0;
}

export function legacyRank(scores, saints) {
  const profile = proportions(TRAITS.map((key) => scores[key]));
  const profileKey = profile.map((value) => value.toFixed(6)).join(",");
  const magnitude = (values) => Math.sqrt(values.reduce((sum, v) => sum + v * v, 0));
  const userMagnitude = magnitude(profile);
  const userPeak = Math.max(...profile);
  const maximumDistance = Math.sqrt(TRAITS.length);
  const matches = [];

  for (const saint of saints) {
    const candidate = proportions(TRAITS.map((key) => saint[`trait_${key}`]));
    if (!candidate || candidate.every((value) => value === 0)) continue;
    let similarity = 0;
    if (userMagnitude > 0) {
      const cosine =
        profile.reduce((sum, value, index) => sum + value * candidate[index], 0) /
        (userMagnitude * magnitude(candidate));
      const candidatePeak = Math.max(...candidate);
      const distance = Math.sqrt(
        profile.reduce(
          (sum, value, index) =>
            sum + (value / userPeak - candidate[index] / candidatePeak) ** 2,
          0,
        ),
      );
      similarity = Math.min(
        1,
        Math.max(
          0,
          (0.7 * cosine + 0.3 * (maximumDistance - distance)) / (0.7 + 0.3 * maximumDistance),
        ),
      );
    }
    matches.push({
      saint,
      similarity,
      bucket: Math.round(similarity * 1e12),
      tie: tieKey(profileKey, saint.slug),
    });
  }

  return matches.sort(
    (a, b) =>
      b.bucket - a.bucket ||
      a.tie - b.tie ||
      (a.saint.slug < b.saint.slug ? -1 : a.saint.slug > b.saint.slug ? 1 : 0),
  );
}

// ------------------------------------------------------------------- sampling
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

function answerScores(questions, chosenOptions) {
  const scores = Object.fromEntries(TRAITS.map((key) => [key, 0]));
  chosenOptions.forEach((option) => {
    for (const key of TRAITS) scores[key] += option[`trait_${key}`];
  });
  return scores;
}

function randomProfile(questions, random) {
  return questions.map((question) => question.options[Math.floor(random() * question.options.length)]);
}

function traitConsistentProfile(questions, trait, random, strength = 0.85) {
  return questions.map((question) => {
    const ranked = [...question.options].sort(
      (a, b) => b[`trait_${trait}`] - a[`trait_${trait}`],
    );
    return random() < strength ? ranked[0] : ranked[Math.floor(random() * ranked.length)];
  });
}

// ---------------------------------------------------------------------- report
function main() {
  const questions = loadQuiz();
  const candidates = loadCandidates();
  const random = mulberry32(20261205);

  console.log("=== Quiz shape ===");
  console.log(`questions: ${questions.length}`);
  console.log(`options per question: ${[...new Set(questions.map((q) => q.options.length))].join(", ")}`);
  console.log(`candidate saints (production pool): ${candidates.length}`);

  console.log("\n=== Trait availability (max achievable points per trait) ===");
  for (const key of TRAITS) {
    const maximum = questions.reduce(
      (sum, question) =>
        sum + Math.max(0, ...question.options.map((option) => option[`trait_${key}`])),
      0,
    );
    const primaries = questions.filter((question) =>
      question.options.some((option) => option[`trait_${key}`] === 3),
    ).length;
    const questionsWhereMaxIs3 = questions.filter(
      (question) => Math.max(...question.options.map((o) => o[`trait_${key}`])) === 3,
    ).length;
    console.log(
      `  ${key.padEnd(14)} max=${String(maximum).padStart(3)}  questions offering 3: ${String(
        questionsWhereMaxIs3,
      ).padStart(2)}  questions with a 3-option: ${primaries}`,
    );
  }

  console.log("\n=== Option weight patterns ===");
  const patterns = new Map();
  for (const question of questions) {
    for (const option of question.options) {
      const weights = TRAITS.map((key) => option[`trait_${key}`]);
      const signature = weights.join("");
      patterns.set(signature, (patterns.get(signature) ?? 0) + 1);
    }
  }
  [...patterns.entries()]
    .sort((a, b) => b[1] - a[1])
    .forEach(([signature, count]) => console.log(`  ${signature}  x${count}`));
  console.log("  (columns: contemplative charitable intellectual courageous joyful mystical)");

  console.log("\n=== Questions whose four options do not cover four distinct primary traits ===");
  for (const question of questions) {
    const primaries = question.options.map((option) =>
      TRAITS.reduce((best, key) =>
        option[`trait_${key}`] > option[`trait_${best}`] ? key : best,
      ),
    );
    if (new Set(primaries).size !== question.options.length) {
      console.log(`  ${question.id}: ${primaries.join(", ")}`);
    }
  }

  console.log("\n=== Saint profile clusters (identical normalised trait profiles) ===");
  const clusterMap = new Map();
  for (const saint of candidates) {
    const profile = proportions(TRAITS.map((key) => saint[`trait_${key}`]));
    if (!profile) continue;
    const key = profile.map((value) => value.toFixed(9)).join(",");
    if (!clusterMap.has(key)) clusterMap.set(key, []);
    clusterMap.get(key).push(saint.slug);
  }
  const clusters = [...clusterMap.values()].sort((a, b) => b.length - a.length);
  const sizes = clusters.map((cluster) => cluster.length);
  console.log(`  distinct profiles: ${clusters.length} from ${candidates.length} saints`);
  console.log(
    `  clusters with >1 saint: ${sizes.filter((size) => size > 1).length} ` +
      `(covering ${sizes.filter((size) => size > 1).reduce((a, b) => a + b, 0)} saints)`,
  );
  console.log(`  largest clusters: ${sizes.slice(0, 12).join(", ")}`);

  console.log("\n=== Legacy matcher: is the winner decided by the hash? ===");
  const SAMPLES = 20000;
  let exactTies = 0;
  let nearTies = 0;
  let tiedSaintsTotal = 0;
  let largestTie = 0;
  const tieSizes = [];
  const winners = new Map();

  for (let index = 0; index < SAMPLES; index++) {
    const chosen = randomProfile(questions, random);
    const scores = normalizeScores(answerScores(questions, chosen), questions);
    const ranked = legacyRank(scores, candidates);
    const best = ranked[0];
    const exact = ranked.filter((match) => match.bucket === best.bucket).length;
    const near = ranked.filter((match) => best.similarity - match.similarity < 1e-6).length;
    if (exact > 1) {
      exactTies++;
      tiedSaintsTotal += exact;
      largestTie = Math.max(largestTie, exact);
      tieSizes.push(exact);
    }
    if (near > 1) nearTies++;
    winners.set(best.saint.slug, (winners.get(best.saint.slug) ?? 0) + 1);
  }

  const sortedWinners = [...winners.entries()].sort((a, b) => b[1] - a[1]);
  console.log(`  samples: ${SAMPLES}`);
  console.log(
    `  top match decided by an exact tie: ${exactTies} (${((exactTies / SAMPLES) * 100).toFixed(1)}%)`,
  );
  console.log(
    `  mean saints tied at the top when it happens: ${(tiedSaintsTotal / Math.max(1, exactTies)).toFixed(2)}`,
  );
  console.log(`  largest tie group: ${largestTie}`);
  console.log(
    `  near-ties (within 1e-6 similarity): ${nearTies} (${((nearTies / SAMPLES) * 100).toFixed(1)}%)`,
  );
  console.log(`  distinct saints that ever win: ${sortedWinners.length} of ${candidates.length}`);
  console.log(
    `  top 10 winners take ${(
      (sortedWinners.slice(0, 10).reduce((sum, [, count]) => sum + count, 0) / SAMPLES) *
      100
    ).toFixed(1)}% of results`,
  );
  console.log(`  most frequent winners: ${sortedWinners.slice(0, 8).map(([slug, count]) => `${slug}(${count})`).join(", ")}`);

  console.log("\n=== Legacy matcher: trait-consistent answerers ===");
  for (const trait of TRAITS) {
    let correct = 0;
    const traitWinners = new Map();
    const TRIALS = 2000;
    for (let index = 0; index < TRIALS; index++) {
      const chosen = traitConsistentProfile(questions, trait, random);
      const scores = normalizeScores(answerScores(questions, chosen), questions);
      const ranked = legacyRank(scores, candidates);
      const best = ranked[0];
      const saintDominant = TRAITS.reduce((b, key) =>
        best.saint[`trait_${key}`] > best.saint[`trait_${b}`] ? key : b,
      );
      if (saintDominant === trait) correct++;
      traitWinners.set(best.saint.slug, (traitWinners.get(best.saint.slug) ?? 0) + 1);
    }
    const top = [...traitWinners.entries()].sort((a, b) => b[1] - a[1]);
    console.log(
      `  ${trait.padEnd(14)} dominant-trait match: ${((correct / TRIALS) * 100).toFixed(1)}%   ` +
        `distinct winners: ${top.length}   top: ${top.slice(0, 3).map(([slug, count]) => `${slug}(${count})`).join(", ")}`,
    );
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
