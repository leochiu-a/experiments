# Back page Puzzles: sudoku, crossword, Spot the typo

## Overview
- **Owns (may edit/create):** src/components/pages/puzzles.tsx, new files under src/components/puzzles/ and src/lib/puzzles/ (NOT src/components/stone/, that is the stone builder's)
- **Markup:** `src/components/pages/puzzles.tsx`. Screenshots: `docs/design-references/orig-puzzles-1440.png`, `orig-puzzles-390.png`.
- **Interaction model:** click + keyboard, timers

## Styles
All styles are the original's, verbatim, in `src/app/fold.css` (global, class-based). Do not add or change CSS there. Read the selectors that apply to your elements (grep `fold.css` for the class names / data attributes) to know which attributes or classes the CSS animates — set those from React; don't restyle with Tailwind.

## States & behaviours
- **Puzzle of the day** (bundle 8524–8810: `qn` day key, `Jn`, `Yn`, `$n`, `er`, `tr` crossword words, `nr`, `rr`, `ir`): deterministic generation from the date — sudoku 9×9, crossword 5×5 with clues, typo: five slips set into one paragraph chosen from the `data-typo-bank` JSON (move that JSON into a typed TS module). Same date → same puzzles as the original; verify against the live site for today.
- **Boards** (bundle 11018–11559 `ri`, `ii`, `ai`, `si`, `ci`, `li`): `[data-puzzle]`, `[data-puzzle-board]`, `[data-puzzle-keys]`, `[data-puzzle-desk]`, `[data-puzzle-said]`, `[data-puzzle-time]` (0:00 timer), `[data-puzzle-clue]`, `[data-puzzle-again]`, `.pcell__mark`, `[data-clue]`, `[data-cell]`, `[data-key]`, `[data-puzzle-clues]`, `[data-typo-copy]`, `[data-typo-left]`, `.typo__word`, `[data-puzzle-day]`. Cell selection, figure/letter keys, keyboard input, across/down toggle, clue highlighting, checking, completion messages, timer, play again — all as the original.
- **Set them in metal**: `[data-puzzle-stone]` buttons open the stone desk. The stone builder implements it as `src/components/stone/stone-desk.tsx` exporting `openStone(kind: "sudoku" | "crossword", grid)`-style API; for now call a function from `@/components/stone/open-stone` with signature `openStone(options: { kind: "sudoku" | "crossword"; cells: string[]; size: number; title: string }): void` — create that file as a stub that does nothing if it does not exist in your worktree, and note it in your report.

## Does not own
The WebGL stone (stone builder), halftones.
