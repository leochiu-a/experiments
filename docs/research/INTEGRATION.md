# Integration checklist (lead)

Branches merged into main: leading, cut-and-paste, colophon, puzzles, web.
Still building: shell, press, halftone, front, markup, stone.

## To wire at merge
- [ ] **Press:** mount `<Press />` (src/components/press/press.tsx) in `paper.tsx`.
- [ ] **Press runs:** once press owns `[data-pressrun]`, remove `PressRun` from `src/components/pages/leading.tsx` and `src/components/leading/press-run.tsx`.
- [ ] **End roll:** fill `src/components/colophon/end-roll-press.ts` (`endRollPress`) from press exports (`createStage(height)` = `B(false,h)`, `printViews` = `E(...).canvas`, `viewProjection` = `I`) and front's `handToSpike` (`di`).
- [ ] **`/the-last-copy/`:** front builds `SpikedPage` + `src/app/not-found.tsx`; add the explicit route `src/app/the-last-copy/page.tsx` rendering the spiked page (original returns 404 status for it).
- [ ] **Stone:** `openStone(game, desk, onClose)` replaces the stub; the stone builder updates `grid-puzzle.tsx` itself (it merges main first).
- [ ] **Legs:** mount `<Legs />` (`@/components/web/legs`) once in Paper, e.g. after `<SlugAndProofer />` (acts only on the Leading view, as the original).
- [ ] **fold:slip:** confirm press's Gi dispatches `fold:slip` on <html> (reels listen).
- [ ] **Halftone:** scroll-driven `open` pose for markup/leading/cut scenes (`vn`), inside halftone itself.
- [ ] **Dev server in worktrees:** Turbopack needs a real node_modules (APFS clone) or `--webpack`.

## QA
- [ ] Full-page compare at 1440 / 390 against `docs/design-references/orig-*`.
- [ ] Motion on: opening press, arrivals, Lenis, loops.
- [ ] Night edition, motion off, `?review`.
- [ ] Every desk / puzzle interaction once on the merged build.
