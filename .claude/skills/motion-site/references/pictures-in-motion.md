# Pictures in motion

Contents: which way · changing one picture for another · a picture under the pointer · a second picture where the pointer has been · opening a picture
into its page · rows that open in place · a mask that opens onto the page · photographs drawn over each other · a tunnel of pictures · cut-outs that sway · the shadow of leaves · day and night · a clip scrubbed by
the scroll · a film that turns into its own scan · a place seen from above · a crowd of pictures that regroups · a framed picture that
fills the window

For sites whose content is photographs, work or footage. The apps named here are the evidence: open them
for working numbers.

## Which way

| Need | Technique | Example |
|---|---|---|
| Slides change with a liquid or torn edge | two textures and a displacement map on a full-screen quad | `apps/orbit/src/engine/gl.js` |
| Pictures react to the pointer | one plane per picture, laid over its DOM box | `apps/syllabus/src/engine/media.js` |
| The pointer uncovers another version of the picture (dressed, x-ray, built, finished) | a small texture of heights that sinks, cut at half | `apps/whorl/src/engine/dress.ts` |
| A thumbnail becomes the page's cover | one mesh that moves between two rectangles | `apps/orbit/src/engine/project-open.js` |
| A list row opens and its thumbnails grow | GSAP Flip on the same elements | `apps/flapjack/src/engine/cases.ts` |
| A shape opens in a cover | CSS masks moved by two custom properties | `apps/eave/src/engine/curtain.ts` |
| Full-screen photographs replace each other on scroll | `clip-path` on a stack in one sticky screen | `apps/umbel/src/engine/home.ts` |
| Small pictures fly past the title | planes on a spiral in fog | `apps/umbel/src/engine/tunnel.ts` |
| Plants or cloth at the page's edge move in the wind | one WebGL context, copied to a 2D canvas each | `apps/eave/src/engine/sway.ts` |
| Objects transform as the reader scrolls (food, product) | video cut into frames, drawn on a 2D canvas | `apps/crumb/src/lib/sequence.ts` |
| Footage turns into wires, a scan, an x-ray or plans of the same thing | frames scrubbed by scroll, live lines through the same camera | `apps/valance/src/engine/opening.ts` |
| Vehicles, people or goods move about in a place seen from above | one photograph of the empty place, cut-outs, a 2D canvas | `apps/valance/src/engine/board.ts` |
| Hundreds of pictures drift, gather in groups and regroup | one instanced draw call over a texture array | `apps/lent/src/engine/crowd.ts` |
| A framed picture grows to the whole window and shrinks back | the DOM picture itself, laid out large and scaled down | `apps/lent/src/engine/scenes.ts` |

Keep the real `<img>` in the markup for all but the clip and the scan: it is the still state, the no-WebGL fallback and
what screen readers get.

## Changing one picture for another

- Bind both pictures and a tiling greyscale noise texture. Push the outgoing picture's coordinates by
  `progress × noise` and the incoming one's by `(1 − progress) × noise` the other way, and cross-fade.
  At progress 0 and 1 the shift is zero, so both ends are the clean picture.
- Give extras (zoom, colour split) the weight `progress × (1 − progress)`: they appear only mid-way.
- Compute cover-fit in the shader from each picture's own size, or a portrait and a landscape slide jump
  when they swap.
- Make the noise texture yourself (a few octaves of tiling value noise).
- Drive progress from one tween, and ignore input or queue it while the tween runs.

## A picture under the pointer

- Size a plane to the picture's DOM box and map pointer positions to pixels inside it.
- Keep the last dozen or so pointer positions with their time and strength in a small uniform array;
  each adds a drop that swells and then sinks. Old drops cost nothing, so there is no trail to clear.
- Draw the untouched picture directly when nothing is hovering, and let the frame loop sleep.

## A second picture where the pointer has been

Two pictures from one camera (bare and dressed, wall and pipes, sketch and building); a wet, hard-edged trail shows the
second and draws in again. `apps/whorl/src/engine/dress.ts`:

- The trail is a small texture (560 px on its long side) drawn into itself: each step lowers every height by the same amount,
  shifts it a little by slow noise and stamps a cone along the way from the last pointer place to the new one. The page
  shader cuts it at 0.5. Because a cone sinks evenly, the edge closes from the sides; a trail that fades looks like smoke.
- Eight bits a height are enough, but the cut then has stairs: take the mean of five neighbouring reads before cutting.
- Step at a fixed 60 per second whatever the display does, or the trail lasts half as long at 120 Hz.
- A still hand stamps nothing; a fast one leaves a wider stroke. After 1.4 s without a pointer it wanders by itself, which
  is also how a phone shows that there is something to find. `touch-action: pan-y` leaves scrolling alone.
