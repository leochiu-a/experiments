---
name: motion-site
description: Build or clone motion-heavy, editorial websites at production quality — scroll-driven animation, smooth scroll (Lenis), WebGL scenes (raw WebGL2 or three.js), DOM-to-3D page transitions, procedural canvas/halftone illustration, intros, looping pictures, interactive 3D toys, with motion-off/reduced-motion fallbacks and screenshot-verified fidelity. Use when the user asks to build, clone, recreate or improve an animated / immersive / "award-site" style website or section; mentions three.js, WebGL, shaders, GSAP-like scroll effects, Lenis, parallax, page transitions, canvas illustration, or wants a site to match a reference site's motion; or when such work keeps coming out different from what they imagined.
---

# Motion site

Build animated sites the way a senior motion engineer does: decide the motion precisely before
coding, copy what can be copied, give every effect a still fallback, and prove the result against
the reference with screenshots and numbers.

## Workflow

Pick the path, then follow every step. Skipping step 1 is how work ends up "not what I imagined".

### 1. Pin down the motion (both paths)

- **Cloning a reference**: the reference is the spec. Capture it first (step 2A); ask the user only
  about scope (which pages, which interactions) and licensed assets (fonts: default to free
  near-matches; never download licensed font files).
- **Original design**: fill `assets/motion-spec-template.md` with the user (save it as
  `docs/motion-spec.md`): the page top to bottom, every effect's trigger, property, from→to, timing
  (a scroll range for scroll-mapped effects, never a duration), easing and what motion-off shows,
  the phases of each scroll scene, and 3–5 key frames per scene. Get explicit agreement. If the user
  has a reference site or video, treat it as the reference and capture it.
- **No theme yet**: offer 2–3 concrete concepts, each naming which section carries which effect
  (smooth scroll, a scroll-mapped WebGL scene with a DOM ↔ 3D hand-off, canvas illustration, loops,
  an intro). Recommend the one where one data source drives both the 2D and the 3D view: the
  hand-off then lines up by construction. Then fill the spec for the chosen one.

### 2A. Clone: capture, map, convert

Follow `references/clone-workflow.md`:

1. `node <skill>/scripts/capture.mjs <origin> docs/research/source / /page/ … /no-such-page/`
2. Reference screenshots now: `scripts/section-shots.mjs` at 1440 and 390 (reduced motion), plus
   motion-on shots of intros and scenes.
3. Map the bundle by **reading module bodies** (selectors, strings, shaders), with line ranges.
   If the original ships readable ES modules, port them nearly as they are instead (section 2b).
4. Use the original stylesheet verbatim; convert markup with `scripts/html-to-jsx.mjs`.
5. Replace the original's content and licensed assets before publishing anything (section 7).

### 2B. Original: scaffold, then build static first

Scaffold into a new folder (it is checked at create-next-app 16; check `--help` for later versions):

```bash
npx create-next-app@latest <dir> --ts --app --src-dir --no-tailwind --no-react-compiler --no-cache-components --eslint --import-alias "@/*" --use-npm --yes
```

- `--no-tailwind`: write the design's own stylesheet (utilities collide with hand-named classes).
  `--no-cache-components`: `--yes` turns Cache Components on, which changes rendering rules the
  starters don't need. Scaffold before writing `docs/`, so the folder starts empty.
- The generated `AGENTS.md` tells agents to read `node_modules/next/dist/docs/` before writing
  Next.js code. Do that for any Next API you are not sure of.
- Add the project's production server to the workspace's `.claude/launch.json` (see `references/qa.md`).

Lay out every section as static, accessible HTML/CSS that already looks right with motion off.
Motion is a layer on a page that works.

### 3. Architecture before effects

Read `references/architecture.md`. Set up, in this order:

1. Root state on `<html>` + pre-paint script + `useMotion()` — copy `assets/starters/pre-paint.ts`
   (server-safe: the root layout calls `prePaintScript()`) and `assets/starters/motion-store.ts`
   (`"use client"`). Set `PREFIX` in `pre-paint.ts`; every event and storage key derives from it.
2. Smooth scroll gated on motion — copy `assets/starters/smooth-scroll.ts`.
3. The shared shell that mounts global modules once.
4. Ownership table and cross-module contracts (events on `<html>`, typed hand-off functions).

### 4. Build each effect with the right tool

