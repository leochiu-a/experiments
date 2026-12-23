# Scenes made of bars

Contents: when · the sprite · the shader · layers and scroll · making the sprites · edges between two colours ·
one context · checks

Animals, hills, clouds and a moon drawn in upright bars whose width is the light: an engraving that moves.
Two flat colours, no greys, any size, small files. The same works with dots or characters: only the last step
of the shader changes. Evidence: `apps/tethera/src/engine/weave.ts`, `src/lib/scenes.ts`, `scripts/sprites.mjs`.

Use it when illustration carries the site and must move by itself and with the scroll. For a still printed
picture use `canvas-2d.md`; for photographs in one glyph use `canvas-behind-page.md`.

## The sprite

- **One pixel per cell.** A walking animal is about 100 cells wide, so all its frames fit in one webp
  of 20–280 KB. Do not store the bars; draw them, and they stay sharp at every size.
- Keep **light and coverage apart** (two greyscale halves of one sheet). Alpha multiplied into the light makes a
  dark animal and an empty cell the same number, and the scene behind shows through its shadows.
- Read with `texelFetch`, never a filtered lookup: filtering blends neighbouring cells and frames.

## The shader

- `tone = clamp((light - black) / (white - black))`; the bar covers `abs(fract(x) - 0.5) < tone / 2`, softened over
  `fwidth(x)`. Treat almost-full as full, or a hairline stays between solid cells.
- Mix the light of two frames before the threshold. Twelve frames then move smoothly, because the bars change
  width in between.
- An opaque layer paints its paper colour between the bars, so it hides what is behind it. A sky layer leaves the
  gaps clear.

## Layers and scroll

A scene is a list of plain objects: sprite, place and size in percent, colours, `black`, `white`, speed or a fixed moment
in its frames. GSAP tweens those objects directly on a scrubbed timeline; the renderer reads them each frame.

- Tween `black` and `white` for the big moves. Lowering `white` floods a moon until the whole screen is its colour,
  which hides the change to the next section's ground. Raising `black` sinks a hill into the dark.
- Tie the growth of a plant to its frame (`at` from 0 to 1), not to its scale.
- A layout per width: on a phone the scene is taller than wide, so give each layer its own box there. A round
  thing stretched to the canvas becomes an egg.
- Keep text off the busy part, or give it a solid panel. Fade the scene out under a header with a CSS mask.

## Making the sprites

- Models: a Blender script lit hard from one side, rendered at the cell size with a transparent film
  (`apps/tethera/scripts/blender/flock.py`). Exaggerate the relief and the silhouette; at 100 cells a face is six
  cells wide. Look at it through the real shader, not at the render.
- Hills, water, moon and glow: a function of (x, y, time) that returns light and coverage. Make each frame a
  function of the angle `2π · frame / frames`, so the loop closes.

## Edges between two colours

Where a dark section meets a light one, a row of needles: thin triangles whose height follows a slow wave plus a
little chance, and a shorter, denser row that closes the gaps at the foot. Generate the path from a seed, on the server
too, with fewer needles on phones. The same path in an SVG data URL as `mask-image` cuts a photograph or
an opening menu (`apps/tethera/src/lib/needles.ts`).

## One context

All scenes share one WebGL context: draw one, `drawImage` it to that scene's own 2D canvas, next. Load a sheet when its
scene is a screen and a half away; draw it only on screen. With motion off draw each scene once, with grown things
grown. Without WebGL the canvases stay empty, so nothing the reader needs may be only in them.

## Checks

At 390 as well as 1440: round things are round, bars are at least 2 px wide, text over a scene is readable at its
brightest moment, half-way through a flood there is no seam to the next section.
