import { useSyncExternalStore } from "react";
import { STILL_KEY } from "./pre-paint";

// The one motion predicate. The pre-paint script decides it and writes it to <html data-motion>.
export const motionOn = () => document.documentElement.dataset.motion === "on";

/** Turns motion on or off for this visit and the next. Everything that moves listens for `site:state`. */
export function setMotion(on: boolean) {
  const root = document.documentElement;
  if (on && "fixed" in root.dataset) return;
  root.dataset.motion = on ? "on" : "off";
  delete root.dataset.loading;
  try {
    if (on) localStorage.removeItem(STILL_KEY);
    else localStorage.setItem(STILL_KEY, "1");
  } catch {}
  root.dispatchEvent(new Event("site:state"));
}

function listen(change: () => void) {
  const root = document.documentElement;
  root.addEventListener("site:state", change);
  return () => root.removeEventListener("site:state", change);
}

/** Null while the server's markup is being taken over. */
export const useMotion = () => useSyncExternalStore<boolean | null>(listen, motionOn, () => null);

/** The canvas is gone and will not come back in this visit. The choice of the reader stays as it was. */
export function giveUp() {
  const root = document.documentElement;
  root.dataset.fixed = "";
  root.dataset.motion = "off";
  delete root.dataset.loading;
  root.dispatchEvent(new Event("site:state"));
}
