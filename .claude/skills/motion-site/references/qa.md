# Verifying a motion site

Run these from the project root (scripts resolve Playwright from the current folder: add
`playwright` as a dev dependency with the project's package manager, then
`npx playwright install chromium`; in a pnpm or npm workspace, run from the package that has it). Serve a production build (`next build && next start -p 3123`);
dev servers add overlays and timing noise.

In the Claude desktop app, the preview tool reads only the workspace root's `.claude/launch.json`.
For a project in a subfolder, add a named entry there:
`{ "name": "site", "runtimeExecutable": "npx", "runtimeArgs": ["--prefix", "<dir>", "next", "start", "<dir>", "-p", "3123"], "port": 3123 }`.
A hidden preview pane throttles animation frames to about 1 fps: judge motion from Playwright
shots, not from the pane.

## Scripts

| Script | Purpose |
|---|---|
| `capture.mjs <origin> <outDir> <paths…>` | Save a reference site's HTML, CSS, JS (prettified), inline blocks, and its ES module tree |
| `html-to-jsx.mjs <in.html> <out.tsx> <Name>` | Captured fragment → static React component |
| `section-shots.mjs <url> <outDir> [--width] [--selector] [--motion] [--hide]` | Per-section screenshots + heights (fixed bars hidden) |
| `compare-shots.mjs <refDir> <buildDir> <outDir>` | Height table + side-by-side images |
| `smoke.mjs <base> <paths…> [--expect-404 …] [--allow …] [--state expr]` | Motion-on smoke test: errors, open requests, final state |
| `motion-shots.mjs <url> <outDir> [--intro-ms …] [--scene sel --at …] [--diff 0:0.03]` | Intro and scroll-scene key frames at rest, hand-off pixel diff, colour sample |
| `states.mjs <base> <paths…> [--toggle js] [--deep …]` | Motion on / off / reduced / no WebGL / deep links / runtime toggle report |
| `perf.mjs <url>` | Frame times on the real GPU (intro + full scroll) |
| `readable.mjs <url> [--width] [--ready js] [--skip selector] [--wait ms]` | Contrast of every line of text against the pixels behind it, at many scroll positions |
| `font-width.mjs <refUrl> <buildUrl> --fonts="--font-hed,…"` | Width ratios → `size-adjust` / `font-stretch` values |

They need `playwright`, and `htmlparser2` and `prettier` for capture and conversion, as dev dependencies.
None of them presses a button first. For a page behind a gate, write a short Playwright script that
clicks through it, launched with `GPU_LAUNCH` from `scripts/lib.mjs`: heavy scenes are too slow to judge
under SwiftShader.

## The loop

1. **Smoke, motion on** (after every merge and every fix):
   `node <skill>/scripts/smoke.mjs http://localhost:3123 / /a/ /b/ /no-such-page/ --expect-404 /no-such-page/ --state "document.documentElement.dataset"`
   Fails on page errors, console errors, failed requests, HTTP ≥ 400 and requests still open after
   load. `--expect-404` routes must return 404; `--allow <regex>` silences expected failing
   requests (matched against the whole redirect chain).
2. **Section shots, reduced motion**, at 1440 and 390, for reference and build into separate dirs:
   `node <skill>/scripts/section-shots.mjs <url> qa/ref --width 1440` (and `--width 390`; then the build into `qa/build`).
   Pick `--selector` for the top-level sections and `--name-attr` for stable names. Fixed bars
   outside the sections are hidden during the shots (`--keep-fixed` to keep, `--hide` for more).
3. **Compare**: `node <skill>/scripts/compare-shots.mjs qa/ref qa/build qa/pairs` prints a height
   table and writes side-by-side images. **Open the pair images with the Read tool and look.**
   Heights catch reflow; only eyes catch wrong fonts, missing pictures, broken stacking, colour.
4. **Motion shots**: the spec's key frames with motion on, each scene shot taken at rest:
   `node <skill>/scripts/motion-shots.mjs <url> qa/motion --intro-ms 900,2000 --scene .flight-gap --at 0,0.03,0.5,0.97,1 --rest 'document.querySelector("[data-progress]")?.dataset.progress' --diff 0:0.03,1:0.97 --sample 0.5,0.08`
   Open every PNG and compare with the key frames. The diff pairs must be near zero (hand-off);
   the sample must equal the page colour. Under SwiftShader intro shots land late at 1440 (the
   report's `lateMs`); 390 is usually on time.
5. **States**: `node <skill>/scripts/states.mjs <base> / --toggle '<js that flips the motion switch>' --deep "/#section"`.
   Expect 0 WebGL contexts and no intro under reduced motion and motion off; no errors without
   WebGL; the same canvas count after toggling; deep links opening at their section without intro.
6. **Frame times on the real GPU**: `node <skill>/scripts/perf.mjs <url>` (p95 ≤ 16.7 ms on a laptop).
   Never judge timing under SwiftShader.
7. **Interactions end to end**, scripted with Playwright: real wheel input (`page.mouse.wheel`) for
   scroll-driven effects (some effects wait for the reader to come to rest; `scrollTo` may not
   trigger them), clicks, keyboard. Assert root attributes and the URL after each step.

8. **Readability over pictures**: `node <skill>/scripts/readable.mjs <url> --ready '<js>'`, at both widths, with motion on and off
   (needs `sharp`). With line reveals give `--wait 2500`. Skip visually hidden text (`--skip .unseen`): it is measured where nobody sees it. Text that a later picture slides over is reported too: look, then `--skip` it. Fix what repeats from stop to stop; a word caught for a moment by a passing edge is not worth a grey page. When the
   words are hidden and shown by a scene rather than lying on it, write a check for that scene (`scene-under-text.md`).

## States to cover

| State | How | Look for |
|---|---|---|
| Motion off | `localStorage` or `?motion=off`, and the switch at runtime | all text visible, no spacers, scroll position kept when toggled mid-page |
| Reduced motion | `reducedMotion: "reduce"` | same as off, from first paint |
| Night theme | the switch | canvases and WebGL repaint with night colours |
| Phone | 390×844, `pointer: coarse` features off | no overlap in nav bars, folios on one line |
| Phone, motion off | 390 wide with `reducedMotion: "reduce"` | `document.documentElement.scrollWidth` equals 390 |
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
