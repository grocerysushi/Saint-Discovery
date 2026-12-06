#!/usr/bin/env node
/**
 * Builds src/lib/data/quiz-client.json: everything the quiz and the personal
 * result page need in the browser, with artwork already resolved to local
 * responsive variants so the responsive-image manifest never ships to the
 * client.
 *
 * Run: node scripts/build-quiz-data.mjs
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(root, "src", "lib", "data");
const publicDir = path.join(root, "public");
const read = (name) => JSON.parse(readFileSync(path.join(dataDir, name), "utf8"));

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
const stableAssets = read("saint-artwork-assets.json");
const localAssets = read("saint-artwork-local.json");
const manifest = read("responsive-images.json");
const devotions = read("saint-devotions.json");

function stripTracking(value) {
  try {
    const url = new URL(value);
    for (const name of [...url.searchParams.keys()]) {
      if (name.startsWith("utm_")) url.searchParams.delete(name);
    }
    return url.href;
  } catch {
    return value;
  }
}

function resolveArtwork(slug, name) {
  const image = historical[slug] ?? generated[slug];
  if (!image) {
    return {
      src: "/images/saint-symbolic.svg",
      srcSet: null,
      width: null,
      height: null,
      alt: "Symbolic cross and light for " + name + "; this is not a portrait",
      credit: "Saint Discovery",
      license: "Original symbolic artwork",
      source: "/editorial-policy",
      generated: false,
      symbolic: true,
    };
  }
  const cleaned = image.src.replace(/\?utm_source=.*$/, "");
  const optimized = stableAssets[cleaned] ?? cleaned;
  const resolved = localAssets[optimized] ?? optimized;
  const prepared = manifest[stripTracking(resolved)] ?? manifest[resolved];
  const variants = prepared?.variants ?? [];
  const chosen =
    variants.find(([width]) => width === 768) ??
    variants[variants.length - 1] ??
    null;
  return {
    src: chosen ? chosen[1] : resolved,
    srcSet: variants.length ? variants.map(([width, src]) => src + " " + width + "w").join(", ") : null,
    width: prepared?.width ?? null,
    height: prepared?.height ?? null,
    alt: image.generated
      ? "AI-generated illustration of " + name + "; imagined likeness, not a historical portrait"
      : image.alt,
    credit: image.credit,
    license: image.license,
    source: image.source,
    generated: Boolean(image.generated),
    symbolic: false,
  };
}

// -------------------------------------------------------------------- quiz
const quiz = read("quiz.json");
const questions = quiz.questions.map((question) => ({
  id: question.id,
  text: question.text,
  options: quiz.options
    .filter((option) => option.question_id === question.id)
    .map((option) => ({
      id: option.id,
      label: option.label,
      source: option.source ?? null,
      trait_contemplative: option.trait_contemplative,
      trait_charitable: option.trait_charitable,
      trait_intellectual: option.trait_intellectual,
      trait_courageous: option.trait_courageous,
      trait_joyful: option.trait_joyful,
      trait_mystical: option.trait_mystical,
    })),
}));

// ------------------------------------------------------------------ saints
const candidates = read("quiz-saints.json")
  .filter((saint) => canonicalSlug(saint.slug) === saint.slug)
  .filter((saint) => isPublished(saint.slug))
  .filter((saint) => reviews[saint.slug]?.kind === "saint")
  .filter((saint) => saint.gender === "Male" || saint.gender === "Female");

const saints = {};
let missingFiles = 0;
for (const saint of candidates) {
  const review = reviews[saint.slug];
  const devotion = devotions[saint.slug];
  const artwork = resolveArtwork(saint.slug, saint.name);
  if (artwork.src.startsWith("/") && !existsSync(path.join(publicDir, artwork.src))) missingFiles++;
  saints[saint.slug] = {
    slug: saint.slug,
    name: review?.name ?? saint.name,
    gender: saint.gender,
    description: review?.biography?.[0] ?? saint.description ?? "",
    heroSummary: devotion?.heroSummary ?? null,
    feastDay: review?.feast_day ?? saint.feast_day ?? null,
    feastNote: review?.feast_note ?? null,
    dates: review?.dates ?? null,
    origin: review?.origin ?? null,
    patronOf: review?.patron_of ?? null,
    prayer: review?.prayer ?? null,
    image: artwork,
  };
}

const clusters = read("match-clusters.json");

const output = {
  version: clusters.version,
  questions,
  clusters: clusters.clusters,
  saints,
};

writeFileSync(path.join(dataDir, "quiz-client.json"), JSON.stringify(output) + "\n");

const bytes = readFileSync(path.join(dataDir, 'quiz-client.json')).length;
console.log("questions: " + questions.length);
console.log("saints: " + Object.keys(saints).length);
console.log("clusters: " + (clusters.clusters.Male.length + clusters.clusters.Female.length));
console.log("artifact: " + (bytes / 1024).toFixed(0) + " KB");
console.log("artwork files missing from public/: " + missingFiles);
