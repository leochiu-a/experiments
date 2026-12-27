// What the island tells the page. The engine writes, the interface reads; the other way round goes through `Island`.
import { useSyncExternalStore } from "react";
import type { PlaceId } from "./places";

export type Panel = "menu" | "book" | "map";
export type Round = {
  stage: "counting" | "out" | "home";
  /** Doorsteps served. */
  served: number;
  seconds: number;
  best: number | null;
};
type State = {
  loaded: number;
  phase: "loading" | "title" | "drive";
  panel: Panel | null;
  /** What Enter would do here. */
  prompt: string | null;
  /** Which notice is being looked at. */
  notice: number | null;
  round: Round | null;
  toast: { title: string; text: string; key: number } | null;
  sound: boolean;
  touch: boolean;
  /** Where the float is, for the map. */
  float: { x: number; z: number; heading: number };
};

/** What the page may ask of the island. */
export type Island = {
  begin: () => void;
  interact: () => void;
  goTo: (id: PlaceId) => void;
  /** Turns the noticeboard by one, or leaves it with null. */
  leaf: (by: 1 | -1 | null) => void;
  endRound: () => void;
  setRight: () => void;
  mute: () => void;
  open: (panel: Panel | null) => void;
  stop: () => void;
};

export const START: State = {
  loaded: 0,
  phase: "loading",
  panel: null,
  prompt: null,
  notice: null,
  round: null,
  toast: null,
  sound: true,
  touch: false,
  float: { x: 0, z: 0, heading: 0 },
};

let state = START;
const readers = new Set<() => void>();
export const get = () => state;
export function set(change: Partial<State>) {
  if (!Object.entries(change).some(([key, value]) => state[key as keyof State] !== value)) return;
  state = { ...state, ...change };
  for (const read of readers) read();
}
const listen = (read: () => void) => {
  readers.add(read);
  return () => void readers.delete(read);
};
export const useIsland = () => useSyncExternalStore(listen, get, () => START);
