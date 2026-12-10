import { useSyncExternalStore } from "react";
import type { RollPath } from "@/lib/pages";

// The page being read: the one on the roll whose view holds the reading line. The roll sets it;
// the slug bar and the contents follow it. Until the roll has looked, it is the page asked for.
let reading: RollPath | null = null;
const listeners = new Set<() => void>();

export function setReading(path: RollPath) {
  if (path === reading) return;
  reading = path;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The page being read, or null off the roll (the spiked page). */
export function useReading(at: RollPath | null): RollPath | null {
  return useSyncExternalStore(
    subscribe,
    () => (at === null ? null : (reading ?? at)),
    () => at,
  );
}

/** The view of a page on the roll. */
export function rollView(path: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`#stories > [data-taxi-view][data-path="${path}"]`);
}

/** The view of the page being read. */
export function readingView(): HTMLElement | null {
  const at = document.getElementById("stories")?.getAttribute("data-at");
  const path = reading ?? at;
  return path ? rollView(path) : null;
}
