# Architecture of a motion site

Contents: state on `<html>` · motion gating · islands and ownership · events between modules ·
lifecycle contract · scene code and the Worker · routes, intros and 404 · styles · client navigation that keeps state

## State lives on `<html>`, set before first paint

Every global switch is a `data-*` attribute on `<html>`, plus CSS custom properties for numbers:
`data-motion="off"`, `data-edition="night"`, `data-intro` (intro running), `data-turning` (a page
change in flight), `--dot-pitch: 6`. Reasons:

- CSS reacts with no JS: `html[data-edition=night] { --paper: #141312 }`, `html[data-motion=off] .x { animation: none }`.
- Imperative scene code (WebGL, canvas) reads the same truth as React: `root.getAttribute(...)`.
- An inline script in `<head>` applies saved choices before the first paint, so nothing flashes.
  Use `assets/starters/pre-paint.ts` (`prePaintScript`, no `"use client"` so the server layout can
  call it) with `assets/starters/motion-store.ts` (client). Add `suppressHydrationWarning` to `<html>`.
  Never put a function the server must call in a `"use client"` module: `next build` fails at
  prerender ("Attempted to call … from the server").

Whoever changes an attribute dispatches one event on `<html>` (`site:state`). Components subscribe
through `useSyncExternalStore` (`useMotion()`), imperative code through `addEventListener`.

## Motion gating: one predicate, honoured everywhere

`motionOn() = data-motion !== "off" && !matchMedia("(prefers-reduced-motion: reduce)").matches`.

Every animated module must:

1. Start only when `motionOn()`.
2. Stop **and restore the still state** when motion turns off at runtime (not only at load):
   cancel rAF, disconnect observers, remove inline transforms/filters, show all text, hide
   motion-only spacers (and compensate scroll so the reader keeps their line).
3. Rebuild when motion turns back on.

In React: `const motion = useMotion(); useEffect(() => { if (!motion) return; const stop = start(); return stop; }, [motion])`.
The still state must be the server-rendered markup, so hydration never mismatches.

## Islands and ownership

- Pages are server components holding static markup. Each behaviour is a small client island, or
  one imperative module mounted once that finds its elements by `data-*` attribute.
- Global behaviours (smooth scroll, intro, scroll-driven arrivals, page-change controller) are
  mounted **once** in the shared layout component. Page islands never mount them.
- Write an ownership table before building in parallel: each module (and each line range of a
  reference bundle) has exactly one owner. Overlaps found late cost a full re-port.

## Events between modules

Modules talk through DOM events on `<html>` with an element in `detail`, never through imports of
each other's internals:

| Event | Meaning | Typical listeners |
|---|---|---|
| `site:state` | a root attribute changed | everything gated on motion/theme |
| `site:page` (detail: section) | the section being read changed | nav bar, progress, title |
| `site:landed` | a programmatic glide arrived | code waiting to act after navigation |
| `site:plating` (detail: container) | "draw pictures inside this now" (before a snapshot) | canvas/halftone renderers |

Before taking a DOM snapshot (to texture it), dispatch the "draw now" event so lazy canvases are
painted. Hand-off between modules that must share live state (a game the 3D view plays) is a typed
function contract written down before either side is built, e.g.
`open(game: Game, host: HTMLElement, onClose: () => void): (() => void) | null` — returns a close
function, or `null` for "cannot draw here" so the caller shows a message.

## Lifecycle contract (every scene, every island)

- `start(...)` returns `stop()`; `stop()` removes every listener, observer, timer, rAF and GPU
  resource it created. Test by toggling motion off/on 3× and watching for duplicated effects.
- Scene factories return `null` when they cannot run (no WebGL2, shader failure, too-large
  texture). The caller always has a still fallback. Never throw out of setup.
- Pause when unseen: `IntersectionObserver` for "on screen", `document.hidden` for tab visibility.
- Free big canvases explicitly (`canvas.width = canvas.height = 0`); call `loseContext()` on
  destroy. Mobile Safari keeps few WebGL contexts; leaking one breaks the next scene.

## Scene code and the Worker

`import("@/engine/main")` inside an effect never runs on the server and is packed for it all the same. On Cloudflare every app of
this repository shares one Worker, limited to 64 MiB before compression; with 24 apps it holds 39 MB. An app costs about
0.8 MB for its server runtime before its own code, and a scene with three.js in it 1 to 2 MB more. Start the effect with
`if (import.meta.env.SSR) return;`: the build drops the import. The line must stand in the
same function as the `import()`: a guard inside a shared hook that is handed the function drops nothing (1.4 MB in `apps/snout`). Measure after adding an app:
`find apps/site/.cloudflare/output/v1/workers/default/bundle -type f -exec cat {} + | wc -c`.

## Routes, intros and the 404 page

- If every route shows the same continuous document (a "roll"), render all sections on every route
  and pass the requested one (`<main data-at="/work/">`). An inline script right after `<main>`
  scrolls there before paint; the client then holds the position until fonts settle.
- An intro (cover, opening animation) is decided by the pre-paint script, which must know which
  routes have the component that ends it. A 404, or any route without that component, must never
  get the intro attributes, or its screen stays covered. Pass the intro route list to `prePaintScript`.
  Deep links (`/#section`) get no intro either; the script checks `location.hash`.
- The 404 page is a real designed page: capture and build it. In Next.js, `app/not-found.tsx`
  serves every unknown path with status 404; a special path that the design sends visitors to
  (e.g. `/the-last-copy/`) can simply be an unknown path, so it needs no route of its own.
- Shared chrome (nav bar) needs an "off the roll" state for such pages (`at={null}`), not a fake
  "page 1".

## Styles

- Cloning: use the original stylesheet verbatim as a global CSS file and keep every class name and
  data attribute. Exact by construction; no re-measuring computed styles.
- Do **not** load Tailwind utilities alongside an original stylesheet: Tailwind scans the markup and
  generates utilities for class names the original happens to use (`.contents{display:contents}`,
  `.hidden`, `.grid`, `.container`), which silently override it. Import nothing from Tailwind, or
  only `theme` with `@source none`. Put clone-specific adjustments in a separate small CSS file.
- Original work: design tokens as CSS custom properties on `:root`, read by scene code with
  `getComputedStyle(document.documentElement).getPropertyValue("--paper")`, so 3D and DOM share
  one palette and the night theme changes both.

## Client navigation that keeps in-memory state

When an effect hands something to the next page (a canvas snapshot thrown into a basket on the
404), navigate client-side (`router.push`) — a full load (`location.href`) drops the hand-off. Keep
the fallback path working too: after a hard reload the receiving page shows its default state.

Code in the root that needs the new page's elements must be told by the page: a hook in each page's own effect
(`useArrival` in `apps/dollop/src/engine/use-tour.ts`). `useLocation` changes before the old page has left the document.
