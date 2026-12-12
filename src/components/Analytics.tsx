import Script from "next/script";
import { Traceleaf } from "./Traceleaf";

// Google tag for the GA4 property the live site already uses. It runs before
// hydration so an early page view is not missed, and only when the visitor has
// not refused analytics and the page is served from a production hostname.
const traceleafEnabled = Boolean(process.env.TRACELEAF_SITES_TOKEN);
const BOOTSTRAP = `(function () {
  var key = 'sd:privacy:v1';
  var disabledKey = 'ga-disable-G-C75CMC27YN';
  function allowed() {
    try {
      var browser = window.navigator || {};
      if (browser.globalPrivacyControl === true || browser.doNotTrack === '1') return false;
      var raw = window.localStorage.getItem(key);
      if (raw === null || raw === undefined) return true;
      var value = JSON.parse(raw);
      if (value === null) return true;
      return value.version === 1 && value.analytics === true && value.classroom === false;
    } catch (_) { return false; }
  }
  window[disabledKey] = true;
  window.addEventListener('storage', function (event) {
    if (event.key === key || event.key === null) { window[disabledKey] = true; location.reload(); }
  });
  if (!allowed() || ['www.saintdiscoveryquiz.com', 'saintdiscoveryquiz.com'].indexOf(location.hostname) === -1) return;
  window[disabledKey] = false;
  window.traceleafEnabled = ${traceleafEnabled};
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  function safeUrl(value) {
    try { var url = new URL(value); url.searchParams.delete('token'); return url.href; } catch (_) { return ''; }
  }
  window.gtag('consent', 'default', { analytics_storage: 'granted' });
  window.gtag('js', new Date());
  window.gtag('config', 'G-C75CMC27YN', {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: safeUrl(location.href),
    page_referrer: safeUrl(document.referrer)
  });
  var script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=G-C75CMC27YN';
  document.head.appendChild(script);
})();`;

export function Analytics() {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-before-interactive-script-outside-document -- App Router root layout */}
      <Script id="google-analytics" strategy="beforeInteractive">
        {BOOTSTRAP}
      </Script>
      {traceleafEnabled && <Traceleaf />}
    </>
  );
}
