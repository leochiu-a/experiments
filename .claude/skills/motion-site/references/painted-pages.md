# Painted pages: pictures in layers that burn into one another, paper torn over them

For a long page of news, releases or chapters hung on a handful of rich pictures: a year in review, an "edition", a season's
collection, a museum guide. Evidence: `apps/vanitas` (seven still lifes, `/vanitas/`).

Contents: division of work · a picture in layers · passing from one to the next · paper · the index that docks · light and
dark ink · jumping · an object taken apart · rhythm of the page · checks

## Division of work

One fixed canvas behind the page draws pictures and paper; the page holds every word and control. A function of the scroll
alone (`engine/story.ts`: measure once, then `at(scroll)`) answers: which picture, how far it has passed into the next, where the
paper lies. No tweens and no state, so any position opens with one `scrollTo` and tests need no waiting.

- Draw nothing while paper covers the window. Keep the GPU copies of the current picture and its two neighbours only, and
  **upload one texture per frame**: ten at once cost a 150–360 ms stall, one at a time none.
- A piece that fails to load leaves a picture without that piece, not a chapter without a picture.

## A picture in layers

Three to ten cut-outs per picture, each at its own depth, with what it does by itself: hanging fruit swings from a mark, a
ball rolls in, a pinwheel turns, a flame lights its surroundings. That is what makes a still picture feel painted *and* alive.

- **Render each layer with the others invisible to the camera** but still casting light and shadow
  (`apps/vanitas/scripts/blender/still.py`, `shoot`). Cutting up one finished picture leaves holes behind everything that moves.
  Leave out the shadow of a thing that travels and draw it in the browser.
- Oil paint: strong side light, dark ground, then a Kuwahara filter over the finished layer. Real cloth simulation for drapery did
  more for the look than any filter. Kuwahara goes on colour and alpha together, or cut-outs get a rim.
- Let the renderer write where things landed (flame, hub, pivots, corners of a display) as fractions of the picture. All behaviour
  hangs on those marks.
- Trim each layer to its own box. Seven pictures of 2400 px came to 1.9 MB of WebP, plus 1 MB of smaller copies for phones.
- One thing that does not belong, in one loud colour, in every picture (a yo-yo, a USB cable, headphones) ties the set together
  and carries the interface's accent.
- Phones crop to the subject: give each picture a point to look at per orientation and let single layers shift sideways.

## Passing from one to the next

Draw both pictures to targets, then compare a threshold (direction or distance, plus noise) with the progress.

- Near the front both pictures fall back to **the drawing under the paint**: the length of the brightness gradient as chalk on
  dark. The old one loses its colour first, the new one gets it last. This hides that two unrelated pictures share a frame.
- The front is brighter than white (half-float target, small bloom) and **burns where there are lines**: multiply it by the edges.
  An even glow looks like a wipe.
- For a first, spectacular pass let the light open from an object in the picture. Inside it the new picture is already in colour;
  chalk in the middle of a blaze reads as a black hole.
- Where paper separates two pictures there is nothing to pass from: use the same picture on both sides, and it comes up from its own
  drawing. The same trick opens the page after loading and covers a picture that arrives late.
- The same edges, dark on paper colour, make a pen sketch: a good secret behind one touchable object that stays painted.

## Paper

The page lays out an element without a background; the shader gets its top and bottom in pixels and paints a sheet there. Tear =
three sizes of noise along x (about 190, 60 and 17 px), then a pale fibre lip of uneven width and a soft shadow on the picture.
Words may start only about 200 px below the edge. Read grain noise twice at different angles, or its squares show on flat colour.
Plain panels beside the index are ordinary elements with a background; alternate them with paper.

## The index that docks

A card in the middle of the first picture holds title and contents; as the reader leaves, its parts walk to two corners and are
the navigation from then on (`engine/nav.ts`). It is one set of links all along.

- Measure every part at home, compute its docked place, then only write transforms, each row a little later than the one above.
- Extend the hit area of a docked row with a pseudo-element: name and number have moved, the link's own box has not.
- On narrow screens the card stays behind and a menu button takes over.

## Light and dark ink

Fixed words cross paper and paint at different moments, so **each decides for itself** from the height of its own middle. With a
torn edge, evaluate the same noise in JavaScript at the word's x; the straight line of the element is up to 140 px wrong.
`mix-blend-mode: difference` is no way out: it turns grey over a picture. Text passing under a bar without a background needs a short
fade of the ground's colour, shown only while one ground fills the whole strip.

## Jumping

A click in the index over ten screens must not scroll through them. Fade the words (0.3 s), slide paper out of the window, load the
target, jump with `immediate: true`, and pass straight from the picture that was showing into the wanted one; then bring the words
back. Hold the old picture in memory until the pass is over. Search results use the same way and mark their row.

## An object taken apart

48 rendered pictures with alpha on a sticky canvas (`engine/works.ts`), every sixth loaded first, drawn from the nearest that has
come. Take the same object out of the painting behind while it is open, or there are two. On phones the words fade out below the
object instead of running over it.

## Rhythm of the page

Picture with name and one sentence → paper or panels with two or three large demonstrations → tiles → a two-column list of small
news. Not every chapter needs every part. Light condensed serif for sentences, one heavy grotesk for names, a script only for the first
letter (hide the split letter from screen readers and give them the whole word). Each demonstration does one thing by hand.

## Checks

`scripts/readable.mjs` at both widths (words over pictures), then `apps/vanitas/scripts/check.mjs` as a model of a reader's visit: index,
search by keyboard, the secret, the switch to stillness and back, phone menu, no WebGL, wrong address.
