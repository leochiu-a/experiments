import { useSyncExternalStore } from "react";
import { PAPER_KEY } from "./pre-paint";

// The one motion predicate. The pre-paint script decides it and writes it to <html data-motion>.
const motionOn = () => document.documentElement.dataset.motion === "on";

/** The island or the paper round, for this visit and the next. */
export function setMotion(on: boolean) {
  const root = document.documentElement;
  root.dataset.motion = on ? "on" : "off";
  if (on) root.dataset.loading = "";
  else delete root.dataset.loading;
  try {
    if (on) localStorage.removeItem(PAPER_KEY);
    else localStorage.setItem(PAPER_KEY, "1");
  } catch {}
  window.scrollTo(0, 0);
  root.dispatchEvent(new Event("site:state"));
}

/** The island cannot be drawn and will not be in this visit. The reader's choice stays as it was. */
export function giveUp() {
  const root = document.documentElement;
  delete root.dataset.able;
  delete root.dataset.loading;
  root.dataset.motion = "off";
  root.dispatchEvent(new Event("site:state"));
}

function listen(change: () => void) {
  const root = document.documentElement;
  root.addEventListener("site:state", change);
  return () => root.removeEventListener("site:state", change);
}

/** Null while the server's markup is being taken over. */
export const useMotion = () => useSyncExternalStore<boolean | null>(listen, motionOn, () => null);
