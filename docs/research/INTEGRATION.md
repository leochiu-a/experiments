# Integration checklist (lead)

All eleven builders are merged into main.

## To wire at merge
- [x] **Press:** mount `<Press />` (src/components/press/press.tsx) in `paper.tsx`.
- [x] **Press runs:** once press owns `[data-pressrun]`, remove `PressRun` from `src/components/pages/leading.tsx` and `src/components/leading/press-run.tsx`.
- [x] **End roll:** fill `src/components/colophon/end-roll-press.ts` (`endRollPress`) from press exports (`createStage(height)` = `B(false,h)`, `printViews` = `E(...).canvas`, `viewProjection` = `I`) and front's `handToSpike` (`di`).
- [x] **`/the-last-copy/`:** front builds `SpikedPage` + `src/app/not-found.tsx`; no route of its own: unknown paths answer 404 with the spiked page, as on the original; the end roll goes there with the router so the copy survives.
- [x] **Stone:** `openStone(game, desk, onClose)` replaces the stub; the stone builder updates `grid-puzzle.tsx` itself (it merges main first).
- [x] **Legs:** mount `<Legs />` (`@/components/web/legs`) once in Paper, e.g. after `<SlugAndProofer />` (acts only on the Leading view, as the original).
- [x] **fold:slip:** confirm press's Gi dispatches `fold:slip` on <html> (reels listen).
- [x] **Halftone:** scroll-driven `open` pose for markup/leading/cut scenes (`vn`), inside halftone itself.
- [x] **Painters:** `spiked` (front builder) and `fold` (press builder, if needed) are not yet ported.
- [x] **Inking:** press's Gi skips `[data-obey='caret']:not([data-obeyed])` and `[data-obey-live]`.
- [x] **Dev server in worktrees:** Turbopack needs a real node_modules (APFS clone) or `--webpack`.

- [x] **Weather:** add `src/app/api/weather/route.ts` = `export { getWeather as GET } from "@/components/front/forecast";` (front branch).
- [x] **Spiked slug:** on the 404 page the slug bar should read "Spiked", not "Back page · Puzzles".
- [x] **Press end:** press dispatches `fold:page` when the opening run ends.

## QA
- [ ] Full-page compare at 1440 / 390 against `docs/design-references/orig-*`.
- [ ] Motion on: opening press, arrivals, Lenis, loops.
- [ ] Night edition, motion off, `?review`.
- [ ] Every desk / puzzle interaction once on the merged build.
