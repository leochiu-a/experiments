# Pictures in motion

Contents: which way · changing one picture for another · a picture under the pointer · opening a picture
into its page · a clip scrubbed by the scroll

For sites whose content is photographs, work or footage. The apps named here are the evidence: open them
for working numbers.

## Which way

| Need | Technique | Example |
|---|---|---|
| Slides change with a liquid or torn edge | two textures and a displacement map on a full-screen quad | `apps/orbit/src/engine/gl.js` |
| Pictures react to the pointer | one plane per picture, laid over its DOM box | `apps/syllabus/src/engine/media.js` |
| A thumbnail becomes the page's cover | one mesh that moves between two rectangles | `apps/orbit/src/engine/project-open.js` |
| Objects transform as the reader scrolls (food, product) | video cut into frames, drawn on a 2D canvas | `apps/crumb/src/lib/sequence.ts` |

Keep the real `<img>` in the markup for all but the last: it is the still state, the no-WebGL fallback and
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

## Opening a picture into its page

- Measure the thumbnail and the cover in the DOM, then animate one subdivided mesh from the first
  rectangle to the second; bend it on the way so it reads as a sheet, flat at both ends.
- Give each project a real URL: the thumbnail is a link, opening pushes it, Back plays the reverse and a
  deep link renders the open page at once. `apps/orbit` does not do this; `apps/fold`
  (`components/shell/roll.ts`) shows the history handling for animated page changes.
- Swap to the real `<img>` once it has landed and decoded.

## A clip scrubbed by the scroll

- Seeking a `<video>` often stutters. Cut the clip into webp frames and draw the nearest one with
  `drawImage`, cover-fit, on one canvas inside a sticky stage.
- Load coarse to fine: the first frame, then every 16th, 8th, 4th… on a few parallel requests. Draw the
  nearest frame that has arrived, so any scroll position shows something at once.
- Map scroll to frames with key points ("the egg cracks here"), not linearly, and put the copy on the
  same timeline so text and picture stay together.
- 12 frames per second is enough for quick action; a slow passage that fills a long scroll needs 24, or
  each frame is visible as a step.
- Check the weight: Crumb is 683 frames. For portrait screens choose which part the crop keeps.
- With motion off, show a few chosen frames as pictures with their copy (Crumb itself does not do this yet).
