# Cloning a motion site from a reference

Contents: capture · map the bundle · convert markup · plan builders · brief a builder ·
integrate · what to tell the user

## 1. Capture (never re-type what can be copied)

`node <skill>/scripts/capture.mjs <origin> docs/research/source / /page-a/ /page-b/ /no-such-page/`

Saves each route's HTML and `<main>` fragment, same-origin CSS and JS, inline blocks, and
prettified bundles. Also capture reference screenshots now (`section-shots.mjs` at 1440 and 390,
reduced motion; then a few with `--motion`), before the site changes.

Check: does each route's HTML contain only its own page, with JS stitching pages together into one
scroll? Then the clone renders all pages on every route (see architecture.md, "Routes").

## 2. Map the bundle by reading it

Prettified bundle → a module map with line ranges: `name (lines a–b): what it does, which
data attributes it touches, which events it fires`. Rules learned the hard way:

- Identify a module by its body (selectors, strings, shader text, DOM it builds), never by a
  guessed meaning of its minified name or its position. One mislabelled range sent a builder to
  port a wastepaper basket as a "stone" and cost a rework.
- Search for every `data-*` attribute in the CSS and find who sets it; unexplained attributes are
  usually global state set by JS.
- Note what runs before paint (inline head scripts) separately; it is part of the design.
- Note which routes each module runs on (e.g. only the view whose `data-page` contains "Leading").

## 3. Convert markup mechanically

`node <skill>/scripts/html-to-jsx.mjs page.main.html src/components/pages/page.tsx PageName`
(needs `htmlparser2` in the project). Keeps classes, `data-*`, `aria-*`. Then replace dynamic
parts (canvases, live dates, games) with island components; leave everything else static.

## 4. Plan builders (parallel agents)

- One builder per independent area: shell (nav, smooth scroll, routing), intro/press scenes,
  picture renderer, each interactive page, each 3D scene.
- Each builder works in its own git worktree. In worktrees: give each a real `node_modules`
  (APFS clone `cp -cR` on macOS) — Turbopack cannot resolve through a symlinked `node_modules`;
  or run `next dev --webpack`. Run `next typegen` before `tsc` in a fresh worktree.
- Write the ownership table first: files and bundle line ranges per builder, no overlaps. Shared
  files (layout, global CSS, the shared page shell) belong to the lead only.
- Write cross-builder contracts before starting (function signatures, events, data attributes).

## 5. Brief a builder

Include: the spec file path, the bundle line ranges it owns, files it owns, files it must not
touch, the contracts it provides/consumes, the dev-server/lint/screenshot tips above, and how to
verify against the live reference (same Playwright script on both, compare DOM/attributes/screenshots).
Ask for a report with: files, what matches, what differs and why, what the lead must wire.

## 6. Integrate (lead)

- Merge one branch at a time; after each: `tsc --noEmit`, lint, build. Keep a checklist file
  (`docs/research/INTEGRATION.md`) of every hand-off item reported; tick items as wired.
- Builder reports are claims; check the merged result yourself (smoke + screenshots).
- Mount global modules once in the shared shell; remove temporary stand-ins builders added.
- After the last merge: run `smoke.mjs` on every route with motion on, compare screenshots at both
  widths, then exercise each interaction end to end (intro, every desk/game, the final hand-off).

## 7. What to tell the user

A cloned third-party site is for learning or internal reference only; do not publish it. List
known differences honestly (substitute fonts, server features that need the host such as
geolocation headers, effects not ported).
