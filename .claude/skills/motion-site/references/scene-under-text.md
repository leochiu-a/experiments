# A scene that treats the page's own text as matter

Contents: when to use it · the DOM is the layout · letters as heights · passes · water on a surface · what the
ground remembers · drawing with the finger that scrolls · sound from the same clock · checking it

For a page whose words are cut into, lie under, or are washed away by a live scene, and can still be selected and read
aloud. Full example: `apps/wrack` (`engine/layout.ts`, `glsl.ts`, `sea.ts`, `tide.ts`, `marks.ts`, `sound.ts`), raw
WebGL2 on `gl2-stage.ts`.

If the text only flies or burns and never has to line up with the DOM, use type in the scene (`type-and-fonts.md`).

## The DOM is the layout

- Lay the page out in HTML and CSS, still version first. The scene measures it and never positions anything itself, so
  phones and resizing cost nothing extra.
- One `Range` per letter (display) or per word (small text) gives the box. The box starts at the line's top; the baseline is
  `fontBoundingBoxAscent` lower. Compute `text-transform` yourself.
- With motion on, the DOM text is `color: transparent` in the same place: selection, find in page and screen readers work
  on the real text. Give `::selection` a visible background.
- Measure after `document.fonts.load` for each face, and again on resize. A resize clamps the scroll position before your
  handler runs: hold the last progress while it is pending, then scroll back to it.
- Small text: draw each section's words into one single-channel texture and read it at the bent coordinate. It is as sharp as
  the DOM's at the same ratio and bends with everything else.

## Letters as heights

- `@mapbox/tiny-sdf` turns any loaded web font into distance fields at run time; no font tools and no files. Put all letters
  on one sheet and draw one quad for each. A distance gives bevels, lips and walls that an alpha mask cannot.
- It has 255 steps, which show as teeth on every slope. Average 9 taps about two texels apart before taking a slope.
- Choose the face by what must happen inside it. A stroke that holds water or light has to be wide; hairlines vanish.
- Draw letters and objects into one feature map with `blendEquation(MAX)`: overlaps need no order.

## Passes

Memory (coarse, whole ground, ping-pong) → features (quads: letters, objects, calm boxes under text) → relief (height, slope,
shadow marched towards the sun) → picture. Relief can run at a lower ratio; the picture cannot.

- Calm the ground's own pattern under small text with a soft box in the feature map; no panel behind the text needed.
- Objects rendered in Blender from straight above: one picture for colour with alpha, one for height and shadow. They
  bring their own light, so leave them out of the relief's slope and shadow, or they are lit twice.
- Rotated or placed pictures: sample first and multiply by an inside mask. A sample behind an early `return` has no
  derivatives at the border and draws the box as a hairline.

## Water on a surface

- One height decides everything: depth = water level − ground height. Refraction, absorption, caustics, foam and wetness
  are functions of that depth, so the edge goes round what stands out without being told.
- Absorb by colour channel with depth; bend coordinates by the slope of a slow swell and let the bend fade to zero at the edge.
  Too much bend shreds text: judge it on the small text, not on the headline.
- **What makes it more than a wipe is lag.** The water in the hollows sinks slower than the sea: a cut letter is dark, then
  a mirror of the sky, then empty. Sand dries slower still. Look for the one thing that should follow late.
- Reflections in small pools want a calm gradient. A detailed sky looks like chrome.
- Foam from the distance to random cell centres (bubbles), thresholded by an amount that decays. Thresholded smooth noise
  looks like torn paper.

## Nothing lies on the words

Whatever drifts over the ground (foam, leaves, smoke) will sooner or later lie on a paragraph, and it carries the story. Decide
where text must be readable and let the material give way there by itself:

- Blur the ink texture you already have: a few taps of a small mip give the distance to the nearest word. Lower the *amount*
  of the material with it, before its threshold, so it thins into its own threads. Fading its opacity, or using the
  paragraph's box, looks like a patch cut out of the picture.
- Two reaches: a narrow one that leaves nothing on the words, and a wide one, moved about by noise, that only thins.
- Make it depend on where things are now, not on the memory map; then it holds while scrolling, after a stop and on the way back.
- Reflections and wet shine lie on the ground too: weaken every one of them by the ink.

## What the ground remembers

A half-float map of the whole ground at a coarse texel: wet film, foam and marks in three channels, each with its own decay,
and strokes added as segments with `max`. Water passing over erases marks because the same shader knows the depth. It needs
`EXT_color_buffer_float` or `EXT_color_buffer_half_float`; without either, show the still version.

The rest of the picture should follow from scroll alone, so any moment opens with one `scrollTo` (`one-object-story.md`, the
clock). Only this map has a history: let a jump look right with an empty one.

## Drawing with the finger that scrolls

- `touch-action: pan-y`: a finger moving up scrolls and marks at once. Held still for about 0.25 s first, or moved sideways,
  it only draws; then cancel `touchmove` (a listener with `passive: false`).
- Mouse: a press on text selects, elsewhere it draws. Use `getCoalescedEvents()` or fast strokes turn into corners.
- Keys: a button that takes the arrows while pressed in, moves a visible point, says how much was drawn in a live region,
  and gives the arrows back on Escape and blur.
- Use what was drawn later in the words (a length, a count). Write the version for a reader who drew nothing too.

## Sound from the same clock

Off until a button asks; build the `AudioContext` in that click. Looped noise through filters is surf, wind or scraping
without files. Drive the gains with the shader's own wave formula and periods, so what is heard is what is seen, and one
low-pass from the story's number (under water, far away). `setTargetAtTime` for every change; suspend while the tab is hidden.

## Checking it

- A sheet of frames at fixed moments in one image (`apps/wrack/scripts/frames.mjs`) shows rhythm and repetition that
  single shots hide. Look at single frames at full size for hairlines and halos: they do not survive the sheet.
- Measure readability, do not glance at it: at each stop take the boxes of the words that should be readable and count the pixels in
  the covering colour, while moving, just stopped, a second later and after going back (`apps/wrack/scripts/readable.mjs`).
  Fixed moments miss it, because waves come and go. Open the pictures of the hits: bright ground can pass for foam.
- Select a line with the mouse and compare it with what is drawn there.
- Take the still page's photographs from the live scene with the words hidden (`apps/wrack/scripts/stills.mjs`). Leave a margin
  of ground round each object so CSS can fade it out.
