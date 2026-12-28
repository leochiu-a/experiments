---
name: motion-site
description: Build or clone motion-heavy websites at production quality — scroll-driven animation, smooth scroll (Lenis), WebGL scenes (raw WebGL2 or three.js), stories in 3D panels, press-and-hold stories, comics to page through, ink-drawn 3D, scenes woven from bars, water holding text, burning paintings, small worlds to drive in, drawn characters, agency and company sites, skies behind a site, launches told by one 3D object or machine, 3D catalogues, dithered pictures, place and personal sites, films that turn into scans, DOM-to-3D page transitions, picture archives that regroup, 3D toys, with motion-off/reduced-motion fallbacks and screenshot-verified fidelity. Use when the user asks to build, clone, recreate or improve an animated / immersive / "award-site" style website or section; mentions three.js, WebGL, shaders, GSAP-like scroll effects, Lenis, parallax, page transitions, canvas illustration, or wants a site to match a reference site's motion; or when such work keeps coming out different from what they imagined.
---

# Motion site

Decide the motion precisely before coding, build on what exists, give every effect a still fallback,
and prove the result with screenshots and numbers.

## Start here: what does the user want to make?

Find the closest row, read its references, start from its starters and open the app that already does
it. Mix rows when a site needs more than one. The apps are in the experiments repository this skill
lives in; without it, the references stand on their own. If a copy of this skill is also installed for the user
(`~/.claude/skills/motion-site`), it may be older: read the repository's. If the request is too open to pick a row,
offer two or three rows as concepts. Work without a reference starts at `references/original-work.md` whatever the row.

