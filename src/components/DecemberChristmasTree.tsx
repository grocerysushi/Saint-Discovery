"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";

const ChristmasTreeScene = dynamic(
  () => import("./ChristmasTreeScene").then((module) => module.ChristmasTreeScene),
  { ssr: false },
);

/**
 * Displays a realistic Three.js candlelit Christmas tree in the dark left
 * margin of the homepage hero throughout December (Dec 1 – Dec 31) and
 * automatically removes it on January 1 in each visitor's local timezone.
 *
 * Outside December, the Three.js scene chunk is never loaded or mounted.
 */
function isLocalDecember(): boolean {
  return new Date().getMonth() === 11;
}

function subscribeToDecember(callback: () => void): () => void {
  let timer = 0;

  const scheduleNextMidnightCheck = () => {
    const now = new Date();
    const nextMidnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
      0,
      0,
      2,
    );
    const msUntilMidnight = Math.max(1000, nextMidnight.getTime() - now.getTime());
    timer = window.setTimeout(() => {
      callback();
      scheduleNextMidnightCheck();
    }, msUntilMidnight);
  };

  scheduleNextMidnightCheck();
  document.addEventListener("visibilitychange", callback);

  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", callback);
  };
}

export function DecemberChristmasTree({
  initialIsDecember,
}: {
  initialIsDecember: boolean;
}) {
  const isDecember = useSyncExternalStore(
    subscribeToDecember,
    isLocalDecember,
    () => initialIsDecember,
  );
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isDecember) return;
    let timer = 0;
    let idle = 0;
    const show = () => setReady(true);

    if (typeof window.requestIdleCallback === "function") {
      idle = window.requestIdleCallback(show, { timeout: 600 });
    } else {
      timer = window.setTimeout(show, 250);
    }

    return () => {
      if (idle && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idle);
      }
      if (timer) window.clearTimeout(timer);
    };
  }, [isDecember]);

  if (!isDecember) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 -left-14 flex w-[250px] items-end justify-center overflow-visible opacity-65 sm:-left-12 sm:w-[290px] sm:opacity-75 lg:-left-14 lg:w-[320px] lg:opacity-90 min-[1640px]:left-0 min-[1640px]:w-[calc((100vw-80rem)/2+2rem)] min-[1640px]:opacity-100"
    >
      <div className="h-[82%] w-full max-w-[440px] pb-4 sm:h-[86%] lg:h-[90%] lg:pb-6">
        {ready ? <ChristmasTreeScene /> : null}
      </div>
    </div>
  );
}
