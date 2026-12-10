# The stone: puzzles set in metal type (WebGL)

## Overview
- **Owns (may edit/create):** new files under src/components/stone/ (including src/components/stone/open-stone.ts)
- **Markup:** The stone desk markup is created by script in the original (search bundle for `[data-stone-desk]`, `stone__said`, `[data-stone-leave]`). Puzzles buttons `[data-puzzle-stone]` are in `src/components/pages/puzzles.tsx` (puzzles builder owns it) and will call `openStone(options: { kind: "sudoku" | "crossword"; cells: string[]; size: number; title: string }): void` from `@/components/stone/open-stone`.
- **Interaction model:** click to open; pointer drag / time inside the WebGL view

## Styles
All styles are the original's, verbatim, in `src/app/fold.css` (global, class-based). Do not add or change CSS there. Read the selectors that apply to your elements (grep `fold.css` for the class names / data attributes) to know which attributes or classes the CSS animates — set those from React; don't restyle with Tailwind.

## States & behaviours
- Port bundle 8810–11018: metal type geometry and shaders (8810–10186: `ar`, `sr`, shader 8905–, `Er`, `Dr`, `Or`, `kr`, `Ar`, `jr`, `Mr`), the stone desk (10186–11018: shader 10235–, `Zr`, `Qr`, `$r`, `ei`, `ti`, `ni`) including `[data-stone-desk]`, `[data-stone-time]`, `[data-stone-proof]`, `[data-stone-leave]`, `.stone__said`. Rewrite readably in TypeScript; keep the shader maths identical.
- `openStone` mounts the desk (React portal into `document.body` via a small client root, or a client component registered at module level — pick the simplest that works with React 19), sets the puzzle's cells in type, and closes on leave/Escape, restoring focus. Respect motion off.
- Observe on the live site (https://thefold.news/puzzles/ → "Set it in metal" buttons) with Playwright; take screenshots of the open desk to compare.

## Does not own
Puzzle boards (puzzles builder).
