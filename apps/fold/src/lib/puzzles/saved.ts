// A reader's progress on each puzzle, kept in localStorage for the day it was made for.

export type PuzzleName = "sudoku" | "crossword" | "typo";

export type Saved = { marks: string[]; seconds: number; done: boolean };

const storageKey = (name: PuzzleName) => `fold:puzzle:${name}`;

/** The saved progress, if it is for `dayKey`. */
export function loadSaved(name: PuzzleName, dayKey: string): Saved | null {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(name)) || "null");
    return saved && saved.day === dayKey ? saved : null;
  } catch {
    return null;
  }
}

export function save(name: PuzzleName, dayKey: string, progress: Saved): void {
  try {
    localStorage.setItem(storageKey(name), JSON.stringify({ day: dayKey, ...progress }));
  } catch {}
}

/** The clock on a puzzle: ticks once a second while the page is in view. */
export function startClock(tick: () => void): () => void {
  const id = window.setInterval(() => {
    if (!document.hidden) tick();
  }, 1000);
  return () => window.clearInterval(id);
}
