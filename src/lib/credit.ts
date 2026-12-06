/**
 * Attribution strings in the source data repeat themselves
 * ("Unknown author Unknown author") and carry stray punctuation. Tidy them for
 * a caption without dropping any part of the attribution.
 */
export function tidyCredit(credit?: string | null): string | null {
  if (!credit) return null;
  let value = credit.replace(/\s+/g, " ").trim();
  value = value.replace(/\b([A-Za-z][\w'’-]*(?:\s+[A-Za-z][\w'’-]*)+)\s+\1\b/gi, "$1");
  value = value.replace(/\s+([.,;:])/g, "$1").replace(/\.{2,}/g, ".");
  return value.trim();
}