# One object, one long scroll

Contents: when to use it · the clock · where the object stands · places and the dark · a window on the scene ·
titles behind things · light without shadow maps · the parts the reader touches · checking it

For a launch or product page in which one live object goes through everything: it leaves a table, turns in the dark,
is held, wrapped, worn, tested, and lands beside the price list. The page scrolls normally. Full example: `apps/orlo`
(`engine/director.ts`, `story.ts`, `air.ts`, `bench.ts`, `saucer.ts`).

Use a scrubbed clip (`pictures-in-motion.md`) when nothing has to react and the object is hard to light live;
`gated-stories.md` when the page must not scroll; `scrolling-worlds.md` when each part has a scene of its own.

## The clock

- One number drives the pinned part: `v = scrollY / stage height`, in windows. Everything is a function of `v`, so any
  moment opens with one `scrollTo` and scrubs both ways. Only small eases (a flip on a button, a stack that grows)
  keep state.
- The words say themselves when they are there: `<Show at="22 23.65">`. One loop toggles a class; CSS brings the words
  in. The table of moments then sits beside the copy, and the timeline has no list of selectors.
- After the pinned part the page flows again. There, follow the boxes of the DOM (`getBoundingClientRect()`), not `v`.
- Write the reference's section starts down in windows before building; wheel pixels do not compare between screens.

## Where the object stands

- In the dark, place it **in pixels in front of the camera**: a table of `[v, x, y, radius, turns]`, x and y as shares of
  the window. It then meets frames, titles and hands that CSS lays out, on any screen. Phones get their own table.
- On the set it lies in world space. To pass from one to the other, take the pose on the set into camera space and mix
  the two there; the camera may move meanwhile.
- One outline (`engine/profile.ts`) makes the mesh, its own shadow and the file to download.

## Places and the dark

- One set, many shots: a table of camera keys with a held stretch for each part. Bake its light and move only the camera
  (`figures-in-code.md`, a set with its light baked).
- Going to the dark is a uniform that fades the set into the backdrop's own colour, not a second scene.
- Looks are uniforms too: heat colours from height and a mask, grey, a coloured edge. Set each one from `v` for the
  whole story. One that is only set inside its part stays on when somebody jumps past it.

## A window on the scene

A cover or card that turns out to be live: draw the set with `scissor` and a view offset at the DOM frame's box, lay the
cover's type over it in HTML, then let the frame grow to the window while the camera goes on.

## Titles behind things

- A title the object passes in front of has to be in the canvas: draw the word once to a 2D canvas, use it as a plane
  under the object, and keep the real heading in the DOM for readers.
- In photographs the same trick needs two layers: render the scene, then its front things alone on a transparent film.
  Order: picture, `<h3>`, front layer. Both picture layers drift together inside the card while the title stands still.

## Light without shadow maps

For round or flat objects, formulas are sharper and cheaper than a map and never shimmer:

- On itself: follow the ray to the sun up to the height of the rim and ask whether it is still inside.
- On the set: put a few discs where the object is; for a point, meet the ray to the sun with each disc. Soften with
  distance, and add a dark contact ring that fades as the object lifts.

## The parts the reader touches

- The pinned parts lie over each other for the whole story, and the last one takes every click.
  `pointer-events: none` on each part, `auto` on what stands in it. Click every control with the real mouse at its moment:
  a screenshot looks right either way.
- A link to a pinned part jumps to the top of the pin. Keep `id → v` in one table; the menu uses it, and so does the
  first frame when the page opens with a hash.
- Give each control something the object does (write on its foot and turn it over, stack three) and a plain DOM
  control behind it: input, button, radio, range.

## Checking it

- A sheet of ~30 moments at 1440 and at 390, same `v` for reference and build, three pages in parallel: under 20 s.
- With motion off nothing is pinned and the 3D library is not even loaded (`import()` it after asking). The stills behind
  each part are taken by the page itself with everything but the canvas hidden (`apps/orlo/scripts/shoot.mjs`).
