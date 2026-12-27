# Cloning a motion site from a reference

Contents: capture · map the bundle · port readable source · all-canvas originals · convert markup · plan builders ·
brief a builder · integrate · content and assets · what to tell the user

## 1. Capture (never re-type what can be copied)

`node <skill>/scripts/capture.mjs <origin> docs/research/source / /page-a/ /page-b/ /no-such-page/`

Saves each route's HTML and `<main>` fragment, same-origin CSS and JS, inline blocks, and
prettified bundles. Also capture reference screenshots now (`section-shots.mjs` at 1440 and 390,
reduced motion; then a few with `--motion`), before the site changes.

It saves same-origin files only. A site made in Webflow or a similar builder keeps its stylesheet and its
custom bundle on other hosts and much of its script inline: list every `<script src>` and stylesheet in the
HTML, and save and prettify those that are the site's own. GSAP code there reads like a spec; take eases,
durations and start/end positions from it, and write your own.
A worker started with `new Worker(new URL("x.js", import.meta.url))` is followed as well; look there when a scene is missing
from the bundle.
A small loader script may fetch the real bundle: if what was saved is only a few KB and holds no selectors of the page, read
it for the next address (or list the scripts in the browser's network requests) and save that one too.

The page may scroll inside an element, not the window: `scrollY` stays 0, and `settle`, `wheelThrough` and
`section-shots.mjs` see a page one screen tall. Look for an `overflow: auto` wrapper first; then drive it with
`page.mouse.wheel` and read that element's `scrollTop`. In your own build prefer the window.

A page with video or trackers may never fire `load`: use `domcontentloaded` and a wait. Split a long capture into two
ranges in parallel; more at once starves the page's own animation and the frames lie.

The scripts wait a fixed time after load. If an opening runs longer, wait for its end state before the first shot.
A cookie card is the user's to answer: hide it with injected CSS, do not press it.

Pages that settle on sections pull small steps back. Capture in steps of most of a window (700 px at 900) and
check that the saved offsets differ.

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

## 2b. Port readable source instead of rewriting it

When the original ships unminified ES modules (`<script type="module" src="js/main.js">` and a
readable `js/` tree), porting them beats re-implementing from screenshots: behaviour then matches
by construction. `capture.mjs` follows every relative `import` and saves the tree under `modules/`.

- Copy the tree into `src/engine/` almost unchanged and set `"allowJs": true`. Edit only what must
  change: asset paths (prefix the app's base path), the content data module, and the hooks below.
- A library the original loads as a global (`<script src="gsap.min.js">`) comes from npm instead.
  One `engine/globals.js` sets it (`import { gsap } from "gsap"; window.gsap = gsap;`) and every
  entry imports it first, so the modules keep reading `gsap` as a global.
- One entry per page (`entry-main.js`: `import "./globals.js"; import "./main.js";`). The route
  renders the original markup and loads its entry with a dynamic `import()` in an effect, only when
  motion is on. With motion off nothing is imported and the still CSS shows the page.
- A multi-page original (each page a full document): keep plain `<a>` links between pages and port
  its page-transition head script into the pre-paint script, rather than turning it into
  client-side routing that the modules were never written for.
- Add small hooks where shared UI must follow the module's state: e.g. set `html[data-view]`,
  `html[data-case]` or clear `html[data-loading]` where the module switches view, opens a case or
  ends the preloader, so a shared bar can hide (`hideWhile`) without knowing the module.
- Bare imports (`three`, `lenis`) that `capture.mjs` lists become npm dependencies at the version
  the original used, or the current one if its API is unchanged (check the types).

## 2c. When the page is one canvas and nothing can be ported

A site from a studio's own engine has almost no DOM, no readable modules and shaders you may not copy.
Then the screenshots are the spec, and the scenes are built from your own code.

- Capture densely before coding: step the real wheel through the whole page and save one frame per
  step, named by offset, at 1440 and at 390; then make contact sheets. Do the same for each
  interaction (before, during a hold, after). Work from these, not from memory.
- `scrollTo` often does nothing on such sites; use `page.mouse.wheel`, and check that consecutive shots
  differ. Repeated identical frames mean the capture went stale, not that the page is still.
- Note the ratio between wheel units and page travel. A lower ratio in your build makes the story feel
  slow even when each scene matches.
- List every scene with what moves by itself, what follows the scroll and what follows the pointer.
- An age gate, cookie wall or form is the user's to answer: ask before pressing anything.
- Give your build a URL that opens at a moment (`gated-stories.md`), so every comparison is one page load.
- Compare your build at the same moment of the story, not at the same pixel offset. After the first
  pass, crop to details (faces, hands, line weight): whole-page sheets hide what looks wrong.

When the original is a game or a world to walk through:

- It may ignore Playwright's synthetic taps and clicks. Try Enter, then touches sent over the DevTools protocol
  (`Input.dispatchTouchEvent`) before deciding that a capture is impossible.
- Look for its own map or teleport and photograph each place from there; driving by timed keys does not repeat. Then record what
  each kind of place *does*, and build one of each kind.
- Read its help panel first: it lists the controls to compare. Anything that writes to a server others see stays untouched.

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

## 7. Content and licensed assets

Copy layout, code and motion; never the original's own content or licensed files. When the clone
will be published (with a visible "clone of" credit), replace each of these:

| Original | Replacement |
|---|---|
| Licensed fonts | Free near-matches (`@fontsource`); measure widths with font-width.mjs |
| Headlines, claims, jokes, captions | Your own, not theirs with the noun changed. Before committing, print the reference's text beside yours and rewrite every line that has its shape. Match the length, so the layout still compares |
| Names, bio, client work, photos | The user's own content: their projects, name, city, clock time zone |
| Work pictures and covers | Screenshots of the user's own pages, cut by a script to the original's sizes and formats (avif/webp at the exact pixel sizes the modules expect); no cover shared by two slides |
| Displacement / noise textures | Generated tiling value noise (a few octaves), written as jpg |
| UI sounds | A short synthesized click written as wav |
| 3D models and scans | Your own, made in code (`figures-in-code.md`), or freely licensed ones |
| Photographs or renders of a building, rooms, plants | A set of your own from one Blender kit, same cameras and light as the originals (`figures-in-code.md`) |
| Rendered backdrops and illustrations | Your own Blender render from a script (`figures-in-code.md`) |
| Music and ambience | Synthesised: live with Web Audio (`apps/inkwell/src/engine/sound.ts`) or rendered to loops by a script (`apps/thread/scripts/music.mjs`); start only after a click |
| Monogram or logo glyph | The outline of a letter from an OFL font via `opentype.js` (`font.getPath`), centred and scaled to the original's size; flip y for 3D (see pitfalls) |

Keep these generators in `scripts/` (one for media cut from screenshots and clips, one for the
generated assets) so the media can be rebuilt.

## 8. What to tell the user

A cloned third-party site with the original's content is for learning or internal reference only;
do not publish it. Publish only with content replaced as in section 7 and the original credited.
List known differences honestly (substitute fonts, server features that need the host such as
geolocation headers, effects not ported), and list any personal text you wrote for the user to check.
