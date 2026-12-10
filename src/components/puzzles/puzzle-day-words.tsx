"use client";

import { usePuzzleDay } from "./use-puzzle-day";

/** The date the puzzles are for, in words; "today" until the reader's date is known. */
export function PuzzleDayWords() {
  const day = usePuzzleDay();
  return <span data-puzzle-day="">{day?.words ?? "today"}</span>;
}
