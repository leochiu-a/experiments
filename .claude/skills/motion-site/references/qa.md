# Verifying a motion site

Run these from the project root (scripts resolve Playwright from it: `npm i -D playwright &&
npx playwright install chromium`). Serve a production build (`next build && next start -p 3123`);
dev servers add overlays and timing noise.

## The loop

1. **Smoke, motion on** (after every merge and every fix):
   `node <skill>/scripts/smoke.mjs http://localhost:3123 / /a/ /b/ /no-such-page/ --state "document.documentElement.dataset"`
   Fails on page errors, console errors, failed requests, HTTP ≥ 400 and requests still open after load.
2. **Section shots, reduced motion**, at 1440 and 390, for reference and build into separate dirs:
   `node <skill>/scripts/section-shots.mjs <url> qa/ref --width 1440` (and `--width 390`; then the build into `qa/build`).
   Pick `--selector` for the top-level sections and `--name-attr` for stable names.
3. **Compare**: `node <skill>/scripts/compare-shots.mjs qa/ref qa/build qa/pairs` prints a height
   table and writes side-by-side images. **Open the pair images with the Read tool and look.**
   Heights catch reflow; only eyes catch wrong fonts, missing pictures, broken stacking, colour.
4. **Motion shots**: screenshot key moments with motion on (intro at 1.5 s and after it ends, a
   scene mid-scroll, the end state) on both reference and build.
5. **Interactions end to end**, scripted with Playwright: real wheel input (`page.mouse.wheel`) for
   scroll-driven effects (some effects wait for the reader to come to rest; `scrollTo` may not
   trigger them), clicks, keyboard. Assert root attributes and the URL after each step.

## States to cover

| State | How | Look for |
|---|---|---|
| Motion off | `localStorage` or `?motion=off`, and the switch at runtime | all text visible, no spacers, scroll position kept when toggled mid-page |
| Reduced motion | `reducedMotion: "reduce"` | same as off, from first paint |
| Night theme | the switch | canvases and WebGL repaint with night colours |
| Phone | 390×844, `pointer: coarse` features off | no overlap in nav bars, folios on one line |
| 404 | an unknown path | status 404, designed page, no stuck intro cover, nav "off the roll" state |
| No WebGL | launch without `WEBGL_ARGS` | every scene falls back, no errors |
| Deep link | open each route directly | opens at its section, no flash of the first section |

## Diagnosing

- `networkidle` never resolves: some request never finishes — usually a fetch whose body is
  never read on an error status (`if (!res.ok) return` before `await res.json()`). Read or cancel
  the body. `smoke.mjs` lists open requests.
- All canvases blank in headless: missing `WEBGL_ARGS`, so every scene returned null.
- Layout matches at 1440 but not 390: substitute font width; run `font-width.mjs`.
- A class behaves differently than in the reference stylesheet: a utility framework generated a
  rule with the same class name (see architecture.md, "Styles"). Inspect computed styles' source.
- Screen covered after load: a pre-paint attribute set with nothing on that route to clear it.

## Reporting

State what was compared, at which widths, which states, and the numbers (height deltas), plus
each known difference and its cause. Say what was not verified.
