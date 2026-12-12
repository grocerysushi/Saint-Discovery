"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/lib/traceleaf-client";
import { analyticsAllowed, clearTraceleaf } from "@/lib/visitor-privacy";

export function Traceleaf() {
  const pathname = usePathname();
  const previous = useRef<string | null>(null);

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    track("pageview");
  }, [pathname]);

  useEffect(() => {
    if (!analyticsAllowed()) {
      clearTraceleaf();
      return;
    }
    if (!window.traceleafEnabled) return;
    const initialPath = location.pathname;
    function measure() {
      const [entry] = performance.getEntriesByType("navigation");
      if (entry?.duration && location.pathname === initialPath) {
        track("page_performance", Math.min(60000, Math.max(1, Math.round(entry.duration))));
      }
    }
    function click(event: MouseEvent) {
      const link = event.target instanceof Element && event.target.closest("a");
      if (!link || !(link instanceof HTMLAnchorElement)) return;
      if (link.hostname === "ko-fi.com") track("support_click");
      if (link.hostname === "apps.apple.com") track("app_store_click");
      if (link.origin === location.origin && link.pathname === "/quiz" &&
        location.pathname.startsWith("/saints/")) track("article_to_quiz");
    }
    let timer: number;
    function loaded() { timer = window.setTimeout(measure, 0); }
    if (document.readyState === "complete") loaded();
    else window.addEventListener("load", loaded, { once: true });
    document.addEventListener("click", click, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", loaded);
      document.removeEventListener("click", click, true);
    };
  }, []);

  return null;
}
