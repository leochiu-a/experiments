# One sky behind the whole site

Contents: when · a frame is a value · mountains in steam · one scene dissolves into the next · light above, dark below ·
a globe · liquid from above · a flight between pages · words over it · checks

For a company, club or place told as one unbroken view: out of the clouds, past a ship, round a globe, in under the leaves, and
from page to page along the same range. One fixed WebGL2 canvas in the root, transparent pages over it. Full example:
`apps/dollop` (`engine/tour.ts`, `scenes.ts`, `world.ts`, `glsl.ts`), on raw WebGL2 without three.js.

If the canvas mostly draws the page's own pictures, read `canvas-behind-page.md`; for real models in frames,
`scrolling-worlds.md`.

## A frame is a value

`scenes.ts` turns the scroll position and the measured tops of `[data-scene]` into one plain object, `Look`: what is seen, how much,
where, in which light. `world.ts` draws a `Look` and remembers nothing. So deep links, jumps, Back and scrolling up are right at once,
and the flight between pages only overrides three fields. Times and the pointer are the only other inputs.

## Mountains in steam

Real-looking depth from flat pictures; no meshes and no volume rendering in the browser:

- Render each mountain once in Blender on clear ground. Stand the cut-outs at different depths, with the same one again far off
  (pale, no colour) and close by at the edge of the window. A camera that draws back or passes sideways gives true parallax.
- Puffs: six cloud renders (light in one channel, density in alpha) as layers of a `TEXTURE_2D_ARRAY`, ~75 instances. Sort by depth and
  flush the batch whenever a cut-out has to go between; that is a handful of draw calls.
- Colour the puffs in the shader from two values, light and shade, so one set serves white steam and night.
- The foot and **the sides** of a cut-out fade in the shader. The edge of the render's ground plate shows as a ledge in the steam otherwise.
- Steam covers the window many times over: cap the ratio at 1.5. It was the whole cost here, and nothing in it is sharp.

## One scene dissolves into the next

Each full-window scene multiplies itself by `smoothstep(edge, edge + width, noise)` where the noise is the puff texture. Make `width`
wide (0.8 of the noise's range). With a narrow one the new scene arrives in hard-edged patches, like torn paper.

Let the new scene be complete before its first words are in view, or they stand on two grounds and no ink suits both.

## Light above, dark below

When pale clouds give way to dark ones, do not fade the window: a grey half-way suits neither ink. Give the sky and puffs two sets of
colours and a soft line that rides up with the page, a little above the first dark section. The words change ink with their section, the
fixed controls each by the zone under them (`scroll-and-time.md`, header).

## A globe

A full-screen shader is enough: a ray against a ball by `sqrt(1 - r²)`, turned about its axis, then two equirectangular maps from
`scripts/blender/sprout.py`, colour and slopes (east, north, shade), lit there. `textureGrad` with the seam taken out of the
derivatives, or a line runs from pole to pole. Tilt so that the pole lies on the rim: maps pinch there.
Pins are DOM labels placed by the same turn and tilt, inverted. Hide one while its box would cross a text, a control or the rim.
Let the globe come up with its headline, below it, and rise only when that has gone by.

## Liquid from above

Two or three octaves of gradient noise as a height, normals by differences, a few highlights. A hull adds two arms of foam in its own turned
coordinates, so the wake follows any heading. A dark liquid takes strong shading; for a pale one (custard, milk) lift the shadows and
tint the ship's shadow with the liquid, or it looks dirty. Keep the ship on one side and the words on the other on wide windows.

## A flight between pages

The mountains of all pages stand in one row, so changing page is a camera move: words fade, colour drains to grey, the camera passes the ones
in between (~0.6 s for each) with their names on a line, something falls (light, salt), then the colours run down from the summit and the
words come back.

- The canvas and its loop live in the root. **Each page announces itself in its own effect.** An effect on the router's location runs before
  the new page is in the document.
- Decide a frame later whether to fly: the router has then restored the scroll position. Back into the middle of a page needs a
  short veil and no flight.
- Any wheel, key or tap makes it three times as fast. After landing at the top, focus the `h1`.
- The own mountain only while at rest; neighbours fade in as the camera leaves, or they stand behind the title.
- Names go on the steam below the summits, not across them.

## Words over it

Mark texts with `data-read` and send up to eight boxes to the shaders: pictures fade to nothing, ripples lie flat and highlights go out behind them, with a
70 to 110 px soft edge. That needs no panels, and the scene stays loud everywhere else.

## Checks

`readable.mjs` at both widths on every page; captures half-way through every dissolve; a flight over all pages and a click during it; Back to
the middle of a page; `loseContext()` by hand (stills must come up); a slow network (the cover lifts, the sky comes later).
