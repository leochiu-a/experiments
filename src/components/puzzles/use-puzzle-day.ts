"use client";

import { useSyncExternalStore } from "react";
import { type PuzzleDay, puzzleDay } from "@/lib/puzzles/day";

// The day is read once, from the reader's clock, when the page first runs (as the original does at
// load). The server does not know the reader's date, so it renders the puzzles empty.
let today: PuzzleDay | null = null;
const readToday = () => (today ??= puzzleDay());
const noChange = () => () => {};

/** Today's puzzle day on the client; null while rendering on the server and hydrating. */
export function usePuzzleDay(): PuzzleDay | null {
  return useSyncExternalStore(noChange, readToday, () => null);
}
