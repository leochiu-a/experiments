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
10. **Value-noise terrain shows a square lattice in hillshade** with the usual smoothstep fade
    (its gradient is discontinuous at cell edges). Quintic fade fixed it. **Fix:** one line in
    `canvas-2d.md` ("procedural terrain/hillshade: quintic fade, or gradient noise").
