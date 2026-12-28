# Pitfalls (each one happened; symptom → cause → fix)

| Symptom | Cause | Fix |
|---|---|---|
| Contents panel opens as a thin strip; nav overlaps on phones | Tailwind generated `.contents{display:contents}` from the original's class name | Don't load Tailwind utilities with an original stylesheet |
| 404 page stays dark with a crosshair forever | Pre-paint script set intro attributes; the 404 route has no intro component to clear them | Pre-paint decides from a list of routes that have the intro, or the 404 component lifts the cover too. `smoke.mjs` reports a window of one flat colour |
| `page.goto(..., "networkidle")` times out | Error-status fetch whose body was never read stays open | Always read (`await res.json()`) or cancel the body; use `"load"` in scripts |
| Headers wrap to two lines on phones; sections taller | Substitute font 6–24% wider than the original | Measure with font-width.mjs; `font-stretch` (wdth axis) or `size-adjust` |
| Builder ported the wrong feature | Bundle range labelled by guess, not by reading its body | Identify modules by their selectors/strings/shaders |
| Two builders ported the same module | Ownership not written down before dispatch | Ownership table of files and line ranges first |
| Thrown object lost on the next page | Navigated with `location.href` (full load) | `router.push` to keep in-memory hand-off |
| Turbopack "can't resolve next" in a worktree | Symlinked `node_modules` | APFS clone (`cp -cR`) or `next dev --webpack` |
| `tsc` error `LayoutProps` not found in fresh worktree | Next's generated types missing | `next typegen` before `tsc` |
| All WebGL blank in Playwright | Headless Chromium without a GL backend | `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader` |
| Scroll effect never triggers in tests | `scrollTo` jumps; the effect waits for wheel input/rest via Lenis | Drive with `page.mouse.wheel` and wait for rest |
| Hydration mismatch on dates | "Today" computed during render | Stable server placeholder; replace after mount |
| Lint errors on every `<a>` in converted pages | `@next/next/no-html-link-for-pages` | Turn the rule off project-wide when a client router intercepts plain anchors; no per-file disables |
| Page colours shift inside the 3D scene | Tone mapping / linear textures in three.js | `SRGBColorSpace` output and textures, `NoToneMapping`, unlit material |
| Text on a tilted plane is mush | No mipmaps/anisotropy on the page texture | Mipmaps + anisotropy ≤ 8 |
| Next scene fails on iPhone after several page visits | WebGL contexts leaked | `loseContext()` / `forceContextLoss()` on destroy |
| Motion switch off leaves half-animated state | Module only checked motion at load | Every module stops and restores its still state on `site:state` |
| Picture drawn in the fallback font | Canvas painted before its face loaded; canvas text never triggers a download | `document.fonts.load(face)` for each canvas face, then redraw (plate.ts) |
| Black canvas, no error | Shader compile failure not logged | Log `getShaderInfoLog` with numbered source; return null |
| Scroll-mapped animation jumps on mobile when toolbar hides | Heights in `vh` | `lvh` for scene heights |
| `next build` fails: "Attempted to call prePaintScript() from the server" | Server layout imports from a `"use client"` module | Keep server-called code in a module without the directive (`pre-paint.ts`) |
| Intro cover on a deep link (`/#section`) | Pre-paint ran before the hash jump, saw scrollY 0 | Skip the intro when `location.hash` is set |
| Scene replays its last stretch when scrolled back into view | Eased value froze when the element left view mid-ease | Snap to the target when leaving view (scroll-drive does) |
| Hand-off "at the hold" is a few % of pixels off | Duplicated camera keys still drift in Catmull-Rom | Clamp the parameter: `held(p, start, end)` |
| Canvas never hands back to the DOM at the end of a scene | Swap at p = 0.999; sub-pixel layout stops at 0.9993 | Swap inside the hold (0.02 / 0.98) |
| No scene after motion off → on | Same canvas reused after `loseContext()` | New canvas per start (gl2-stage creates its own) |
| Straight seams in a procedural hillshade | Value noise | Gradient noise (`simplex-noise`) |
| Screenshots of a scene mid-ease, or "at rest" while still moving | Fixed waits; SwiftShader frames longer than the wait | Wait for the eased value to hold for time **and** frames (`waitForStill`) |
| Build looks unstyled, all assets 404 or 500, right after a rebuild | The preview server still holds the old list of files | Restart the preview after every build, before judging a screenshot |
| Preview pane shows the wrong project | Desktop preview reads only the workspace root's launch.json | Add a named entry there for the subfolder project |
| Hydration error on the inline pre-paint script | Script built with `fn.toString()`: the bundler emits different source on server and client | Render it once on the server with the framework's once-only inline script (TanStack `ScriptOnce`) |
| React error #419 on every page, prerendered HTML has an empty `<template>` instead of the page | A module on the server starts a timer while it loads; Workers forbid that. GSAP does when plugins or eases are registered | Register inside `if (typeof document !== "undefined")`; search the build log for "Error in renderToReadableStream" |
| Hydration error on a clock or counter | `{place}_{time}` in JSX is several text nodes | One template string (`{`${place}_${time}`}`) plus `suppressHydrationWarning` |
| Canvas title drawn lowercase, letters misplaced | Letters taken from `textContent`, which ignores CSS `text-transform` | Apply the computed `textTransform` before `fillText` |
| 3D letter renders upside down | Font paths are y-down; three.js shapes are y-up | Negate y on the path commands before building the shape |
| Every page link costs a 307 | Prerendered `/profile` is written as `profile/index.html` | Link (and prefetch) the trailing-slash URL |
| Opening waits for ever, or only a timeout ends it | A callback inside `Promise.all` returned a GSAP tween. Tweens are thenable, and one that is overwritten never resolves | Return nothing from the callback (braces round the call); wrap waits as `new Promise(done => gsap.delayedCall(s, done))` |
| Hydration error: a "next" link differs between server and client | Item found with `list.indexOf(item)`; the router hands the client a serialised copy, so the index is −1 | Look it up by its id or slug |
| Page cannot scroll with motion off | Module moves a `position: fixed` page and sets `body` height itself | Still CSS: `position: relative` on that page |
| Shared bottom bar covers the clone's own bottom-centre UI | Fixed offset for every page | Per-page CSS variable for the bar's offset; check every page at 1440 and 390 |
| Skill script "Cannot find playwright" at a pnpm repo root | pnpm installs into each package, not the root | Run from the package that depends on Playwright |
| Caption never appears, though its section is on screen | An element fully clipped with `clip-path` never intersects for `IntersectionObserver` | Observe the wrapper, clip a child |
| Still page scrolls sideways on phones | A grid's automatic column grows to the picture's natural width | `grid-template-columns: minmax(0, 1fr)` |
| A model has a few spikes through it | Quantised value 32768 wraps to −32768 in an `Int16Array` | Clamp to ±32767 |
| Cloth or a generated tube is black | Winding reversed, so normals point inwards | Flip the triangles (`cloth.ts` does for tubes) |
| Straight seam in a ring or radial effect | `atan` jumps at ±π, or the drawn arc starts with full strength | Measure the angle from the arc's start and fade both ends |
| Labels unreadable for a moment while the scene changes | The dark/light switch is tied to the act, not to what is on screen | Switch on the value that changes the picture; check a screenshot half-way |
| Fixed controls "not visible" to Playwright | A zero-size wrapper around fixed children | Wait with `state: "attached"`, or for the child |
| Outlined or gradient-filled text disappears | `text-shadow` is painted over a background clipped to the text | `text-shadow: none` on that element |
| Button in a pinned story looks right but cannot be clicked | A later part, still empty, lies over it | `one-object-story.md`: `pointer-events: none` on the parts |
| Pale or dark fringe round a cut-out uploaded from an `ImageBitmap` | WebGL ignores `UNPACK_PREMULTIPLY_ALPHA_WEBGL` and `UNPACK_FLIP_Y_WEBGL` for bitmaps | `createImageBitmap(blob, { premultiplyAlpha: "premultiply" })`; `"none"` for data maps |
| Steps on a height or shadow map loaded from a file | Lossy WebP | Save data maps lossless; only colour may be lossy |
| Hairline along the border of a picture placed in a shader, or along a cell of noise | Texture sampled behind a branch or at a jumping coordinate: its derivatives are wrong there, so a tiny mip is read | Sample first, then mask; `textureLod(…, 0.0)` where the coordinate jumps |
| One-pixel columns or specks that come and go in a procedural scene | `pow()` of a number a hair under zero is NaN (`0.5 + 0.5 * cos(x)` near −1) | `pow(max(0.0, …), n)` |
| Faint marks or a line across a scene when the page is reloaded half-way down | The first `requestAnimationFrame` time can lie before the `performance.now()` that started the clock: `dt` is negative and decay adds | Clamp `dt` at both ends |
| Shader stops compiling after a rename or a comment | A reserved word (`cast`, `input`, `filter`, `half`) or a backtick inside the template string | Rename; no backticks in GLSL comments |
| Tab jumps to the last scene and gives the ending away | A button in a later part of a pinned story can be focused from the start | `tabIndex = -1` until its moment |
| `states.mjs` reports `data-loading` and y 0 for a heavy scene | SwiftShader takes seconds to compile it | `--ready '!("loading" in document.documentElement.dataset)'` |
| Phone screenshot shows the fixed bar cut off at the right, though `scrollWidth - innerWidth` is 0 | Something sticks out, and the mobile viewport grew to fit it, `innerWidth` too | Compare `innerWidth` with the width you asked for; `overflow-x: clip` on the page's wrapper keeps `sticky` working |
| Console shows an error on machines without WebGL although the fallback works | `new THREE.WebGLRenderer()` logs before it throws | Make the context yourself (`canvas.getContext("webgl2", { antialias: true })`), return null without it, and pass `{ canvas, context }`; a separate test canvas leaves a second context open |
| Scroll stalls once at every new scene | All its textures are uploaded in one frame | One upload per animation frame (`painted-pages.md`) |
| "Feedback loop formed between Framebuffer and active Texture" while warming up programs | A freshly made target is still bound to the unit the samplers read | Bind a harmless texture to every unit first |
| Page stays behind its loader for ever when a script fails | Only the script lifts the cover | A timer in the pre-paint script lifts it and turns motion off |
| A gap between two sections shows the wrong picture | The last child's bottom margin collapsed out of its section | `display: flow-root` on sections whose place is measured |
| Worker bundle grows by megabytes, though the scene only runs in the browser | A dynamic `import()` in an effect is still packed for the server | `if (import.meta.env.SSR) return;` before it (`architecture.md`) |
| All values from a table or field are zero in one module and right in another | It is filled by whoever needs it first, and another module read it before | Fill it inside the function that reads it |
| A line that should draw itself, or a dash cover, jumps from nothing to whole | GSAP rounds a dash offset to whole pixels while it moves, and with `pathLength={1}` the way is one pixel long | `pathLength={1000}` and offsets in thousandths |
| A dot stands where a line is still to be drawn | Round caps show on a dash of no length | Start 5% before the beginning: gap 1200, offset 1050 for a length of 1000 |
| `readable.mjs` calls words on a curve hard to read | It measures boxes, and letters of a `textPath` have turned ones that take in the ground beside the band | Judge those by eye and leave them out with `--skip` |
| `TypeError: … reading 'end'` in `ScrollTrigger.refresh` | Seen with some thirty one-shot triggers inside `gsap.matchMedia`; probably one removed itself during the refresh | `IntersectionObserver` for one-shot entrances |
| One notch of the wheel sometimes turns nothing on a stepped row | The threshold was tuned at a pixel ratio of 1; the same `page.mouse.wheel(0, 120)` arrived as 60 at a ratio of 2 | Threshold of about 40, and no second step until the wheel has rested; test at a ratio of 2 as well |
