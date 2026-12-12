"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function LocalDaySync({ dateKey }: { dateKey: string }) {
  const router = useRouter();

  useEffect(() => {
    let timer: number;
    function sync() {
      window.clearTimeout(timer);
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth();
      const day = now.getDate();
      const localDay = new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);

      if (localDay !== dateKey && !document.hidden && navigator.onLine) {
        const url = new URL(window.location.href);
        if (url.searchParams.get("localDay") !== localDay) {
          url.searchParams.set("localDay", localDay);
          router.replace(url.pathname + url.search + url.hash, { scroll: false });
        }
      }

      // Use the next wall-clock midnight even on 23- and 25-hour days.
      const midnight = new Date(year, month, day + 1);
      timer = window.setTimeout(sync, midnight.getTime() - now.getTime() + 100);
    }

    sync();
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pageshow", sync);
    window.addEventListener("focus", sync);
    window.addEventListener("online", sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pageshow", sync);
      window.removeEventListener("focus", sync);
      window.removeEventListener("online", sync);
    };
  }, [dateKey, router]);

  return null;
}