| What they want to make | Feel · main interaction | Read (`references/`) | Start from (`assets/starters/`) | Closest app |
|---|---|---|---|---|
| A story or campaign told scene by scene in 3D that looks drawn | Drawn, dramatic · scroll, press and hold | `scrolling-worlds.md`, `ink-drawing.md`, `figures-in-code.md`, `webgl.md` (interaction) | `scrolling-worlds.ts`, `three-stage.ts`, `cloth.ts` | `apps/inkwell` |
| A comic, picture book or zine read page by page | Funny, inked, alive · chapters are covers on a shelf, pages turn by wheel, drag or keys, a press brings a panel close | `drawn-comics.md`, `flat-figures.md`, `canvas-2d.md` | `pre-paint.ts`; for the rest start from the app's `art/` and `engine/` | `apps/snout` (`art/pen.ts`, `art/pages.ts`, `engine/reader.ts`, `shelf.ts`, `passage.ts`) |
| A manifesto, launch or campaign played like a film | Bold, surreal · a gesture opens it, the wheel moves time, holds end a scene; the page itself never scrolls | `gated-stories.md`, `figures-in-code.md`, `type-and-fonts.md` (type in the scene), `webgl.md` | `three-stage.ts` | `apps/spare` (`engine/main.ts`, `stage.ts`, `words.ts`, `acts/`) |
| One continuous journey through 3D places | Atmospheric, cinematic · scroll moves the camera | `webgl.md` (cameras, post pass), `scroll-and-time.md` | `three-stage.ts`, `camera-path.ts` | `apps/thread` (`engine/story-timeline.ts`, `fog.ts`, `resolution.ts`) |
| A product launch: one object staged through a long scroll | Confident, funny, polished · the object leaves the table, is held, wrapped, worn, tested; controls that act on it | `one-object-story.md`, `figures-in-code.md` (baked set), `webgl.md` (cameras, relief) | `three-stage.ts`, `smooth-scroll.ts` | `apps/orlo` (`engine/director.ts`, `story.ts`, `bench.ts`, `scripts/shoot.mjs`) |
| A tool, library, engine or device: what it can do, one ability after another | Exact, dark, playful · a machine turns out of its shell, lands in the app that runs it, shows each ability on its round glass, comes apart on paper | `one-object-story.md` (timeline of numbers, app with a hole, taking apart), `ink-drawing.md` (edges and hulls), `canvas-2d.md` | `pre-paint.ts`; built on anime.js and three.js, start from the app's `engine/` | `apps/mizzle` (`engine/poses.ts`, `machine.ts`, `faces.ts`, `main.ts`, `components/desk.tsx`) |
| Something made or poured step by step, as footage | Film-like, appetising · scroll scrubs a picture | `pictures-in-motion.md` (scrubbed clip), `scroll-and-time.md` (pinned sections) | `smooth-scroll.ts`, `scroll-drive.ts` | `apps/crumb` (`lib/sequence.ts`) |
| A maker's or brand's catalogue; any product turned by hand or recoloured | Warm, clear, tactile · pictures fly past the title, photographs wipe up over each other, filters, a page per product with a live model | `products-in-the-hand.md`, `pictures-in-motion.md` (tunnel, wipes, leaf shadows), `figures-in-code.md` (Blender) | `three-stage.ts`; the page itself is built on GSAP and Lenis, start from the app's `engine/` | `apps/umbel` (`engine/viewer.ts`, `tunnel.ts`, `home.ts`, `goo.ts`, `lib/pieces.ts`, `scripts/blender`) |
| A portfolio or gallery of work | Sleek, tactile · drag, picture transitions, a sphere of cards | `pictures-in-motion.md`, `webgl.md` (interaction) | `gl2-stage.ts`, `three-stage.ts` | `apps/orbit` (`engine/gl.js`, `gallery.js`, `orbit.js`, `project-open.js`) |
| A company or service explained by drawn characters | Sunny, funny, flat colour · a wide road lays itself down the page, figures pop up along it, cards between them | `flat-figures.md`, `scroll-and-time.md` (first screen into the page, page changes), `type-and-fonts.md` | none: built on GSAP and Lenis, start from the app's `figures/kit.ts` and `engine/` | `apps/lug` (`figures/`, `scripts/sheet.mjs`, `engine/players.ts`, `road.ts`, `use-page.ts`) |
| A person's home page: an athlete, musician, chef, a mascot | Loud, proud, one accent colour · the pointer uncovers a second portrait, the portrait shrinks among running words, a wall of kit that turns into photographs | `pictures-in-motion.md` (second picture, clip), `scroll-and-time.md` (sideways, header, ground, page changes), `type-and-fonts.md`, `figures-in-code.md` (creature) | `gl2-stage.ts`, `pre-paint.ts` | `apps/whorl` (`engine/dress.ts`, `cover.ts`, `scenes.ts`, `words.ts`, `scripts/blender`) |
| A company, service or tool explained by a filmed place; logistics, robots, buildings, software for real things | Cinematic, precise · a sunset film turns into a scan one flies through, words set letter by letter, a view from above beside the steps, a calculator, notched dark panels | `pictures-in-motion.md` (scan, from above), `figures-in-code.md` (Blender), `type-and-fonts.md`, `scroll-and-time.md` | `gl2-stage.ts`, `pre-paint.ts` | `apps/valance` (`engine/opening.ts`, `film.ts`, `glsl.ts`, `board.ts`, `lit.ts`, `scripts/blender`) |
| A company, club, group or foundation with several branches, told as one view without cuts | Vast, calm, expensive · out of the clouds, past a ship, round a globe, under leaves; each page is a mountain and one flies there | `one-sky.md`, `scroll-and-time.md` (header, page changes), `figures-in-code.md` (Blender), `type-and-fonts.md` | `pre-paint.ts`; for the rest start from the app's `engine/` | `apps/dollop` (`engine/scenes.ts`, `world.ts`, `tour.ts`, `glsl.ts`, `scripts/blender`) |
| An agency's or studio's own site | Confident, witty, one graphic idea everywhere · dithered pictures, rows of work that open in place, a header that talks, cards that dock | `canvas-behind-page.md`, `pictures-in-motion.md` (rows that open), `scroll-and-time.md` (docking cards), `type-and-fonts.md` (scramble) | none: built on GSAP and Lenis, start from the app's `engine/` | `apps/flapjack` (`engine/gl/backstage.ts`, `cases.ts`, `docks.ts`, `header.ts`, `wipe.ts`) |
| A short story, poem or essay whose own words are part of the scene | Patient, physical, witty · scroll is one natural force (a tide), text lies under it, the reader leaves marks | `original-work.md`, `scene-under-text.md`, `webgl.md`, `figures-in-code.md` (Blender) | `gl2-stage.ts`, `pre-paint.ts` | `apps/wrack` (`engine/tide.ts`, `layout.ts`, `glsl.ts`, `marks.ts`, `lib/story.ts`) |
| A year in review, a release "edition", a season or collection told in chapters | Lavish, witty · layered paintings burn into one another, torn paper with demonstrations, an index that docks | `painted-pages.md`, `figures-in-code.md` (Blender), `webgl.md`, `type-and-fonts.md` | `gl2-stage.ts`, `pre-paint.ts` | `apps/vanitas` (`engine/story.ts`, `easel.ts`, `glsl.ts`, `nav.ts`, `scripts/blender/still.py`) |
| A portfolio, brand or campaign as a small world or game | Playful, sunny · drive about, knock things over, find the work standing there; a map, small feats | `drivable-worlds.md`, `figures-in-code.md`, `webgl.md` (three.js specifics) | `pre-paint.ts`; for the world start from the app's `engine/` | `apps/float` (`engine/main.ts`, `land.ts`, `float.ts`, `camera.ts`, `controls.ts`, `look.ts`) |
| An event, course or schedule | Graphic, typographic grid · pinned scenes, pictures that ripple | `scroll-and-time.md`, `type-and-fonts.md`, `pictures-in-motion.md` | `smooth-scroll.ts`, `scroll-drive.ts` | `apps/syllabus` (`engine/story.js`, `media.js`, `preloader.js`) |
| A magazine, essay or anything on paper | Printed, playful · the page folds, tears, turns | `webgl.md` (page as a plane), `canvas-2d.md`, `type-and-fonts.md` | `gl2-stage.ts`, `plate.ts` | `apps/fold` (`components/press`) |
| A place: a hotel, residence, restaurant, resort | Calm, sunlit, expensive · an opening mask, large pictures, a stretch that scrolls sideways, day and night, a list with a page per room | `pictures-in-motion.md` (mask, cut-outs, twins), `scroll-and-time.md` (sideways, header, keyboard), `figures-in-code.md` (Blender), `type-and-fonts.md` | none: built on GSAP and Lenis, start from the app's `engine/` | `apps/eave` (`engine/curtain.ts`, `scenes.ts`, `reveal.ts`, `sway.ts`, `scripts/blender`) |
| A place or brand told in illustration | Quiet, engraved, odd · a film of the place shrinks into a drawn landscape, a moon floods the page, seasons on a knob | `woven-scenes.md`, `pictures-in-motion.md` (scrubbed clip), `scroll-and-time.md` (sideways, keyboard), `figures-in-code.md` (Blender) | none: built on GSAP and Lenis, start from the app's `engine/` | `apps/tethera` (`engine/weave.ts`, `scenes.ts`, `film.ts`, `overture.ts`, `lib/scenes.ts`) |
| An archive, collection, register or data story: many records, a few of them told in full | Quiet, bookish, then overwhelming · small pictures drift past the text, one object fills the window, a thousand gather into rings and a disc | `pictures-in-motion.md` (crowd, framed picture), `scroll-and-time.md` (texts by cue), `figures-in-code.md` (Blender), `type-and-fonts.md` | `gl2-stage.ts`, `pre-paint.ts` | `apps/lent` (`engine/crowd.ts`, `sprites.ts`, `scenes.ts`, `cues.ts`, `scripts/blender`) |
| A map, a report or story built on a place or data | Calm, precise · flat picture lifts into 3D and flies | `webgl.md` (page as a plane), `scroll-and-time.md`, `canvas-2d.md` | `camera-path.ts`, `gl2-stage.ts`, `scroll-drive.ts`, `keep-line.ts`, `plate.ts` | `apps/contour` (`lib/flight.ts`, `lib/terrain.ts`) |

