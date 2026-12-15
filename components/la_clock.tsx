"use client";

import { useSyncExternalStore } from "react";

const format = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 30_000);
  return () => clearInterval(id);
}

// Local time in Los Angeles for the hero's metadata strip. The page is
// prerendered, so the server snapshot is null: a time baked in at build
// would be wrong by the time anyone read it, and would mismatch on
// hydration. The string compares by value, so re-renders only happen when
// the minute actually changes.
export function LaClock() {
  const time = useSyncExternalStore(
    subscribe,
    () => format.format(new Date()),
    () => null,
  );
  return <span suppressHydrationWarning>{time ? `${time} PT` : "PT"}</span>;
}
