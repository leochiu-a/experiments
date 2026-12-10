import { useSyncExternalStore } from "react";
import { PROOF_EVENT } from "@/lib/proof";

// The reader's proof settings: attributes and custom properties on <html>, kept in
// localStorage["fold-proof"] (read back before first paint by the script in layout.tsx).
const STORAGE_KEY = "fold-proof";
const DARK = "(prefers-color-scheme: dark)";
const REDUCED = "(prefers-reduced-motion: reduce)";

export type ProofSettings = {
  edition?: string;
  motion?: string;
  lattice?: boolean;
  pitch?: number;
  turn?: number;
  turnStyle?: string;
  review?: boolean;
};

function savedProof(): ProofSettings {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

/** Merge settings into what is saved. */
export function saveProof(settings: ProofSettings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...savedProof(), ...settings }));
  } catch {}
}

/** Tell everyone who draws with the settings that they changed. */
export function announceProof() {
  document.documentElement.dispatchEvent(new CustomEvent(PROOF_EVENT));
}

/** Night edition: as set, or as the device asks when it is not. */
export function nightEdition(): boolean {
  const set = document.documentElement.dataset.edition;
  return set ? set === "night" : matchMedia(DARK).matches;
}

/** A root custom property in milliseconds, whether written in ms or s. */
export function rootMs(name: string): number {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const number = parseFloat(value) || 0;
  if (/\d\s*ms$/.test(value)) return number;
  if (/\d\s*s$/.test(value)) return number * 1000;
  return number;
}

function subscribe(onChange: () => void) {
  const root = document.documentElement;
  const dark = matchMedia(DARK);
  const reduced = matchMedia(REDUCED);
  root.addEventListener(PROOF_EVENT, onChange);
  dark.addEventListener("change", onChange);
  reduced.addEventListener("change", onChange);
  return () => {
    root.removeEventListener(PROOF_EVENT, onChange);
    dark.removeEventListener("change", onChange);
    reduced.removeEventListener("change", onChange);
  };
}

/** A value read off <html>, kept current as the settings change. `server` is what the server rendered. */
export function useRootProof<T extends string | number | boolean>(read: () => T, server: T): T {
  return useSyncExternalStore(subscribe, read, () => server);
}
