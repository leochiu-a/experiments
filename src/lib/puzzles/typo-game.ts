// One game of Spot the typo: the words struck out, the clock, the penalty for a right word.

import { formatTime, type PuzzleDay } from "./day";
import { loadSaved, save, startClock } from "./saved";
import { bareWord, makeTypo, type TypoWord } from "./typo";

export type TypoState = {
  /** The slips struck out so far, by word index. */
  found: ReadonlySet<number>;
  seconds: number;
  done: boolean;
  said: string;
};

/** A right word costs this many seconds. */
const MISS_SECONDS = 5;

export type TypoGame = ReturnType<typeof createTypoGame>;

export function createTypoGame(day: PuzzleDay) {
  const words: TypoWord[] = makeTypo(day.number);
  const slips = words.map((word, i) => (word.shown === word.right ? -1 : i)).filter((i) => i >= 0);
  const saved = loadSaved("typo", day.key);
  const allFound = (seconds: number) => `All ${slips.length} found in ${formatTime(seconds)}.`;

  const seconds = saved?.seconds ?? 0;
  const done = saved?.done ?? false;
  let state: TypoState = {
    found: new Set((saved?.marks ?? []).map(Number).filter((i) => slips.includes(i))),
    seconds,
    done,
    said: done ? allFound(seconds) : "",
  };
  const listeners = new Set<() => void>();
  let stopClock: (() => void) | null = null;

  const set = (patch: Partial<TypoState>) => {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener());
  };
  const keep = () =>
    save("typo", day.key, { marks: [...state.found].map(String), seconds: state.seconds, done: state.done });

  const runClock = () => {
    if (stopClock || state.done) return;
    stopClock = startClock(() => {
      set({ seconds: state.seconds + 1 });
      if (state.seconds % 5 === 0) keep();
    });
  };
  const haltClock = () => {
    stopClock?.();
    stopClock = null;
  };

  /** The reader taps a word. Returns "miss" when the word was right all along. */
  const strike = (index: number): "found" | "miss" | null => {
    if (state.done) return null;
    runClock();
    let result: "found" | "miss";
    if (slips.includes(index)) {
      const found = new Set(state.found).add(index);
      if (found.size === slips.length) {
        haltClock();
        set({ found, done: true, said: allFound(state.seconds) });
      } else {
        set({ found, said: `Struck out. It should be “${bareWord(words[index].right)}”.` });
      }
      result = "found";
    } else {
      set({
        seconds: state.seconds + MISS_SECONDS,
        said: `“${bareWord(words[index].shown)}” was right. ${MISS_SECONDS} seconds are added.`,
      });
      result = "miss";
    }
    keep();
    return result;
  };

  const startAgain = () => {
    haltClock();
    state = { found: new Set(), seconds: 0, done: false, said: "" };
    keep();
    set({});
  };

  return {
    words,
    slips,
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    strike,
    startAgain,
    /** Stop the clock and keep the progress (the paragraph is leaving the page). */
    stop() {
      haltClock();
      keep();
    },
  };
}
