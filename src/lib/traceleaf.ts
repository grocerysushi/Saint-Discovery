export const productionOrigins = ["https://www.saintdiscoveryquiz.com", "https://saintdiscoveryquiz.com"];
export const traceleafEvents = [
  "pageview", "page_performance", "quiz_start", "quiz_step", "quiz_complete", "quiz_load_error",
  "directory_search", "article_to_quiz", "app_store_click", "support_click", "birthday_lookup",
  "result_card_download", "result_link_copy", "result_share",
] as const;
export type TraceleafEvent = typeof traceleafEvents[number];

export const validId = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;

// Never record query strings, arbitrary paths or which result was shared.
export function reportingPath(path: string) {
  if (path.startsWith("/quiz/results/")) return "/quiz/results";
  if (/^\/(?:about|app-privacy|birthday-saint|confirmation-saint-guide|editorial-policy(?:\/feast-calendars)?|privacy|quiz(?:\/results?)?|resources(?:\/(?:reading|teachers))?)?$/.test(path)) return path;
  if (/^\/(?:saints|holy-days|patron-saint-of|saint-of-day)(?:\/[a-z0-9-]{1,120})?$/.test(path)) return path;
  return null;
}
