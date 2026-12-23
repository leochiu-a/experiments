# Gated stories: one canvas, and the page never scrolls

Contents: when to use it · the position · gates and holds · changing scenes · glass and other things that
bend light · controls over the canvas · opening at a moment · the still page

For a manifesto, launch or campaign played like a film: the reader opens it with a gesture, the wheel moves
time, and some scenes end only when the reader does something. Full example: `apps/spare`
(`engine/main.ts` runs it, `engine/acts/` has a scene per file, `engine/stage.ts` puts them on screen).

If the reader should be able to skim, link to a section or select the text, use a page that scrolls
(`scrolling-worlds.md`, or `scroll-and-time.md` with a pinned section). This form gives that up.

## The position

- Keep `act`, `position` and `target`. Wheel, touch and keys add to `target`; each frame `position` eases
  to it with a time-based factor (`1 − exp(−rate × dt)`), so 60 and 120 Hz feel the same.
- Each act has its own length in wheel pixels and starts at 0. Nothing has to be re-tuned when another act
  changes. Shorten them on phones (Spare: 0.7) and scale finger travel up (3.2).
- Listen to `wheel` with `passive: false` and prevent the default; clamp one event's delta. Let panels that
  scroll opt out by an attribute that the listener checks.
- An act is `update(frame)` and `draw(stage, target)`, both pure functions of the frame. Then any moment
  can be drawn on its own, scrolling back works without extra code, and two acts can be drawn at once.
- Going back past the start enters the previous act a little **before** its end. Entering inside the range
  that advances automatically throws the reader forward again at once.

## Gates and holds

- Drawing a circle: add up the angle travelled around the centre, whatever the radius. Ignore points close to
  the centre, let it unwind when released early, and accept about 93% of a turn.
- A hold is one 0..1 value: up while held, down when released, and the whole scene follows it (colour,
  ripple, darkness, sound). At 1 it cannot be undone, and that same frame is the cut to the next scene.
- Make the end of a hold one flat colour (black, white). The next scene can then start from anything.
- The control is a DOM button in both cases: "Draw it for me" for the ring; for a hold, pointer down and up,
  and Enter or Space as a toggle. The keys for moving must ignore Space while a button has the focus.

## Changing scenes

Draw both acts into targets and choose per pixel in the last pass: compare progress with a noise field
plus a little distance from the centre. The same comparison makes the other changes:

| Change | How |
|---|---|
| Burn (paper, a hole in the first screen) | threshold a noise field; bright line at the edge, brown behind it |
| Ring burnt open by the pointer | the same, with distance to the ring minus noise; fade both ends of the drawn arc or a straight seam shows where it began |
| Shattering glass | cut the screen into triangles between jittered rings and spokes around the centre, give each some thickness and its own spin, and throw them outwards; under a hundred small meshes is fine |
| Jump from a menu | cover with a flat colour, change, uncover |

The next act is drawn during the change, so it costs both. Draw every act once before opening the gate.

## Glass and other things that bend light

Draw the scene without the glass into a second target, then draw the glass reading that picture at
coordinates pushed by its normal, a little differently for red, green and blue. Facets come from geometry
(a bevelled outline), not from a normal map. Text belongs on the pane, not behind it, or it cannot be read.

## Controls over the canvas

- React owns every control and the engine only the picture. They meet in a small interface: commands in,
  and callbacks that fire when something shown changes. Write per-frame values (progress, pin positions)
  straight to style properties, never through React state.
- The background changes under the controls. Have the engine report dark or light, and change over when the
  picture does (during a hold, half-way), then look at a screenshot of that moment.
- A shared bar and the story's own dock want the same place: show the bar at the gate and in the menu, and
  hide it while the story plays.

## Opening at a moment

Support `#at=<act>.<progress>`, which skips the gate and opens there. It costs a few lines and pays for
itself: comparing a frame with the reference, checking a fix at two widths in parallel, and taking the
still pictures all become one URL. It does not replace one full walk with real wheel, holds and keys: that is
where the wrong ends, early releases and auto-advances show up.

## The still page

There is no document under the canvas, so write one: a heading, a picture and plain sentences for each act
(`components/still.tsx`). It is also the server markup and what screen readers get. Write the sentences
separately; text joined from the canvas lettering reads broken ("S till") because initials are their own runs.