- Give the reader a button for the whole second picture. It is the keyboard's way in, and the still version without WebGL
  only swaps the two `<img>`.
- The canvas lies over the real pictures and reads their box from the layout, so CSS alone decides the crop.
- Both renders need the same camera, light and pose, and transparency round the figure so the trail can tint the page there.

## Opening a picture into its page

- Measure the thumbnail and the cover in the DOM, then animate one subdivided mesh from the first
  rectangle to the second; bend it on the way so it reads as a sheet, flat at both ends.
- Give each project a real URL: the thumbnail is a link, opening pushes it, Back plays the reverse and a
  deep link renders the open page at once. `apps/orbit` does not do this; `apps/fold`
  (`components/shell/roll.ts`) shows the history handling for animated page changes.
- Swap to the real `<img>` once it has landed and decoded.

## Rows that open in place

A list of work where a row grows and its small pictures become a strip to drag:

- One markup, two layouts chosen by an attribute on the row. Record the pictures (`Flip.getState`), set the
  attribute, `Flip.from` with a small stagger, and tween the row's height from the old one to `scrollHeight`, then
  clear it. `ScrollTrigger.refresh()` once, after it has settled.
- The whole row is pressed, but the name is the `<button aria-expanded>`; ignore presses on links and on the open strip
  (the end of a drag). Keep the hidden part `inert`. A strip laid over the row needs `pointer-events: none` around it,
  or it covers the button.
- Arrow keys move the open strip. Take only sideways wheel movement, so the page still scrolls over it.
- On phones do not open: the strip is always there to swipe and the row is a link to its page.

## A mask that opens onto the page

An arch (or circle, or window) cut in a cover, growing until the page is all there is:

- Mask the cover: a solid layer minus the shape (`mask-composite: subtract, add`). An arch is a
  radial gradient for the top and a tall rectangle under it, overlapping by 1 px or a seam shows. Drive only
  width and top (`--w`, `--y`; GSAP tweens them as they are, a CSS
  transition would need `@property`). Text and lines on the cover are cut with it, which
  a box-shadow or a border trick does not do.
- A mask layer moved wholly outside its box appears at the opposite side. Make the cover a little taller than
  the window, and end with the shape larger than the window, not beyond it.
- Scale the page's first picture down to 1 in the same tween; that is what reads as going through.
- One module-level promise per load ("the page may start") orders everything after it. Every route has to
  raise the cover, the 404 included. A click or key speeds it up.

## Photographs drawn over each other

Five places on one sticky screen, each wiped up over the last (`collections()` in `apps/umbel/src/engine/home.ts`):

- One scrubbed timeline in which one unit is one photograph: `clip-path: inset(100% 0 0 0)` to `0`, each a little longer
  than one unit so two are on their way at once, with a slow shift of the picture inside. Clamp the last ones to the end
  of the timeline: anything that runs past it stretches the whole, and every wipe comes late.
- The words are not scrubbed. When the nearest photograph changes, they are exchanged by a short tween of their own; half-shown
  text in the middle of a scroll reads as broken.
- With motion off the same markup stands as one screen after another, each with its words.

## A tunnel of pictures

Behind an opening title, pictures stand on a spiral round the line of sight (golden angle, one every two units) and come
towards the reader; what has passed goes back to the far end. Fog in the page's colour hides that. Fast at first, slow after
a second, faster again while scrolling. Ten pictures of 20 KB fill 45 planes. Leave the middle free: radius 10 at a 45° view
keeps them off the words. The stage is fixed and the next section is drawn over it, so **every later section needs a background of
its own**, also one whose colour is only drawn in later, or the pictures show through.

## Cut-outs that sway

Pictures with transparency over the edges of the page. Bend texture coordinates by slow noise for the branch
and fine noise for the leaves, times the distance from where it is held. All of them share one context: draw
one, `drawImage` it to that picture's own canvas, next; only those on screen, every other frame.
The render is cut where the branch leaves it, so place that side past the window's edge. In a sideways stretch
only the top or bottom edge is always the window's.

## The shadow of leaves

A greyscale picture of a branch, already blurred, as the alpha of a dark tint (≤ 0.15) on a canvas behind the text
(`apps/umbel/src/engine/leaves.ts`): bend the coordinates as above, and let the pointer push it. A pixel ratio of 1 is enough.
Fade the canvas out at the section's border with a mask, or the shadow ends in a line.

## Day and night of one picture

Two renders from one camera, stacked, the second faded in. With motion off, switch without the fade.
A render without a sky can stand on the page's own colour: the section above runs into the picture with no edge.

## A clip scrubbed by the scroll

- Seeking a `<video>` often stutters. Cut the clip into webp frames and draw the nearest one with
  `drawImage`, cover-fit, on one canvas inside a sticky stage.
