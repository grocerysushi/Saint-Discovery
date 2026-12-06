#!/usr/bin/env node
/**
 * Builds src/lib/data/match-clusters.json: the candidate pool grouped into
 * profile clusters, with one documented-evidence representative per cluster.
 *
 * Run: node scripts/build-match-data.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(root, "src", "lib", "data");
const read = (name) => JSON.parse(readFileSync(path.join(dataDir, name), "utf8"));

const FIELDS = [
  "trait_contemplative",
  "trait_charitable",
  "trait_intellectual",
  "trait_courageous",
  "trait_joyful",
  "trait_mystical",
];

// ------------------------------------------------------------- review index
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

// ------------------------------------------------------------------ artwork
const historical = {
  ...read("saint-images.json"),
  ...read("saint-image-overrides.json"),
  ...read("saint-artwork-additions.json"),
};
const generated = read("saint-generated-images.json");
const devotions = read("saint-devotions.json");

function artworkTier(slug) {
  if (historical[slug]) return 2; // documented historical or public-domain work
  if (generated[slug]) return 1; // AI-generated illustration
  return 0; // symbolic fallback
}

// ----------------------------------------------------------------- evidence
/**
 * Documented-evidence score used to choose a cluster representative. Every
 * term comes from reviewed editorial data, so the choice is explainable: among
 * saints with an identical profile we surface the one whose life is best
 * documented rather than picking arbitrarily.
 */
function evidenceScore(slug) {
  const review = reviews[slug];
  const biography = Array.isArray(review?.biography) ? review.biography.join(" ") : "";
  const words = biography.split(/\s+/).filter(Boolean).length;
  const sources = Array.isArray(review?.sources) ? review.sources.length : 0;
  const tier = artworkTier(slug);
  let score = 0;
  score += Math.min(sources, 8) * 3;
  score += Math.min(words, 1400) / 100;
  score += tier === 2 ? 6 : tier === 1 ? 3 : 0;
  score += review?.feast_day ? 2 : 0;
  score += devotions[slug]?.templateVersion === 2 ? 4 : 0;
  return Math.round(score * 100) / 100;
}

function proportions(values) {
  const total = values.reduce((sum, value) => sum + value, 0);
  if (!(total > 0)) return values.map(() => 0);
  return values.map((value) => value / total);
}

// ------------------------------------------------------------------- build
const candidates = read("quiz-saints.json")
  .filter((saint) => canonicalSlug(saint.slug) === saint.slug)
  .filter((saint) => isPublished(saint.slug))
  .filter((saint) => reviews[saint.slug]?.kind === "saint")
  .filter((saint) => saint.gender === "Male" || saint.gender === "Female");

const groups = new Map();
for (const saint of candidates) {
  const profile = proportions(FIELDS.map((field) => saint[field]));
  if (profile.every((value) => value === 0)) continue;
  const key = saint.gender + "|" + profile.map((value) => value.toFixed(9)).join(",");
  if (!groups.has(key)) groups.set(key, { gender: saint.gender, profile, members: [] });
  groups.get(key).members.push(saint.slug);
}

const byGender = { Male: [], Female: [] };
for (const group of groups.values()) {
  const ranked = group.members
    .map((slug) => ({ slug, evidence: evidenceScore(slug) }))
    .sort(
      (a, b) =>
        b.evidence - a.evidence || (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0),
    );
  byGender[group.gender].push({
    rep: ranked[0].slug,
    profile: group.profile.map((value) => Math.round(value * 1e9) / 1e9),
    size: group.members.length,
    evidence: ranked[0].evidence,
  });
}

for (const gender of ["Male", "Female"]) {
  byGender[gender].sort((a, b) => (a.rep < b.rep ? -1 : a.rep > b.rep ? 1 : 0));
}

const output = {
  version: "profile-v3",
  generatedFrom: "src/lib/data/quiz-saints.json",
  fields: FIELDS,
  clusters: byGender,
};

writeFileSync(
  path.join(dataDir, "match-clusters.json"),
  JSON.stringify(output, null, 1) + "\n",
);

const clusterCount = byGender.Male.length + byGender.Female.length;
const multi = [...groups.values()].filter((group) => group.members.length > 1);
console.log("candidates: " + candidates.length);
console.log("clusters: " + clusterCount + " (Male " + byGender.Male.length + ", Female " + byGender.Female.length + ")");
console.log("saints in multi-member clusters: " + multi.reduce((sum, group) => sum + group.members.length, 0));
for (const gender of ["Male", "Female"]) {
  const largest = [...byGender[gender]].sort((a, b) => b.size - a.size).slice(0, 4);
  console.log("  " + gender + " largest: " + largest.map((c) => c.rep + "(x" + c.size + ")").join(", "));
}
