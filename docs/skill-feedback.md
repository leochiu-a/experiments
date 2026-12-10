# motion-site skill: feedback from its first fresh-project run

Project: Contour (original design, Next.js 16.5.1 App Router, raw WebGL2, Lenis 1.3.30).
Each item: what happened, then the fix I would make to the skill. Ordered by when it came up.

## Blocking / wrong

1. **`prePaintScript` cannot be called from the root layout.** `assets/starters/motion-store.ts`
   starts with `"use client"`, and `architecture.md` says to call `prePaintScript()` in the root
   layout. The layout is a server component, so `next build` fails at prerender:
   "Attempted to call prePaintScript() from the server but prePaintScript is on the client."
   The same applies to importing `STATE_EVENT` into server code.
   **Fix:** ship two starters: `pre-paint.ts` (no directive: `STATE_EVENT`, `REDUCED`,
   `STORAGE_KEY`, `prePaintScript`) and `motion-store.ts` (`"use client"`, imports the keys).
   "Type-checked against strict TS" did not catch it; add a `next build` of a tiny fixture app to
   the starters' check.

## Missing

2. **No guidance for "the user has no theme yet".** Step 1 says "fill the template with the user",
   but not how to get there from nothing. I proposed three concepts, each mapped to the effect
   types the skill covers (smooth scroll, scroll-mapped WebGL with DOM↔3D handoff, canvas, loops,
   intro). **Fix:** add to step 1: "If the user has no theme, offer 2–3 concepts, each naming
   which section carries which effect type; recommend the one where one data source drives both
   the 2D and 3D views (the handoff then lines up by construction)."
3. **Spec template has no page-structure table.** Effects point at elements (`#ridge`,
   `.cover canvas`) that the template never asks to define. I added a "Page, top to bottom" table.
   **Fix:** add that table before Effects, plus a "Flight/scene phases" sub-table for any
   scroll-mapped scene with more than one phase (p ranges → what happens).
4. **No starter for canvas plating.** `canvas-2d.md` specifies plating precisely (IO with
   `rootMargin: 150%`, ResizeObserver, `fonts.ready`, dpr ≤ 2, free when far) but the table has
   "—" for a starter, so every project rewrites it. I wrote `src/lib/plate.ts` (60 lines).
   **Fix:** add `assets/starters/plate.ts` with `plate(canvas, paint) → { redraw, stop }` and a
   `fontsReady()` that loads the faces canvases use via `document.fonts.load` (canvas text does not
   trigger a font download, so `document.fonts.ready` alone can resolve before the face is there).