## By effect

| Effect | Read | Starter |
|---|---|---|
| Value follows scroll (unfold, parallax, progress) | `references/scroll-and-time.md` | `assets/starters/scroll-drive.ts` |
| Many small loops on one clock | `references/scroll-and-time.md` | `assets/starters/shared-clock.ts` |
| Layout changes under the reader (motion off, no WebGL) | `references/scroll-and-time.md` | `assets/starters/keep-line.ts` |
| Many 3D scenes on one scrolling page | `references/scrolling-worlds.md` | `assets/starters/scrolling-worlds.ts` |
| Opening gesture, press and hold, scene burns or shatters into the next, glass | `references/gated-stories.md` | see `apps/spare/src/engine` |
| A place too rich to render live: a picture made in Blender with live light, clouds and pins on it | `references/figures-in-code.md` | see `apps/spare/scripts/blender`, `src/engine/acts/town.ts`, `src/components/town-map.tsx` |
| Pictures, reveals and page changes dithered with one glyph; pictures stirred by the pointer | `references/canvas-behind-page.md` | see `apps/flapjack/src/engine/gl` |
| A film that turns into wires, points or an x-ray of itself; flying on through them | `references/pictures-in-motion.md` | see `apps/valance/src/engine/opening.ts`, `scripts/blender/flight.py` |
| Hundreds or thousands of pictures that scatter, stand in groups and regroup by scroll; picking one of them | `references/pictures-in-motion.md` | see `apps/lent/src/engine/crowd.ts`, `sprites.ts` |
| A framed picture that grows to fill the window and goes back; a document that comes up and is lit at one line | `references/pictures-in-motion.md` | see `apps/lent/src/engine/scenes.ts` (`painting`, `pot`), `scripts/ledger.mjs` |
| Texts that follow each other in a pinned scene, kept readable while pictures pass | `references/scroll-and-time.md` | see `apps/lent/src/engine/cues.ts` |
| Clouds, steam or fog with things standing in it; one full-window scene dissolving into another | `references/one-sky.md` | see `apps/dollop/src/engine/world.ts` (`range`, `passing`), `glsl.ts` |
| A globe with places on it; a liquid seen from above with a wake | `references/one-sky.md` | see `apps/dollop/src/engine/glsl.ts` (`SPROUT`, `SEA`), `scripts/blender/sprout.py` |
| The camera flies from one page to the next through the same scene | `references/one-sky.md` | see `apps/dollop/src/engine/tour.ts`, `use-tour.ts` |
| Traffic, people or goods moving on a map or floor seen from above | `references/pictures-in-motion.md` | see `apps/valance/src/engine/board.ts` |
| Text set letter by letter by the scroll | `references/type-and-fonts.md` | see `apps/valance/src/engine/lit.ts` |
| Rub a picture to see another one under it | `references/pictures-in-motion.md` | see `apps/whorl/src/engine/dress.ts` |
| Loader and page change in one shape: a coil that winds over the window | `references/scroll-and-time.md` | see `apps/whorl/src/engine/cover.ts`, `src/lib/spiral.ts` |
| A marker or an oval uncovers lines of text; a fan of cards that make room | `references/type-and-fonts.md` | see `apps/whorl/src/engine/words.ts`, `scenes.ts` (`unfold`) |
| An animal or mascot photographed in many coats and places | `references/figures-in-code.md` | see `apps/whorl/scripts/blender/snail.py`, `liveries.py`, `shots.py` |
| Moving illustration in bars, dots or cells; a colour that floods the page; a jagged edge between sections | `references/woven-scenes.md` | see `apps/tethera/src/engine/weave.ts`, `src/lib/needles.ts` |
| A model turned by hand, its colour changed; measured line drawings of it | `references/products-in-the-hand.md` | see `apps/umbel/src/engine/viewer.ts`, `scripts/blender/drawings.py` |
| A title that things pass in front of; a cover that turns out to be a live scene; an object that meets DOM frames | `references/one-object-story.md` | see `apps/orlo/src/engine/director.ts`, `air.ts` |
| A real-looking set with a moving camera, cheap enough for phones | `references/figures-in-code.md` | see `apps/orlo/scripts/blender/bench.py`, `src/engine/bench.ts` |
| One picture burns into the next through its own drawing; torn paper edges; a picture that turns into a pen sketch | `references/painted-pages.md` | see `apps/vanitas/src/engine/glsl.ts` |
| A picture with depth and life of its own, in cut-out layers | `references/painted-pages.md` | see `apps/vanitas/src/engine/easel.ts`, `scripts/blender/still.py` |
| Title and contents that become the navigation; fixed words that change ink one by one; a jump across the page without scrolling past it all | `references/painted-pages.md` | see `apps/vanitas/src/engine/nav.ts`, `main.ts` |
| An object that comes apart as one scrolls | in pictures: `references/painted-pages.md`, `references/pictures-in-motion.md`; a live model: `references/one-object-story.md` | see `apps/vanitas/src/engine/works.ts`; `apps/mizzle/src/engine/main.ts` (`SLOTS`) |
| The window turns out to be a panel in an app or a screen | `references/one-object-story.md` | see `apps/mizzle/src/components/desk.tsx`, `src/engine/main.ts` (`paint`) |
| Moving diagrams on a round screen that tilts with its object; a silhouette in lines that changes shape | `references/one-object-story.md` | see `apps/mizzle/src/engine/faces.ts`, `glass.ts` |
| Water over the page: refraction, a shoreline, foam, wet ground that dries | `references/scene-under-text.md` | see `apps/wrack/src/engine/glsl.ts`, `sea.ts` |
| Headlines cut into or raised from a surface, still real text | `references/scene-under-text.md` | see `apps/wrack/src/engine/layout.ts` |
| The reader draws or leaves traces that last, by mouse, finger or keys | `references/scene-under-text.md` | see `apps/wrack/src/engine/marks.ts` |
| Sound without files, tied to what moves | `references/scene-under-text.md` | see `apps/wrack/src/engine/sound.ts`; a motor and knocks in `apps/float/src/engine/sound.ts` |
| Things that fall over, stack, roll and float; a vehicle | `references/drivable-worlds.md` | see `apps/float/src/engine/physics.ts`, `float.ts` |
| Grass, trees, a shore and a day that turns, in code | `references/drivable-worlds.md` | see `apps/float/src/engine/ground.ts`, `trees.ts`, `look.ts` |
| One finger steers in 3D; a camera that follows | `references/drivable-worlds.md` | see `apps/float/src/engine/controls.ts`, `camera.ts` |
| Buttons that stick together like drops | `references/products-in-the-hand.md` | see `apps/umbel/src/engine/goo.ts` |
| Pictures flying past the title; the shadow of leaves on the page; full-screen photographs drawn up over each other | `references/pictures-in-motion.md` | see `apps/umbel/src/engine/tunnel.ts`, `leaves.ts`, `home.ts` |
| A list whose rows open in place with their pictures | `references/pictures-in-motion.md` | see `apps/flapjack/src/engine/cases.ts` |
| Product photographs without a camera or Blender | `references/figures-in-code.md` | see `apps/flapjack/scripts/photos` |
| Photographs of buildings, rooms and plants you cannot ship | `references/figures-in-code.md` | see `apps/eave/scripts/blender/kit.py`, `apps/eave/scripts/media.mjs` |
| A shape opens onto the page (preloader) | `references/pictures-in-motion.md` | see `apps/eave/src/engine/curtain.ts` |
| Scrolling goes sideways; the header recolours over each section | `references/scroll-and-time.md` | see `apps/eave/src/engine/scenes.ts`, `chrome.ts` |
| Tab through a page whose parts come in on scroll | `references/scroll-and-time.md` | see `apps/eave/src/engine/keyboard.ts` |
| Page becomes a 3D sheet, camera flies | `references/webgl.md` | `assets/starters/camera-path.ts` |
| Custom shaders, generated meshes, passes | `references/webgl.md` | `assets/starters/gl2-stage.ts` |
| Models, lights, many objects | `references/webgl.md` | `assets/starters/three-stage.ts` |
| Ink outlines that swell and breathe on a 2D canvas; speech bubbles; the same art in fewer inks | `references/drawn-comics.md` | see `apps/snout/src/art/pen.ts`, `letters.ts` |
| Moving canvases on 3D pages or cards, cheap enough to run many | `references/drawn-comics.md` | see `apps/snout/src/engine/reader.ts` |
| A scene seen through a character's outline that opens and shuts; a curtain that waits for the next page | `references/drawn-comics.md` | see `apps/snout/src/engine/home.ts`, `passage.ts` |
| 3D that looks drawn | `references/ink-drawing.md` | see `apps/inkwell/src/engine/ink.ts`; a machine as a pencil drawing: `apps/mizzle/src/engine/machine.ts` |
| Characters in flat colour that move, instead of Rive or Lottie files; eyes that follow the pointer | `references/flat-figures.md` | see `apps/lug/src/figures/kit.ts`, `src/engine/players.ts` |
| A thick line or road drawn by scroll, crossing over itself; a band that runs behind and in front of people | `references/flat-figures.md` | see `apps/lug/src/engine/road.ts`, `src/components/home.tsx` |
| Something on the first screen that goes on into the page; one page slides over the next | `references/scroll-and-time.md` | see `apps/lug/src/styles/home.css`, `base.css`, `src/router.tsx` |
| Figures, clothes and props without model files | `references/figures-in-code.md` | `assets/starters/cloth.ts` |
| Picture transitions, ripples, swaying cut-outs, a clip scrubbed by scroll | `references/pictures-in-motion.md` | see the apps it names |
| Illustration in code, halftone, loupe | `references/canvas-2d.md` | `assets/starters/plate.ts` |
| Fonts, fitted headlines, animated text | `references/type-and-fonts.md` | `scripts/font-width.mjs` |

