/**
 * Saint Discovery matching, version 3 ("profile-v3").
 *
 * Replaces the legacy "balanced-profile-v2" matcher (kept in scoring-legacy.ts
 * for the evaluation harness). Three changes, each addressing a measured
 * failure of the old algorithm:
 *
 * 1. Ties are structural, not accidental. 51% of quiz candidates share an
 *    identical normalised trait profile with at least one other saint, so the
 *    old FNV-hash tie-break decided real results. Saints are now grouped into
 *    profile clusters and one representative per cluster is chosen by
 *    documented evidence (see scripts/build-match-data.mjs). Ranking happens
 *    over clusters, so a tie between profile clones cannot occur.
 *
 * 2. Trait availability is uneven. "mystical" is the primary trait in 8 of 80
 *    options while "charitable" and "intellectual" appear in 18 each. Dividing
 *    by the maximum achievable score does not fix this, because a trait offered
 *    in fewer questions also accumulates less signal. Scores are standardised
 *    against the distribution each trait would have under uniform random
 *    answering, which makes traits comparable regardless of how often the quiz
 *    offers them.
 *
 * 3. "Close" needs a defensible distance. The old similarity blended a cosine
 *    term with a peak-normalised distance using fixed 0.7/0.3 weights, mixing
 *    two different normalisations. Cosine distance on compositions is the
 *    dominant term of that formula with the arbitrary blend removed. It was
 *    chosen over Jensen-Shannon distance on evidence: JSD is a true metric, but
 *    on simulated trait-consistent answerers it matched mystical-leaning
 *    profiles to a mystical-dominant saint only 85.5% of the time against
 *    94.7% for cosine. See scripts/scoring-eval.mjs.
 *
 * This module is dependency-free so the evaluation harness can import it
 * directly under Node's type stripping.
 */

export const MATCHING_VERSION = "profile-v3";

export const TRAIT_KEYS = [
  "contemplative",
  "charitable",
  "intellectual",
  "courageous",
  "joyful",
  "mystical",
] as const;

export const TRAIT_FIELDS = [
  "trait_contemplative",
  "trait_charitable",
  "trait_intellectual",
  "trait_courageous",
  "trait_joyful",
  "trait_mystical",
] as const;

export type TraitKey = (typeof TRAIT_KEYS)[number];
export type TraitField = (typeof TRAIT_FIELDS)[number];
export type TraitScores = Record<TraitKey, number>;
export type TraitVector = number[];

export interface WeightedOption {
  id: string;
  question_id: string;
  label?: string;
  /** Present on Scripture excerpt options, which cite their translation. */
  source?: { label: string; url: string } | null;
  trait_contemplative: number;
  trait_charitable: number;
  trait_intellectual: number;
  trait_courageous: number;
  trait_joyful: number;
  trait_mystical: number;
}

export interface WeightedQuestion {
  id: string;
  options: WeightedOption[];
}

// --------------------------------------------------------------- user profile

export function optionWeights(option: WeightedOption): TraitVector {
  return TRAIT_FIELDS.map((field) => option[field]);
}

export function rawTraitScores(chosen: WeightedOption[]): TraitScores {
  const scores = Object.fromEntries(TRAIT_KEYS.map((key) => [key, 0])) as TraitScores;
  for (const option of chosen) {
    TRAIT_FIELDS.forEach((field, index) => {
      scores[TRAIT_KEYS[index]] += option[field];
    });
  }
  return scores;
}

export function proportions(values: TraitVector): TraitVector {
  const total = values.reduce((sum, value) => sum + value, 0);
  if (!(total > 0)) return values.map(() => 0);
  return values.map((value) => value / total);
}

/**
 * Mean and standard deviation of each trait's raw total under uniform random
 * answering. Computed from the option weights alone, so it stays correct when
 * the weights are retuned.
 */
export interface TraitMoments {
  mean: TraitVector;
  sd: TraitVector;
}

