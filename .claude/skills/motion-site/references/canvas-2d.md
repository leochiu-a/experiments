# 2D canvas pictures (procedural illustration, halftone, loupe)

Use 2D canvas for illustrations drawn in code: cheaper than WebGL, no context limits, prints into
DOM snapshots for free. The Fold drew all 14 of its pictures this way.

## Component contract

`<Picture scene="name" duo="cyan" pitch={6} loop={6} label="…" />` renders one
`<canvas data-picture="name" role="img" aria-label="…">`. Page code never passes more than this;
behaviours (loop, scroll pose, pointer lean) are chosen by scene name inside the renderer. This
keeps page markup static and lets one builder own all drawing.

## Plating (draw only what can be seen)

- `IntersectionObserver` with `rootMargin: "150% 0px"`: draw when within 1.5 viewports, free
  (`width = height = 0`) when farther. Redraw on resize (`ResizeObserver`), on theme/state change,
  once `document.fonts.ready` resolves, and on the "draw now" event whose `detail` contains the canvas.
- Backing store: CSS size × `min(2, devicePixelRatio)`.
- Expose `plate(canvas)`, `unplate(canvas)`, `pose(canvas, { turn, open, tilt, seed })` so other
  modules (snapshots, page turns) can draw pictures outside React.

## Scene functions

`paint(ctx, w, h, pose)` draws in normalised coordinates (0..1 of the shorter side) so one scene
works at any size. A pose is a few numbers (`turn`, `open`, `tilt`, `seed`): the still frame is
`pose = REST`; loops vary `open` from 0 to 1 over the period; scroll drives `open`; pointer drives
`tilt`. Seeded randomness (mulberry32 from `seed`) keeps a scene identical across redraws.

## Halftone screen

Draw the scene in greyscale (and one spot colour channel) to an offscreen canvas at low resolution,
then for each screen cell: sample luminance, draw a dot of radius `pitch/2 × sqrt(1 − L)` (area
proportional to ink), black screen at 45°, colour screen at 75°. Combine inks with
`globalCompositeOperation = "multiply"` (overprint). Dot gain: grow radii by ~8% in the midtones.
Colours from CSS variables (`--ink-soft`, `--cyan`, …) so the night theme repaints correctly.

## Loupe

On pointer hover (not touch), draw a circular lens that re-screens the area under the pointer at
half pitch with a ring in `--ink`. When a WebGL canvas covers the page (an intro), redirect the
loupe's pointer mapping through it (a `setLoupeRedirect({ element, onPage(x, y) })` hook).

## Pitfalls

- Fonts in canvas: wait for `document.fonts.ready` (or `document.fonts.load("700 12px Face")`) before
  drawing text, then redraw; otherwise the fallback font is baked in.
- Do not read layout (`getBoundingClientRect`) inside the paint loop for every primitive; read once per frame.
- `ctx.filter` blur is slow on Safari; pre-blur into an offscreen canvas once.