Copy starters into the project (keep their file names: they import each other) and build on them; do
not rewrite their lifecycle. They are type-checked (strict) against three 0.187 / lenis 1.3 and run in
a browser.

## Workflow

1. **Pin down the motion.** Skipping this is how work ends up "not what I imagined".
   - Cloning: the reference is the spec. Capture it first, following `references/clone-workflow.md`.
     Ask the user only about scope, licensed assets and anything that needs their consent.
   - Original: agree on a written spec (`references/original-work.md`, `assets/motion-spec-template.md`).
2. **Build the static page first**: accessible markup that looks right with motion off.
3. **Set up the architecture before effects**, following `references/architecture.md`: root state on
   `<html>` with the pre-paint script and motion store (`assets/starters/pre-paint.ts`,
   `motion-store.ts`), smooth scroll gated on motion (`smooth-scroll.ts`), one shared shell, and written
   ownership and contracts between modules.
4. **Build each effect** from the tables above.
5. **Verify continuously**, following `references/qa.md`: smoke test after every change, then compare
   screenshots at 1440 and 390 and **open the images and look**.
6. **Keep what you learned**: `references/growing-this-skill.md`.

`references/pitfalls.md` lists failures seen so far with their fixes. Skim it before starting and
whenever something behaves strangely.

## Non-negotiable rules

