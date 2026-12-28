# 3D that looks drawn: ink, woodcut, comic

Contents: the recipe · lines that keep their weight · light to line · outlines · edges and hulls · hand-drawn frames ·
faces · colour · checking it

For 3D scenes that must read as pen, woodcut or comic. For a comic drawn flat, page by page, use
`drawn-comics.md`; for other flat pictures drawn in code `canvas-2d.md`; for halftone and paper on a page use `webgl.md`, "Materials that look printed".
Full example: `apps/inkwell` (`engine/ink.ts` the material, `engine/stage.ts` the composite,
`engine/textures.ts` the two generated textures).

## The recipe

1. A flat base colour per object. No gradients, no specular.
2. Black lines whose width follows the light (material).
3. Outlines from a second buffer (composite pass).
4. A frame, paper grain and a slight wobble (composite pass).

## Lines that keep their weight

- Make one tiling texture of vertical lines stored as a height (a ridge profile, warped and broken up
  with noise). Thresholding it higher or lower makes the lines swell, thin out or break.
- Choose the texture scale from the pixel size at that depth, in powers of two, and blend between two
  neighbouring scales. Lines then stay the same distance apart on the page near and far.
- Map lines along a direction in the object's own space (`axis`), so they follow the form and do not
  swim when the camera moves. Pick the axis per object: across a limb, down a robe, along a column.
- Tell each material the world scale of its object. Without that, a small model scaled up 58 times
  drew black blobs instead of lines.

## Light to line

- `ink = step(turn, light + lines * feather)`. `turn` is where shade starts, `feather` how far lines
  reach into the light. Most fixes are one of these two numbers, or the light's direction.
- Keep large lit areas empty. If a surface looks dirty, lower `turn` before touching anything else.
- Anti-alias every threshold with the screen derivative of the value.

## Outlines

In `scrolling-worlds.ts` this is the `render` option: scene into the two-buffer target, then the composite.

Write view normal, object id and depth to a half-float buffer. Draw a line where the id changes, the
normal turns sharply, or depth bends (second difference divided by depth: a plain depth difference
draws false lines on floors seen at a shallow angle). Give objects different ids if they need a line
between them, and the same id if they should merge. Backdrops get id 0.

## Edges and hulls: a machine, no composite pass

For hard-edged things (machines, packs, buildings) three draws per part are enough, and one uniform turns the same model from a dark
object into a pencil drawing on paper (`apps/mizzle/src/engine/machine.ts`):

1. Fill in two or three flat tones by thresholds on the light, with `polygonOffset` so that lines lie on top. On paper the fill has the
   paper's colour: it hides the lines behind it.
2. A hull: the same mesh, `BackSide`, pushed out in screen space by a fixed number of pixels. Push along the mean normal of all faces
   that meet in a point, stored as an attribute; with the face normals the outline has gaps at corners.
3. `EdgesGeometry` as `LineSegments2`: lines of a set width in pixels, which plain WebGL lines do not have.

The hull needs every body to know its outside. A lathe whose profile runs the other way is inside out and its hull covers the fill; test
the sign of the volume and swap two corners. Thin the lines for phones and for a small picture, or it turns black.

## Hand-drawn frames

- Project the panel's four corners and test the signed distance to its sides, pushed by low-frequency
  noise. Too much noise looks like melted plastic: 1–2 px of wobble, slow drift along the side.
- Let chosen objects stand out over the frame with an id flag, and clip that inside insets.
- Re-ink 8 times a second (step the time that offsets the lines). Full-rate noise shimmers.
- Paper grain: one hash value per pixel. A tiled noise texture shows its tile on large flat areas.

## Faces

At comic size a lit 3D face reads as blotches. Model only the big forms (brow, nose, cheek, chin) and
draw the features in the head's own coordinates in the shader: brows, lids, iris, nostrils, mouth
line, a few furrows. Mirror with `abs(x)`. Give strokes a minimum width of about one pixel so they
survive at a distance.

## Colour

Turn colour management off (`THREE.ColorManagement.enabled = false`, linear output) when every colour
is written as it should appear on screen, and check one pixel against the CSS value. This is the
exception to the sRGB rule in `webgl.md`; do not mix the two in one renderer.

## Checking it

Compare crops at the same size next to the reference, not whole pages: line weight, how much is left
white, and faces are what make it look wrong. Then check at phone size, where lines get relatively
heavier.
