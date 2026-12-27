# Flat figures and the road they walk

Contents: when · a figure is a function of time · limbs · poses · looking at them · playing them · where they stand · a road laid by scroll · a tape round a picture

For pages told by drawn characters in flat colour, where the reference uses Rive or Lottie files you cannot ship and
cannot author from code. Worked example: `apps/lug` (14 animals, about 12 poses, no image or animation files). For
solid or ink-drawn figures see `figures-in-code.md` and `ink-drawing.md`; for figures with a swelling ink outline on canvas,
`drawn-comics.md`.

## A figure is a function of time

`draw(t)` returns a flat list of shapes `{ tag, attrs, kids? }`, always the same shapes in the same order
(`src/figures/kit.ts`, `crew.ts`).

- The server renders `draw(0)`, which is also the still version. Choose a pose at 0 that reads on its own.
- No state and no libraries: movement is `sway(t, period, phase)` added to a joint's position. Give each part its own
  period (1.1 s, 1.7 s, 2.3 s), or the figure pumps like a machine.
- Move the hand or foot and let the limb follow. What is carried, and the hands that carry it, share one offset.
- Round every number to one decimal: the drawings are markup in the page, and rounded values change less often.

## Limbs

- A limb is `tube(a, middle, b, widths)`: one filled outline round a curve, wider at the hip than at the ankle. A
  thick stroke cannot taper, and its round ends show over shoes and cuffs.
- `joint(hip, foot, lengths, side)` finds the knee, so a pose is written as two points and a side to bend to.
- Cut hems and cuffs flat (`hem`) and lay the shoe or hand over them.
- Draw from back to front: far limbs, what is carried, body, head, near limbs.

## Poses

What made them look drawn and not assembled: large hands and shoes, small heads, one strong diagonal through the body,
a foot or a hand that comes towards the reader far too big, and one clear thing that each figure is doing. Six flat
colours and ink for the whole cast, and never a figure on a ground of its own main colour. Lines only for folds,
fingers and faces.

## Looking at them

Make the contact sheet first (`apps/lug/scripts/sheet.mjs`): it imports the figures into node, prints each at several times
into one PNG and needs no browser. Faults seen on it in the first round, none visible in the numbers: heads behind the
thing carried, legs bowed, round trouser ends over shoes. For node to import them, the figure files import each other
with their `.ts` endings and touch no DOM.

## Playing them

`src/engine/players.ts`: one clock, an `IntersectionObserver` for which figures are in the window, and a patch that writes only
attributes whose value changed since the last pose. Three or four such figures on a retina window stayed at 60 fps on an
M3; a phone was not measured. Should it cost too much, play at 24 fps before simplifying drawings.

- A figure's own clock stops while it is out of sight, so it goes on where it was.
- Entrances go on a wrapper round the SVG (`scale` and `y` with an elastic ease), never on the figure itself. Trigger them
  with an `IntersectionObserver`: thirty one-shot ScrollTriggers did not survive a refresh inside `gsap.matchMedia`.
- Let feet and hands leave the `viewBox` with `overflow: visible`, and clip the page's wrapper.
- A face whose eyes follow the pointer is the same drawing with the look as its argument instead of the time.

## Where they stand

- Pieces are placed in units of the 1440 drawing (`--u: calc(min(100vw, 1800px) / 1440)`). A phone gets its own
  arrangement in the normal flow: figure, card, figure, card.
- **Figures never cross words.** References do this; it reads as a fault. A figure pinned on the first screen that must
  land in the page sits in a track with `position: sticky; bottom` (`scroll-and-time.md`), in a column of its own on wide
  windows and above the text on narrow ones.
- Try a window 390 high as well: the figure ducks below the title instead of covering it.

## A road laid by scroll

A stroke a quarter of the window wide (`src/engine/road.ts`), uncovered with `stroke-dashoffset`.

- Tie it to the window and not to progress: its tip stays at 72% of the window's height. Sample `getPointAtLength()` once per
  layout into a table of page height → length, and look the length up on scroll.
- A road that turns back up has no single length for a height. Take the running maximum of the heights, then average it
  over neighbours; without the second step the climb is laid in one jump.
- To cross over itself it is two paths, one after the other, the later on top. Shade the lower one there with a radial
  gradient whose dark stop fades in as the upper one starts; a gradient shown from the start looks like a hole.
- Text that the road reaches must lie above it (`position: relative; z-index`) and have contrast on both grounds.
- Narrow windows get a path of their own, not a scaled one. With motion off the whole road lies there.

## A tape round a picture

A band that runs behind people and comes round in front is three layers in one SVG: back of the band, people, front of
the band. Needs the people as a cut-out. Words run on it with `textPath`; on a phone, where the sides are cropped, put
them on the front part.
