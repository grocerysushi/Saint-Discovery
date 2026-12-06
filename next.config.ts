import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The live site uses /saint-of-day; keep the longer spelling pointing at it
  // so an old or mistyped link keeps its search equity.
  async redirects() {
    return [
      { source: "/saint-of-the-day", destination: "/saint-of-day", permanent: true },
      { source: "/saint-of-the-day/:day", destination: "/saint-of-day/:day", permanent: true },
    ];
  },
  // Cache Components is left off: the home page reads the current date to show
  // the saint commemorated today, and per-route dynamic rendering is the
  // simpler, more predictable fit for that.
  turbopack: {
    // Pin the workspace root so a lockfile higher up the tree is not picked up.
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
