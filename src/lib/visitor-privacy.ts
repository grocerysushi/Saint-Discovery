// Analytics runs on the public production site unless a visitor has refused it.
// A stored refusal or classroom setting never expires back into tracking.
export const PRIVACY_KEY = "sd:privacy:v1";
export const PRIVACY_DAYS = 180;
export const TRACELEAF_KEY = "sd:traceleaf:v1";
export const ATTEMPT_KEY = "sd:traceleaf:attempt";

export function clearTraceleaf() {
  try { localStorage.removeItem(TRACELEAF_KEY); } catch { /* Storage unavailable. */ }
  try { sessionStorage.removeItem(ATTEMPT_KEY); } catch { /* Storage unavailable. */ }
}

declare global {
  interface Window {
    "ga-disable-G-C75CMC27YN"?: boolean;
  }
}

export function analyticsAllowed(): boolean {
  try {
    const browser = window.navigator as (Navigator & { globalPrivacyControl?: boolean }) | undefined;
    if (browser?.globalPrivacyControl === true || browser?.doNotTrack === "1") return false;
    const raw = window.localStorage.getItem(PRIVACY_KEY);
    if (raw === null || raw === undefined) return true;
    const choice = JSON.parse(raw);
    if (choice === null) return true;
    return choice?.version === 1 && choice.analytics === true && choice.classroom === false;
  } catch {
    return false;
  }
}

export function classroomMode(): boolean {
  // A shared-device safeguard must not silently expire back into tracking.
  try {
    return JSON.parse(window.localStorage.getItem(PRIVACY_KEY) || "null")?.classroom === true;
  } catch {
    return true;
  }
}

export function savePrivacyChoice(analytics: boolean) {
  if (!analytics) clearTraceleaf();
  window.localStorage.setItem(
    PRIVACY_KEY,
    JSON.stringify({
      version: 1,
      analytics,
      classroom: false,
      expires: Date.now() + PRIVACY_DAYS * 86400000,
    }),
  );
}

export function clearAnalyticsCookies() {
  for (const part of document.cookie.split(";")) {
    const name = part.trim().split("=")[0];
    if (!/^_ga(?:_|$)|^_gid$|^_gat/.test(name)) continue;
    for (const domain of ["", location.hostname, ".saintdiscoveryquiz.com"]) {
      document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax${domain ? `; domain=${domain}` : ""}`;
    }
  }
}
