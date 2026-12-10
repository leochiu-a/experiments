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

## QA (production build, Playwright, against thefold.news)
- [x] Section heights at 1440: within 2px on five pages (front +9, puzzles +17, both from text wrap in the substitute faces).
- [x] Section heights at 390: leading, cut, colophon exact; others within 60px (substitute faces).
- [x] Motion on: all nine routes load and scroll end to end with no page or console errors; each opens at its page and the roll tracks the address and slug.
- [x] Opening press runs and lifts; the last copy folds at rest and "Throw it away" lands it in the basket.
- [x] Unknown paths and /the-last-copy/ answer 404 with the spiked page, slug "Spiked", no opening cover.

## Known differences
- Substitute faces (Gloock at 81% size, Instrument Serif, Instrument Sans at 92% width) instead of the licensed Pavilion, Atelier Fleur and Britti Sans.
- Weather needs the host's visitor-location headers (Vercel or Cloudflare); locally it reads "No forecast reached the press."
- Page-to-page jumps glide instead of the original's WebGL page turn.
