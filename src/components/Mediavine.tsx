"use client";

import { useEffect } from "react";
import { analyticsAllowed } from "@/lib/visitor-privacy";

const wrapper = "https://scripts.mediavine.com/tags/49e1ef9b-5b56-4aa1-9591-0eee01399fd3.js";

export function Mediavine() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!["saintdiscoveryquiz.com", "www.saintdiscoveryquiz.com"].includes(location.hostname)) return;
    // Respect the site's opt-out before contacting Mediavine. Its own consent
    // manager handles advertising preferences once the wrapper loads.
    if (!analyticsAllowed() || document.querySelector(`script[src="${wrapper}"]`)) return;

    // The wrapper needs the rendered page and a single tag in the document head.
    // The root layout persists across client-side route changes.
    const script = document.createElement("script");
    script.type = "text/javascript";
    script.async = true;
    script.dataset.noptimize = "1";
    script.dataset.cfasync = "false";
    script.src = wrapper;
    document.head.appendChild(script);
  }, []);

  return null;
}
