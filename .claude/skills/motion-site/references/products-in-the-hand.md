# Products in the hand

A maker's site: a catalogue to filter, and a page per product where the thing itself can be turned and
recoloured. Evidence: `apps/umbel` (21 pieces of insect-sized furniture).

Contents: one model, four uses · pictures on cards · measured drawings · the turntable · paint · the catalogue ·
buttons that stick together · checks

## One model, four uses

A catalogue needs the same object as a photograph, a cut-out, a live model and a drawing. Build each product once, by a
script that takes real sizes (`apps/umbel/scripts/blender/furniture.py`: boards, posts, frames, bolts as functions,
one short builder per product), and let four small scripts use it:

| Output | Script | What matters |
|---|---|---|
| Cut-outs for cards | `cutouts.py` | same camera direction and light for all, so a grid reads as one set |
| Models for the page | `models.py` | joined to one mesh, one bevel segment, no UVs: 27–324 KB each |
| Line drawings | `drawings.py` | size and SVG paths in millimetres |
| Photographs | `scenes.py` | the pieces in a setting, with a separate module for plants and ground |

Sizes on the page come from the model's own bounds, so text, drawing and object cannot disagree. Render everything small
as one sheet before the finals. With fewer than ~5 products a freely licensed model each is less work.

## Pictures on cards

- Cut out with the shadow: a shadow-catcher floor and a transparent film. The catcher also leaves a faint veil and a hard
  edge where the picture ends. In the media script subtract the alpha found in the corners, and fade the partly
  transparent pixels towards the borders (`lift()` in `apps/umbel/scripts/media.mjs`).
- `object-fit: contain` on one card colour lets any card shape (single, wide, tall) use the same square picture.

## Measured drawings

Hidden-line drawings need no CAD: take the edges where two faces meet at an angle or a surface ends, cut them into short
steps, and keep a step when a ray from it towards the eye hits nothing (`BVHTree`). Join the steps to one path per view.
In the page: `vector-effect: non-scaling-stroke`, all views at one scale, dimensions drawn from the same JSON. The
drawings also make a good footer. Load them per product (`import.meta.glob`), not in the main bundle.

## The turntable

`apps/umbel/src/engine/viewer.ts`, on a stage that draws only on demand:

- Scale by the **diagonal** of the bounding box, not its width, or a long piece leaves the picture when turned.
- Drag changes a goal; the camera eases to it and drawing stops when it arrives. Clamp the tilt above the floor.
  `touch-action: pan-y`, so a phone can still scroll past it.
- Light: a small environment map (`RoomEnvironment`), one warm sun with a shadow, a `ShadowMaterial` floor. No tone mapping:
  the background has to be the page.
- `await renderer.compileAsync(scene, camera)` before the first frame. Without it the page stood still for 370 ms; with
  it the longest frame was 50.
- The picture says that it can be turned (a round badge that grows and fades at the first touch). The badge must be
  `pointer-events: none`: it lies exactly where people start to drag.
- Keyboard: the stage is focusable, arrow keys turn, + and − are real buttons. Without WebGL the cut-out stands there.
- The canvas reaches beyond its column for the shadow; give links that lie over it a `z-index`.

## Paint

Name one material in every model (`paint`) and tween its colour; in a model you did not make, look up the material's name after
`GLTFLoader` has loaded it, and check that its colour is not baked into a texture. Swatches are radio buttons, an own colour is
`<input type="color">`. The page's React state owns the choice, the viewer only gets `paint(hex)`.

## The catalogue

- One typed list feeds pages, filters, counts, search and prerendering.
- Filters are toggle buttons (`aria-pressed`) with a live count, and a hash (`/products/#pond`) selects one, so other pages can link
  to a filtered list. On phones they move into a dialog behind a floating button.
- `grid-auto-flow: dense` with wide and tall cards closes gaps after filtering. Give the grid a minimum height, or the
  page jumps when few remain.

## Buttons that stick together

Pills that touch like drops, and pull a neck when one is pushed away (`apps/umbel/src/engine/goo.ts`):

- Keep the pills as plain HTML. Behind the row lies one SVG path in the same colour: for each pair a neck whose waist
  narrows with the gap and is left out past ~34 px. An SVG goo filter (blur and threshold) also softens the text and
  costs more.
- Move the pills with `translate` and redraw the path in the same tween callback. Measure with `offsetLeft`, which ignores
  the translation. An elastic ease does the rest.

## Checks

Drag with a real pointer from the **middle** of the model; click everything that lies over the canvas; change the colour and
reload; filter to one and to none; open each page without WebGL.
