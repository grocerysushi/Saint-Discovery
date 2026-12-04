import type { NextConfig } from "next";

// Duplicate saint slugs that were merged into a canonical record.
// Each removed slug 301s to the saint that was kept so old links and
// search-indexed URLs pass their authority to the survivor. Every destination
// must be a published saint (tests/saint-redirects.test.mjs).
const MERGED_SAINT_SLUGS: Record<string, string> = {
  adelaide: "adelaide-of-italy",
  "olga-of-kyiv": "olga-of-kiev",
  "lydwina-of-schiedam": "lidwina-of-schiedam",
  bernadette: "bernadette-soubirous",
  vladimir: "vladimir-of-kiev",
  "brigid-of-kildare": "brigid-of-ireland",
  colette: "colette-of-corbie",
  matilda: "matilda-of-ringelheim",
  "oscar-arnulfo-romero": "oscar-romero",
  "pio-of-pietrelcina": "padre-pio",
  "laura-of-saint-catherine-of-siena": "laura-montoya",
  "methodius-of-moravia": "cyril-and-methodius",
  "john-damascene": "john-of-damascus",
  columba: "columba-of-iona",
  david: "david-of-wales",
  "gianna-molla": "gianna-beretta-molla",
  "teresa-of-vila": "teresa-of-avila",
  "teresa-of-calcutta": "mother-teresa",
  "th-r-se-of-lisieux": "therese-of-lisieux",
  // Slugs regenerated with proper accent transliteration (é → e, ä → a).
  "b-n-zet": "benezet",
  "jos-s-nchez-del-r-o": "jose-sanchez-del-rio",
  "josemar-a-escriv": "josemaria-escriva",
  "mar-a-de-jes-s-sacramentado": "maria-de-jesus-sacramentado",
  "mar-a-guadalupe-garc-a-zavala": "maria-guadalupe-garcia-zavala",
  "z-lie-martin": "zelie-martin",
  // Review-classified duplicate slugs unified from static redirect pages into edge redirects.
  "adrian-of-nicomedia": "adrian",
  "aidan-of-lindisfarne": "aidan",
  "albertus-magnus": "albert-the-great",
  "alexis-of-rome": "alexis",
  "alphonsus-maria-de-liguori": "alphonsus-liguori",
  cuthbert: "cuthbert-of-lindisfarne",
  douard: "edward-the-confessor",
  "genevi-ve": "genevieve",
  "john-of-kanty": "john-cantius",
  "kate-of-siena": "catherine-of-siena",
  "lydwine-of-schiedam": "lidwina-of-schiedam",
  nicholas: "nicholas-of-myra",
  oswald: "oswald-of-northumbria",
  paul: "paul-the-apostle",
  "sharbel-makhlouf": "charbel-makhlouf",
  "teresa-benedicta": "edith-stein",
};

// A nonce-based script policy is not viable here: every page that renders
// JSON-LD would have to read headers(), which opts all 909 statically generated
// pages into dynamic rendering. Inline scripts are therefore allowed, and the
// policy still blocks third-party script origins, framing, base-uri hijacking
// and form exfiltration. The session cookie is HttpOnly to cover the rest.
const CSP = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
  "frame-src 'self' https://*.doubleclick.net https://*.googlesyndication.com https://*.adtrafficquality.google https://www.google.com https://fundingchoicesmessages.google.com",
  "form-action 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'"} https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.doubleclick.net https://*.adtrafficquality.google https://*.googleadservices.com https://adservice.google.com https://fundingchoicesmessages.google.com https://www.google.com https://www.googletagmanager.com https://www.google-analytics.com https://translate.google.com https://translate.googleapis.com https://*.gstatic.com`,
  "style-src 'self' 'unsafe-inline' https://*.googlesyndication.com",
  "img-src 'self' data: blob: https://upload.wikimedia.org https://thumb.wikimedia.org https://f6zwvi29.us-east.insforge.app https://cdn.insforge.dev https://www.google-analytics.com https://*.googleusercontent.com https://*.gstatic.com https://*.googlesyndication.com https://*.doubleclick.net https://*.adtrafficquality.google https://*.googleadservices.com https://www.google.com https://fundingchoicesmessages.google.com",
  "font-src 'self' data:",
  "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://f6zwvi29.us-east.insforge.app https://translate.googleapis.com https://*.googlesyndication.com https://*.doubleclick.net https://*.adtrafficquality.google https://*.googleadservices.com https://adservice.google.com https://csi.gstatic.com https://fundingchoicesmessages.google.com https://www.google.com",
  ...(process.env.NODE_ENV === "production" ? ["upgrade-insecure-requests"] : []),
].join("; ");

const nextConfig: NextConfig = {
  // Allow an isolated local build when a Windows sync service locks .next.
  distDir: process.env.SAINT_BUILD_DIR || ".next",
  images: {
    // Raster artwork uses pre-generated srcsets; icons and unknown sources
    // must never invoke the metered runtime optimizer as a fallback.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "upload.wikimedia.org", pathname: "/wikipedia/commons/**" },
      // Commons image metadata also returns thumbnails from this dedicated host.
      { protocol: "https", hostname: "thumb.wikimedia.org", port: "", pathname: "/wikipedia/commons/thumb/**" },
    ],
  },
  turbopack: {
    root: __dirname,
  },
  async headers() {
    return [
      { source: "/:path*", headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        { key: "Content-Security-Policy", value: CSP },
      ] },
      { source: "/images/responsive/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    ];
  },
  async redirects() {
    return [
      ...Object.entries(MERGED_SAINT_SLUGS).map(([from, to]) => ({
        source: `/saints/${from}`,
        destination: `/saints/${to}`,
        permanent: true,
      })),
      { source: "/saints", destination: "/resources", permanent: true },
      // Legacy URLs from the pre-Next.js static site, still indexed by Google.
      {
        source: "/all-saints.html",
        destination: "/resources",
        permanent: true,
      },
      {
        source: "/index.html",
        destination: "/",
        permanent: true,
      },
      // Apex → www, permanent. Vercel's domain-level redirect is a 307;
      // a 308 here tells Google the www host is canonical for good.
      {
        source: "/:path*",
        has: [{ type: "host", value: "saintdiscoveryquiz.com" }],
        destination: "https://www.saintdiscoveryquiz.com/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