export function traitMoments(questions: WeightedQuestion[]): TraitMoments {
  const mean = TRAIT_KEYS.map(() => 0);
  const variance = TRAIT_KEYS.map(() => 0);
  for (const question of questions) {
    if (question.options.length === 0) continue;
    for (let index = 0; index < TRAIT_FIELDS.length; index++) {
      const values = question.options.map((option) => option[TRAIT_FIELDS[index]]);
      const average = values.reduce((sum, value) => sum + value, 0) / values.length;
      const spread =
        values.reduce((sum, value) => sum + (value - average) ** 2, 0) / values.length;
      mean[index] += average;
      variance[index] += spread;
    }
  }
  return { mean, sd: variance.map((value) => Math.sqrt(value)) };
}

/** Standardise raw totals so traits offered in different numbers of questions compare fairly. */
export function standardize(raw: TraitScores, moments: TraitMoments): TraitVector {
  return TRAIT_KEYS.map((key, index) => {
    const sd = moments.sd[index];
    return sd > 0 ? (raw[key] - moments.mean[index]) / sd : 0;
  });
}

/** Softmax keeps the profile a composition (non-negative, sums to 1) without clamping. */
export function softmax(values: TraitVector): TraitVector {
  const peak = Math.max(...values);
  const exponentials = values.map((value) => Math.exp(value - peak));
  const total = exponentials.reduce((sum, value) => sum + value, 0);
  return exponentials.map((value) => value / total);
}

/** The legacy calibration: divide by the maximum achievable points per trait. */
export function legacyCalibration(raw: TraitScores, questions: WeightedQuestion[]): TraitVector {
  const scaled = TRAIT_FIELDS.map((field, index) => {
    const maximum = questions.reduce(
      (sum, question) =>
        sum + Math.max(0, ...question.options.map((option) => option[field])),
      0,
    );
    return maximum > 0 ? (raw[TRAIT_KEYS[index]] / maximum) * 100 : 0;
  });
  return proportions(scaled);
}

export type ProfileMethod = "standardized" | "legacy-calibrated";

export function userProfile(
  raw: TraitScores,
  questions: WeightedQuestion[],
  moments: TraitMoments,
  method: ProfileMethod = "standardized",
): TraitVector {
  if (method === "legacy-calibrated") return legacyCalibration(raw, questions);
  return softmax(standardize(raw, moments));
}

// ------------------------------------------------------------------- distance

/**
 * Jensen-Shannon distance between two trait compositions, normalised to [0, 1].
 * 0 means the profiles are identical; 1 means they share no mass.
 */
export function profileDistance(p: TraitVector, q: TraitVector): number {
  const left = proportions(p);
  const right = proportions(q);
  const leftTotal = left.reduce((sum, value) => sum + value, 0);
  const rightTotal = right.reduce((sum, value) => sum + value, 0);
  if (!(leftTotal > 0) || !(rightTotal > 0)) return 1;

  let divergence = 0;
  for (let index = 0; index < left.length; index++) {
    const a = left[index];
    const b = right[index];
    const midpoint = (a + b) / 2;
    if (a > 0) divergence += 0.5 * a * Math.log(a / midpoint);
    if (b > 0) divergence += 0.5 * b * Math.log(b / midpoint);
  }
  return Math.min(1, Math.sqrt(Math.max(0, divergence) / Math.LN2));
}

/**
 * Cosine distance between two compositions. Simple and scale-invariant, and
 * the dominant term of the legacy formula, but not a metric: it does not
 * satisfy the triangle inequality, so "close" is looser than with
 * Jensen-Shannon distance.
 */
export function cosineDistance(p: TraitVector, q: TraitVector): number {
  const left = proportions(p);
  const right = proportions(q);
  const dot = left.reduce((sum, value, index) => sum + value * right[index], 0);
  const leftMagnitude = Math.sqrt(left.reduce((sum, value) => sum + value * value, 0));
  const rightMagnitude = Math.sqrt(right.reduce((sum, value) => sum + value * value, 0));
  if (!(leftMagnitude > 0) || !(rightMagnitude > 0)) return 1;
  return Math.min(1, Math.max(0, 1 - dot / (leftMagnitude * rightMagnitude)));
}

