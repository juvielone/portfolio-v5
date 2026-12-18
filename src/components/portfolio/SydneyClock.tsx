"use client";

import { useSyncExternalStore } from "react";

const REDUCE = "(prefers-reduced-motion: reduce)";
const reduced = () => window.matchMedia(REDUCE).matches;

const format = () =>
  new Date().toLocaleTimeString("en-AU", {
    timeZone: "Australia/Sydney",
    hour: "2-digit",
    minute: "2-digit",
    second: reduced() ? undefined : "2-digit",
    hour12: true,
  });

// Reduced motion: drop the ticking seconds and only update once the minute changes.
const subscribe = (tick: () => void) => {
  const id = setInterval(tick, 1000);
  const query = window.matchMedia(REDUCE);
  query.addEventListener("change", tick);
  return () => {
    clearInterval(id);
    query.removeEventListener("change", tick);
  };
};

export default function SydneyClock() {
  // Server snapshot is null so the static HTML never shows a stale build-time clock.
  const time = useSyncExternalStore(subscribe, format, () => null);

  return (
    <p className="mt-1 font-mono text-xs tabular-nums text-muted-foreground">
      {time ?? "--:--"} local time
    </p>
  );
}
