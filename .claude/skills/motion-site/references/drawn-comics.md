# Comics: an ink pen on 2D canvas, and pages to turn

Contents: when · the pen · lines that breathe · fewer inks · pages as data · a page is a texture · turning and looking closer · covers on a shelf · an opening in a shape · the curtain · still version · looking at it

For a comic or picture book read page by page, whose panels move, without picture files. Worked example: `apps/snout` (7 pages,
19 panels, 5 covers, 3 characters). Characters in flat colour without outlines: `flat-figures.md`. Lit 3D that looks
inked: `ink-drawing.md`.

## The pen (`src/art/pen.ts`)

- A shape is a list of points. **Its outline is a second, larger shape in ink under the colour**, every point pushed outwards by a
  weight that varies along the way. `stroke()` has one weight everywhere and reads as clip art.
- Cut straight sides into short pieces first, or there are no points for the weight to vary at.
- Free lines (folds, whiskers, speed) are filled tubes that start and end thin.
- Shade: clip to the shape and fill what lies outside the same shape moved by (dx, dy), with the even-odd rule. One step
  of shade is enough.
- Limbs and bodies that overlap: draw each with its ink, back to front. The joint lines come for free.
- A character is a function of a pose and the time (`src/art/cast.ts`), as in `flat-figures.md`; heads are functions of their own, because
  covers, badges and close-ups need only the head.

## Lines that breathe

Feed a `beat` into the outline's variation and change it 8 times a second between 3 values. Shapes stay where they are and only the ink
moves. This hides that a panel is redrawn 12 times a second, and a panel in which nothing happens still looks alive.

## Fewer inks

Every colour goes through `pen.wash`. For part of a story map each to the nearest of four inks (dark, middle, light,
paper) and let the full palette in at the turning point. One function changes the mood of all the art.

## Pages as data

- The words live once (`src/lib/story.ts`), with a description of each panel. The canvas draws the words; a visually hidden text gives screen readers both.
- A panel is `{ rect, draw, over }` on a page of 1000 × 1000. `draw` is clipped to a slightly crooked frame. `over` is drawn after it
  without a clip: noises and flying stones that leave the panel are what makes it a comic.
- What leaves the paper needs room on the texture: a border of 16% on every side, transparent, and subtracted again when
  a click is turned into page coordinates.
- Speech goes at the top of a panel and is measured, never guessed: wrap, measure, then draw the bubble round it. Look at
  every bubble at phone size.

## A page is a texture that is drawn again (`src/engine/reader.ts`, `sheet.ts`)

- Four canvases serve any number of pages (`page % 4`). A sheet is a subdivided plane, bent by its place in the window and by speed;
  crumpled paper is the slope of some noise in its fragment shader.
- **At most one drawing per frame.** The page being read asks for 12 a second, neighbours in view for 5, a page that is
  zooming for every frame; the one most overdue gets the frame. 60 fps at a pixel ratio of 2 on an Apple laptop; a phone
  was not measured.
- One unit is one CSS pixel at z = 0 (`src/engine/stage.ts`), so the scene is laid out with the numbers of the page.
- Two colours meeting in a scatter of dots, not a blur, keep a ground behind it in print.

## Turning and looking closer

- Wheel, drag and swipe move the row, and it settles on a page. Listen for `wheel` on `window`: on the canvas alone it is dead
  over the header and the controls.
- **Zoom by redrawing the page with the panel enlarged to the page's size**, on the same sheet. Text stays sharp, and moving the camera would
  put the panel under the header.
- While close up, arrows and swipes go panel by panel and on into the next page. A press or Escape returns.
- Keys: arrows, Page Up and Down, Home, End, Enter for closer. Do not take Enter from a focused link or button. A live
  region says "Page 2 of 7" or "Panel 1 of 4".
- Vertical swipes do nothing, on purpose; the arrows in the control bar show the direction.
- After the last page comes the next cover, not an end screen.
- A window 390 high: the control bar stands beside the page, and the row is spread so far that one page shows.

## Covers on a shelf

A row of thick boxes, the middle one large and tilting with the pointer, the others small and turned. The object should do one thing of
its own under the pointer (here a matchbox slides open). Rings in the cover's two colours run outwards behind it.
Chapters that do not exist carry a label on the cover and say so in the control bar; a press leaves them where they are.

## An opening in a shape (`src/engine/home.ts`)

The first screen is a scene seen through the hero's outline. Draw the outline as a clip path from the same points as its ink, and scale it
with an elastic ease to open, to nothing to leave. Parts of the outline may have to be broader than in life: the title and
the figures stand on them. On a phone the outline runs outside the window and only shows while it opens and shuts.

## The curtain (`src/engine/passage.ts`)

A sheet with a wavy hem rises, the route changes under it, the next page calls `arrive()` once its first picture is drawn, and only
then the sheet goes on. Cap the wait at a few seconds, or a scene that fails leaves the reader behind the curtain. The 404 page
must call it as well.

## Still version

With reduced motion or without WebGL the shelf is a list and the chapter a column of page canvases, drawn once by the
same `paintSheet`. Test `getContext("webgl2")` before three.js does: it logs errors when refused.

## Looking at it

Before any scene exists, draw all pages on one sheet and all characters on another, and look. Then look at each page
at 390 wide.