| Effect | Tool | Read | Starter |
|---|---|---|---|
| Value follows scroll (unfold, parallax, progress) | rAF + eased follow | `references/scroll-and-time.md` | `assets/starters/scroll-drive.ts` |
| Many small loops | one shared clock | `references/scroll-and-time.md` | `assets/starters/shared-clock.ts` |
| Illustration drawn in code, halftone, loupe | 2D canvas | `references/canvas-2d.md` | `assets/starters/plate.ts` |
| Layout changes under the reader (motion off, no WebGL) | keep the line | `references/scroll-and-time.md` | `assets/starters/keep-line.ts` |
| Page becomes a 3D sheet / camera flies | WebGL, page-as-plane | `references/webgl.md` | `assets/starters/camera-path.ts` |
| Custom shaders, generated meshes, passes | raw WebGL2 | `references/webgl.md` | `assets/starters/gl2-stage.ts` |
| Models, lights, many objects, addons | three.js | `references/webgl.md` | `assets/starters/three-stage.ts` |
| Fonts, fitted headlines, animated text | CSS + measurement | `references/type-and-fonts.md` | `scripts/font-width.mjs` |

Copy the starters you need into the project (`src/lib/…`, keeping their file names: they import
each other) and build on them — do not rewrite their lifecycle. They are type-checked (strict)
against three 0.187 / lenis 1.3, built in a Next 16 app (`next build`), and run in a browser.

### 5. Verify continuously

Read `references/qa.md`. After every merge or fix: `scripts/smoke.mjs` on all routes (motion on).
At milestones: section shots of reference and build and `scripts/compare-shots.mjs`; motion-on key
frames with `scripts/motion-shots.mjs`; then **open the images and look**, against the spec's key
frames. `scripts/states.mjs` covers motion off, reduced motion, no WebGL, deep links and switching
motion mid-page; check phone width and night theme too. Measure frame times with `scripts/perf.mjs`
on the real GPU. Exercise every interaction end to end with real wheel/pointer input.

## Non-negotiable rules

1. **One motion predicate** (`motionOn()`): every module starts only when on, and on runtime
   switch-off stops and restores the still state (no half-animated leftovers, scroll position kept).
2. **Every scene factory returns `null` on failure** (no WebGL2, shader error, texture too large)
   and the caller shows a still fallback. Never throw from setup.
3. **Draw nothing unseen**: IntersectionObserver + `document.hidden`; render on demand; an idle
   page runs zero frames.
4. **Clean up everything**: each `start()` returns `stop()` that removes listeners, observers,
   timers, rAF and GPU resources (`loseContext` / `forceContextLoss`, zero canvas sizes).
5. **DPR ≤ 2, textures ≤ min(4096, MAX_TEXTURE_SIZE)** per side; compute scale before rasterising.
6. **Server markup = still state**, so hydration never mismatches; client-only values (dates)
   replace placeholders after mount.
7. **Never guess what can be read**: library APIs from installed types/docs, reference behaviour
   from its source, module identity from its body.
8. **Pre-paint attributes only on routes that clear them** (intro covers on a 404 stay forever).
9. **No utility framework over an original stylesheet** (generated class names collide).
10. **Colour must survive the 3D pipeline**: sRGB output and textures, no tone mapping for
    page-like content; assert with a `readPixels` check.

`references/pitfalls.md` lists every failure seen so far with its fix. Skim it before starting and
whenever something behaves strangely.

## Scripts (run from the project root; they load Playwright/htmlparser2 from the project)

| Script | Purpose |
|---|---|
| `scripts/capture.mjs <origin> <outDir> <paths…>` | Save a reference site's HTML, CSS, JS (prettified), inline blocks, and its ES module tree |
| `scripts/html-to-jsx.mjs <in.html> <out.tsx> <Name>` | Captured fragment → static React component |
| `scripts/section-shots.mjs <url> <outDir> [--width] [--selector] [--motion] [--hide]` | Per-section screenshots + heights (fixed bars hidden) |
| `scripts/compare-shots.mjs <refDir> <buildDir> <outDir>` | Height table + side-by-side images |
| `scripts/smoke.mjs <base> <paths…> [--expect-404 …] [--allow …] [--state expr]` | Motion-on smoke test: errors, open requests, final state |
| `scripts/motion-shots.mjs <url> <outDir> [--intro-ms …] [--scene sel --at …] [--diff 0:0.03]` | Intro and scroll-scene key frames at rest, hand-off pixel diff, colour sample |
| `scripts/states.mjs <base> <paths…> [--toggle js] [--deep …]` | Motion on / off / reduced / no WebGL / deep links / runtime toggle report |
| `scripts/perf.mjs <url>` | Frame times on the real GPU (intro + full scroll) |
| `scripts/font-width.mjs <refUrl> <buildUrl> --fonts="--font-hed,…"` | Width ratios → `size-adjust` / `font-stretch` values |

Setup once per project: add `playwright htmlparser2 prettier` as dev dependencies with the
project's package manager, then `npx playwright install chromium`. Run the scripts from that package.

## Definition of done

- Every effect in the spec (or reference) works with motion on, and degrades to its stated still
  state with motion off, reduced motion and no WebGL.
- Smoke passes on every route; screenshot pairs reviewed at 1440 and 390 with height deltas reported.
- Each interaction exercised end to end in a production build.
- Report to the user: what matches, the numbers, each known difference and its cause, what was not verified.
