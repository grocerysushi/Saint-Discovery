"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const CandleLight = dynamic(
  () => import("./CandleLight").then((module) => module.CandleLight),
  { ssr: false },
);

/**
 * The WebGL layer is the only part of the hero that is not needed to read it,
 * so it waits until the browser is idle. The photograph and the headline paint
 * first, and three.js never competes with them for the first paint.
 */
export function CandleLightLazy() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let timer = 0;
    let idle = 0;
    const show = () => setReady(true);

    if (typeof window.requestIdleCallback === "function") {
      idle = window.requestIdleCallback(show, { timeout: 2500 });
    } else {
      timer = window.setTimeout(show, 1200);
    }

    return () => {
      if (idle && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idle);
      }
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  return ready ? <CandleLight /> : null;
}
