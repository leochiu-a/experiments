# One canvas behind the page

Contents: when · the contract · a glyph as sixteen greys · pictures that come in · stirred by the pointer ·
the wipe on top · touch, no WebGL, motion off · checks

One fixed WebGL2 canvas under a transparent page draws the ground, wide backdrops and every picture in
place of its `<img>`. One shader language then covers the opening, the page change, hover and reveals, which
is what makes a studio site feel like one thing. Evidence: `apps/flapjack/src/engine/gl/`.

Use it when most pictures react. For one or two reacting pictures, lay a plane over each
(`pictures-in-motion.md`). For a canvas that holds a landscape of its own and not the page's pictures, `one-sky.md`.

## The contract

- Markup: `[data-pic]` around a real `<img>`; `[data-backdrop]` for full-width ones. The script reads each
  box with `getBoundingClientRect()` every frame it draws, so layout, sticky, Flip and drags need no wiring.
  Whatever moves a box without scrolling must call `wake()`.
- `html[data-gl] [data-pic] img { opacity: 0 }`: the attribute is set only once the canvas works and is taken
  away on context loss, so failure shows the page as written. The page itself must have no background then; the
  shader draws it from the theme's CSS variables.
- The canvas belongs to the visit, not to a page: `watch(page)` takes a page's pictures on and returns
  `stop`, which also frees their textures. Drop a decode that finishes after its page has gone.
- Upload at most one picture a frame. Sleep unless something scrolls, tweens, films or is stirred.
- A moving picture without a video file: draw a small shader scene to a texture once a frame and use it as
  any other picture; save a still of it from the same shader for the `<img>`.

## A glyph as sixteen greys

Cut a cell in 4 × 4 squares and give each a number from 0 to 15. A square is lit when its number is below the
tone. Order the numbers so that some tone in the middle draws your letter or mark: dithering then *is* the logo.

- `lit(position, cell, tone)` is the only primitive. Shading, a reveal (`tone` rises), a wipe and a hover are
  the same call with a different tone; the cell size is the art direction (8 px for pictures, 16 for a wipe, 160
  for the opening, animated down).
- Snap the picture's sampling to the cell and read a high mip there, or each square gets a different colour.
- Add coarse noise per cell to the tone of a reveal, so its edge is ragged and not a straight front.
- Anchor cells to the page (add the scroll), not to the window, or the pattern swims over the content.
- Keep a square a whole number of device pixels.

## Pictures that come in

Three steps on one 0..1 value, overlapping: flat grey squares, a coarse dithered version in colour, the picture.
Press and hold runs it backwards in a radius around the pointer. A "ghost" that stays grey until it is pointed at is
the same shader with one more mix.

## Stirred by the pointer

No simulation is needed: a grid of velocities every ~36 px kept in a `Float32Array`, added to around the pointer
on `pointermove` and multiplied down each frame, uploaded as a small RG16F texture (`gl/field.ts`). Pictures shift
their coordinates by it and lose tone where it is strong. When its largest value is near zero, clear it and sleep.

## The wipe on top

The opening and page changes need a second canvas above everything (the one behind cannot cover text), shown only
while it plays. Leave: raise the tone to full, change the route, scroll to the top without easing, then lower it.
Set the theme of the new page while it is covered.

## Touch, no WebGL, motion off

- Touch scrolling is composited apart from script, so a canvas trails the page by a frame. There, draw a picture only
  for its reveal, then mark it settled and show the `<img>`.
- No WebGL or motion off: never set `data-gl`; nothing else is needed.

## Checks

Screenshots half-way through a reveal and a wipe; light text over a backdrop at its brightest moment, not its
first; leaving pages ten times without a growing texture count.