1. **One motion predicate** (`motionOn()`): every module starts only when on, and on runtime
   switch-off stops and restores the still state (no half-animated leftovers, scroll position kept).
2. **Every scene factory returns `null` on failure** and the caller shows a still fallback. Never throw
   from setup.
3. **Draw nothing unseen**: only on screen, only while the tab is visible. A page where nothing moves
   draws no frames.
4. **Clean up everything**: each `start()` returns `stop()` that removes listeners, observers, timers,
   rAF and GPU resources.
5. **DPR ≤ 2, textures ≤ min(4096, MAX_TEXTURE_SIZE)** per side.
6. **Server markup = still state**; client-only values (dates) replace placeholders after mount.
7. **Never guess what can be read**: library APIs from installed types/docs, reference behaviour from its
   source, module identity from its body.
8. **Pre-paint attributes only on routes that clear them** (intro covers on a 404 stay forever).
9. **No utility framework over an original stylesheet** (generated class names collide).
10. **Colour must match the page**: no tone mapping for page-like content; check one pixel against the
    CSS value.
11. **Ship nothing of a reference's content, media, models or licensed fonts.**

## Done means

- Every effect works with motion on and shows its still state with motion off, reduced motion and no
  WebGL.
- Smoke passes on every route; screenshots were compared at 1440 and 390; each interaction was
  exercised end to end in a production build.
- The report says what matches, the numbers, each known difference and its cause, and what was not
  verified.