- Load coarse to fine: the first frame, then every 16th, 8th, 4th… on a few parallel requests. Draw the
  nearest frame that has arrived, so any scroll position shows something at once.
- Map scroll to frames with key points ("the egg cracks here"), not linearly, and put the copy on the
  same timeline so text and picture stay together.
- 12 frames per second is enough for quick action; a slow passage that fills a long scroll needs 24, or
  each frame is visible as a step.
- A slow camera flight needs few: 72 frames (4.6 MB at 1440) carry Tethera's opening; phones get a still.
- Check the weight: Crumb is 683 frames. For portrait screens choose which part the crop keeps.
- An object turned by scrolling is the same thing with a turntable: 36 pictures of 640 px with a clear ground weigh 0.9 MB
  (`apps/whorl/src/engine/turn.ts`).
- With motion off, show a few chosen frames as pictures with their copy (Crumb itself does not do this yet).

## A film that turns into its own scan

The scrubbed clip above, and over it the same objects as wires and points, drawn live (`apps/valance`):

- **Build every object twice in one call**: the mesh for Blender and the polylines a draughtsman would draw (`scripts/blender/toys.py`).
  Wires taken from the mesh show every triangle. 21,000 lines as 16-bit integers are 350 KB.
- **Export the camera with the frames**: eye, aim and angle of view per frame, for the wide and the tall film, and the place of
  what moves (`flight.py`). The shader projects with it and with the same cover-fit as the picture.
- **Draw the wires with the camera of the frame that is on screen**, not of the one the scroll asks for. While frames are still loading
  those differ, and wires that swim beside their object give the trick away. Interpolate only once the film has faded.
- Let the scan spread as a sphere from the subject; fade the film bright parts last; then the live camera flies on where the
  film cannot (through the wagons) for no more bytes. 144 frames (6 MB at 1440) carry 2.4 window heights of scrolling.
- A line is a quad as wide as its blur (distance from the focus), and as much paler. Clip lines at the near plane yourself, and decide
  **per line**, not per end, whether it is drawn, or one end flies to the corner of the screen.
- With motion off or without WebGL the first frame stays, with all the words on it.

## A place seen from above

One orthographic render of the empty place and one of each vehicle on clear ground, all in the same scale (`yard.py`), then
`drawImage` along paths. The cut-out's silhouette, drawn a dozen times in small steps away from the sun on a quarter-size canvas,
is its shadow. The same scan, flattened to offscreen canvases once, gives a wire version to open in a circle over it.
One picture and seven cut-outs replace a video per step, and the view can glide from one part to another.

## A crowd of pictures that regroups

A thousand pictures in one draw call, each with its place, size and picture as instance data (`apps/lent/src/engine/sprites.ts`):

- **Pictures are layers of a `TEXTURE_2D_ARRAY`**, not cells of an atlas: with mipmaps, cells bleed into each other at small sizes.
  Sixty-four different pictures pass for a thousand when size and place vary. Phones get one sheet of 256 px tiles, wide
  windows four sheets of 512. Give each picture's share of its tile with the instance, so cut-outs and framed ones mix.
- **Every arrangement is a function from the picture's number to a place** (ribbon, drift, ring, disc), and the scroll only says how far
  the crowd is between two of them. Random numbers come from a hash of the number, never from `Math.random`. Nothing is
  remembered between frames, so a deep link, a jump or scrolling back shows the right picture at once.
- **Stagger by a number per picture** (`clamp(t * 1.6 - late * 0.6)`), or the crowd moves as one sheet of paper.
- Groups read as groups when two thirds stand with their person, a fifth are on the way there and the rest lie in the middle.
  Part of a whole: dim the others and draw the chosen ones a little together; do not remove any.
- **Labels are real buttons in the DOM**, set by the function that places the group. Hover, focus and tap dim the other groups. On a
  phone they are numbers, with the chosen name in one line below.
- For picking, keep the boxes of the few large pictures from the last frame; the canvas itself takes no pointer events.
- Pale empty sheets behind the pictures in colour give depth for almost nothing.
- With motion off or without WebGL the same facts stand in the page as text and lists, and hints about picking go away.

## A framed picture that fills the window

One `<img>` goes from its frame in the text to the whole window, where words lie on it, and back (`painting` in
`apps/lent/src/engine/scenes.ts`):

- Give it its **largest** size in the layout and scale it down into the frame. Scaled up from the small size it can turn soft.
- Compose the picture for both crops: subject to one side with a quiet, dark area for the words, and choose the focus of the crop per picture.
- The header changes ink when the picture covers it, not when the scene begins.
- A name across the picture's edge is written twice, dark on the page and light in a box clipped to the picture.
- A document on top: a page set in HTML with a handwriting font, photographed by Playwright (`scripts/ledger.mjs`), then scaled inside a
  clipped box to one line, with a dark sheet over it that leaves that line free.
