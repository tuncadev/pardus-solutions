"use client";

import { useSyncExternalStore } from "react";

function subscribeToClock(onStoreChange: () => void) {
  const interval = window.setInterval(onStoreChange, 1_000);

  return () => window.clearInterval(interval);
}

function getClockSnapshot() {
  return new Intl.DateTimeFormat(document.documentElement.lang, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
}

export function UbuntuSystemClock() {
  const time = useSyncExternalStore(subscribeToClock, getClockSnapshot, () => "");

  return <time className="absolute left-1/2 -translate-x-1/2 tabular-nums">{time}</time>;
}