/**
 * The legacy similarity, retained only so the evaluation harness can compare
 * like with like. Production matching uses profileDistance.
 */
export function legacySimilarity(p: TraitVector, q: TraitVector): number {
  const profile = proportions(p);
  const candidate = proportions(q);
  const magnitude = (values: TraitVector) =>
    Math.sqrt(values.reduce((sum, value) => sum + value * value, 0));
  const userMagnitude = magnitude(profile);
  if (!(userMagnitude > 0)) return 0;
  const userPeak = Math.max(...profile);
  const candidatePeak = Math.max(...candidate);
  const maximumDistance = Math.sqrt(profile.length);
  const cosine =
    profile.reduce((sum, value, index) => sum + value * candidate[index], 0) /
    (userMagnitude * magnitude(candidate));
  const distance = Math.sqrt(
    profile.reduce(
      (sum, value, index) => sum + (value / userPeak - candidate[index] / candidatePeak) ** 2,
      0,
    ),
  );
  return Math.min(
    1,
    Math.max(
      0,
      (0.7 * cosine + 0.3 * (maximumDistance - distance)) / (0.7 + 0.3 * maximumDistance),
    ),
  );
}

export type DistanceMethod = "jensen-shannon" | "legacy-similarity" | "cosine";

export function compareProfiles(
  p: TraitVector,
  q: TraitVector,
  method: DistanceMethod = "cosine",
): number {
  if (method === "legacy-similarity") return 1 - legacySimilarity(p, q);
  if (method === "cosine") return cosineDistance(p, q);
  return profileDistance(p, q);
}

// ------------------------------------------------------------------- clusters

export interface MatchCluster {
  /** Slug of the representative saint for this profile. */
  rep: string;
  /** Normalised trait profile shared by every member of the cluster. */
  profile: TraitVector;
  /** Number of saints sharing this profile. */
  size: number;
  /** Documented-evidence score of the representative. */
  evidence: number;
}

export interface RankedCluster {
  cluster: MatchCluster;
  distance: number;
}

export function rankClusters(
  userProfileVector: TraitVector,
  clusters: MatchCluster[],
  method: DistanceMethod = "cosine",
): RankedCluster[] {
  return clusters
    .map((cluster) => ({
      cluster,
      distance: compareProfiles(userProfileVector, cluster.profile, method),
    }))
    .sort(
      (a, b) =>
        a.distance - b.distance ||
        (a.cluster.rep < b.cluster.rep ? -1 : a.cluster.rep > b.cluster.rep ? 1 : 0),
    );
}

/**
 * How much further away an alternative may be before it stops being "close".
 * Expressed in Jensen-Shannon distance units, where 0 is an exact match.
 */
export const CLOSE_MARGIN = 0.06;

export interface Alternative extends RankedCluster {
  close: boolean;
}

export interface MatchSelection {
  match: RankedCluster;
  alternatives: Alternative[];
}

export function selectMatches(
  ranked: RankedCluster[],
  limit = 3,
  margin = CLOSE_MARGIN,
): MatchSelection {
  if (ranked.length === 0) throw new Error("No candidate clusters are available for this quiz.");
  const [match, ...rest] = ranked;
  return {
    match,
    alternatives: rest.slice(0, limit).map((entry) => ({
      ...entry,
      close: entry.distance - match.distance <= margin,
    })),
  };
}

// ------------------------------------------------------------------ questions

export interface QuizQuestion {
  id: string;
  sort_order: number;
  text: string;
  options: WeightedOption[];
}

/** Fisher-Yates, once per attempt. Option identities and weights stay together. */
export function shuffleOptions<T extends { options: WeightedOption[] }>(
  questions: T[],
  random: () => number = Math.random,
): T[] {
  return questions.map((question) => {
    const options = [...question.options];
    for (let index = options.length - 1; index > 0; index--) {
      const swap = Math.floor(random() * (index + 1));
      [options[index], options[swap]] = [options[swap], options[index]];
    }
    return { ...question, options };
  });
}
