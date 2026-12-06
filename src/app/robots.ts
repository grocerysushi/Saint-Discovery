import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // The personal result page renders nothing without the visitor's own
        // answers. The "$" anchor keeps the share previews at /quiz/results/…
        // crawlable, so the noindex on them can be seen.
        disallow: ["/api/", "/quiz/result$"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
