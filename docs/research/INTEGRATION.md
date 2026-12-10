# Integration checklist (lead)

Branches merged into main: leading, cut-and-paste, colophon, puzzles, web, halftone, markup, shell, stone.
Still building: press, front (resumed for the WebGL basket).

## To wire at merge
- [ ] **Press:** mount `<Press />` (src/components/press/press.tsx) in `paper.tsx`.
- [ ] **Press runs:** once press owns `[data-pressrun]`, remove `PressRun` from `src/components/pages/leading.tsx` and `src/components/leading/press-run.tsx`.
- [ ] **End roll:** fill `src/components/colophon/end-roll-press.ts` (`endRollPress`) from press exports (`createStage(height)` = `B(false,h)`, `printViews` = `E(...).canvas`, `viewProjection` = `I`) and front's `handToSpike` (`di`).
- [ ] **`/the-last-copy/`:** front builds `SpikedPage` + `src/app/not-found.tsx`; add the explicit route `src/app/the-last-copy/page.tsx` rendering the spiked page (original returns 404 status for it).
- [x] **Stone:** `openStone(game, desk, onClose)` replaces the stub; the stone builder updates `grid-puzzle.tsx` itself (it merges main first).
- [x] **Legs:** mount `<Legs />` (`@/components/web/legs`) once in Paper, e.g. after `<SlugAndProofer />` (acts only on the Leading view, as the original).
- [ ] **fold:slip:** confirm press's Gi dispatches `fold:slip` on <html> (reels listen).
- [x] **Halftone:** scroll-driven `open` pose for markup/leading/cut scenes (`vn`), inside halftone itself.
- [ ] **Painters:** `spiked` (front builder) and `fold` (press builder, if needed) are not yet ported.
- [ ] **Inking:** press's Gi skips `[data-obey='caret']:not([data-obeyed])` and `[data-obey-live]`.
- [ ] **Dev server in worktrees:** Turbopack needs a real node_modules (APFS clone) or `--webpack`.

- [ ] **Weather:** add `src/app/api/weather/route.ts` = `export { getWeather as GET } from "@/components/front/forecast";` (front branch).
- [ ] **Spiked slug:** on the 404 page the slug bar should read "Spiked", not "Back page · Puzzles".
- [ ] **Press end:** press dispatches `fold:page` when the opening run ends.

## QA
- [ ] Full-page compare at 1440 / 390 against `docs/design-references/orig-*`.
- [ ] Motion on: opening press, arrivals, Lenis, loops.
- [ ] Night edition, motion off, `?review`.
- [ ] Every desk / puzzle interaction once on the merged build.