5. **No starter for "keep the reader's line".** `architecture.md` and `scroll-and-time.md` require
   it (motion off removes the gap; keep the line) but give no code. I wrote `keepLine(change)`:
   find the first `main > section` whose bottom is below the viewport top, record how far into it
   the reader is, apply the change, restore (clamped to the section's new height) via `jumpTo`.
   **Fix:** add it to `smooth-scroll.ts` or as `keep-line.ts`.
6. **Where the gap's height comes from is unspecified.** "Reduced motion from the start: never
   render the gap" + "server markup = still state" leaves open how the gap exists from first paint
   with motion on, without a hydration mismatch or a layout jump. Answer I used: CSS keyed on the
   root attribute the pre-paint script sets, inside `@media (prefers-reduced-motion: no-preference)`,
   plus a `data-flight="none"` root attribute when WebGL is unavailable. **Fix:** say exactly that
   in "Gaps that the scene fills", and add the no-WebGL case (only motion-off is covered).
7. **No project scaffold guidance.** Which `create-next-app` flags (`--no-tailwind` for an original
   stylesheet too; `--src-dir`; React compiler off), that it refuses to scaffold into a non-empty
   folder (I had to move `docs/` aside), and that Next 16's generated `AGENTS.md` tells agents to
   read `node_modules/next/dist/docs/` first. **Fix:** a short "Scaffold" step in SKILL.md.

## Unclear / slowed me down

8. **Prefix rename touches two strings in one file** (`"site:state"`, `"site-state"`). Minor; with
   the split in item 1 it becomes one `PREFIX` constant in `pre-paint.ts`.
9. **Preview tooling vs. a second project in the same workspace.** The desktop preview tool reads
   the workspace-root `.claude/launch.json`; a launch.json inside the new project folder was ignored
   and the old project's server started instead. **Fix:** in `qa.md`, say "add a named entry for the
   build to the workspace's launch config (`npx --prefix <dir> next start <dir> -p <port>`)".
10. **Value-noise terrain shows straight seams in hillshade.** Smoothstep fade gave a square
    lattice; a quintic fade plus rotating each octave only moved the problem: value noise has zero
    slope along every lattice line, and at close zoom (the 4–5 km condition tiles) hillshade turned
    those into hard straight edges. Switching to seeded gradient noise (`simplex-noise` 4,
    `createNoise2D(seededRandom)`) removed them. **Fix:** one line in `canvas-2d.md`: "procedural
    terrain / hillshade: use gradient noise (`simplex-noise`), never value noise". It also matters
    for planning: changing the noise moves every summit, so tune hand-placed routes last.

## Starter bugs found while verifying

11. **`scroll-drive` leaves a stale value when the element leaves view mid-ease.** The rAF loop
    stops when the IO says unseen, so `current` freezes short of the target; scrolling back later
    replays the remaining range on screen. **Fix:** in the IO callback, when leaving view, snap
    `current = target()` and apply it once.
12. **`camera-path`: duplicated keys do not hold still.** The comment says duplicating a key gives
    a hold with no overshoot, but Catmull-Rom between `P1 = P2` still drifts by
    `0.5·(P1 − P3)·t²(1 − t)` towards the next key, so a DOM ↔ WebGL hand-off "at the hold" was
    2.5–7 % of pixels off. Only the very first and last segments are truly still. **Fix:** document
    holds as "clamp the spline parameter over the hold range" (`keyAt(p)` mapping p → 0 for
    p ≤ holdStart) and correct the comment. With that the hand-off diff is 1–2 pixels.
13. **`gl2-stage` destroys the caller's canvas.** It takes an existing canvas, and `destroy()`
    calls `loseContext()`, so that canvas can never get a WebGL context again. Motion off → on then
    silently produced no flight. **Fix:** let the stage create and remove its own canvas (as
    `three-stage` does), or state in the header that the caller must pass a fresh canvas per start.
14. **`prePaintScript` plays the intro on deep links.** Its `scrollY <= 4` check runs before the
    browser's hash jump, so `/#trails` got the intro cover. **Fix:** add `&& !location.hash`.

## Verification tooling

15. **Hand-off thresholds at p = 0.001 / 0.999 are fragile.** Layout is sub-pixel (the gap's top
    was 2046.95 px), so at the bottom of the gap p stopped at 0.99928 and the WebGL canvas never
    handed back to the DOM map. **Fix (webgl.md):** do the swap inside the hold range
    (here 0.02 / 0.98 with holds to 0.04 / 0.96), never at the ends.
16. **`smoke.mjs` issues.** (a) It flags a route's intended 404 document as a failure; (b) Next
    redirects `/x/` → `/x`, so `--allow "/x/"` never matches (I used `--allow "no-such-page"`);
    (c) its `window.scrollTo` steps with a fixed 1200 ms wait leave scroll scenes mid-ease under
    SwiftShader. **Fix:** accept `--expect-404 <path>`, match allow patterns after redirects, and
    scroll with real wheel input (Lenis owns scroll) then wait until the scene reports rest.
17. **No way to know a scroll scene is at rest before a screenshot.** I exposed the eased value as
    `data-progress` on the sticky sheet and waited until it stopped changing. **Fix:** make that a
    convention in `qa.md` (and in `scroll-drive`: an optional `onRest`).
18. **Headless SwiftShader is too slow for timing, and the hidden desktop browser pane throttles
    rAF to ~1 fps.** Intro shots at 1440 landed 300–1500 ms late; frame times there mean nothing.
    Real-GPU numbers came from Playwright with `channel: "chromium"` and
    `--use-angle=metal --enable-gpu --ignore-gpu-blocklist` (Apple M3: 60 fps, p95 16.7 ms).
    **Fix:** add that recipe to `qa.md` as the perf check, and say SwiftShader is for pixels only.
19. **`section-shots.mjs` with a fixed nav** overlays the nav on every element screenshot
    (visible on the 390 px shots). **Fix:** a `--hide <selector>` option, or hide `position: fixed`
    elements during element shots.
20. **Motion-on screenshot script is missing.** I wrote `scripts/motion-shots.mjs` (intro at given
    ms after the intro starts; scroll scene at given p with rest detection; DOM ↔ WebGL hand-off
    pixel diff; a `readPixels`-style sky colour check) and `scripts/states.mjs` (no WebGL, motion
    off mid-scene + toggles + reload, reduced motion with a WebGL-context counter, deep links,
    loops on hover). Both are generic enough to ship with the skill.
21. **Confirmed fine:** `useMotion`'s server snapshot did not start anything under reduced motion
    (0 WebGL contexts requested, 0 reveal attributes) — no change needed.
