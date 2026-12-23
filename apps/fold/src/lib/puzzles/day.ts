// The puzzle of the day. Everything is made from the reader's local date, so the same date always
// gives the same puzzles, and they are new at midnight.

export type PuzzleDay = {
  /** `YYYY-MM-DD`, the key progress is saved under. */
  key: string;
  /** Days since 1 January 1970: the seed for the day's puzzles. */
  number: number;
  /** The date in words, as the dek prints it: "Thursday, 10 December 2026". */
  words: string;
};

export function puzzleDay(date = new Date()): PuzzleDay {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  return {
    key: `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    number: Math.floor(Date.UTC(year, month, day) / 864e5),
    words: date.toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
  };
}

export type Random = () => number;

/** A small seeded generator (mulberry32): the same seed gives the same run of numbers in [0, 1). */
export function seededRandom(seed: number): Random {
  let state = seed >>> 0 || 1;
  return () => {
    state = (state + 1831565813) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A shuffled copy (Fisher–Yates, from the end). */
export function shuffle<T>(items: readonly T[], random: Random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Seconds as the clock on each puzzle shows them: `m:ss`. */
export function formatTime(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}
