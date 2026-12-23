# Spare

A story about the hour nobody booked, after the motion of
[Why Zero](https://why.zero.university/) by Sindhur Dutta: a ring to draw before it starts, a green hand
among the things that fill a day, a garden that has to be held until it turns black and breaks, panes of
glass with sums on them, banknotes that burn, a fall through a shredded to-do list, and a town under
clouds that ends as a map. Built with three.js inside TanStack Start on Cloudflare Workers, served under
`/spare/` on the experiments site (see the repository README).

```bash
pnpm dev      # http://localhost:3208/spare/
pnpm build    # the page prerendered + Worker in .cloudflare/output
```

`#at=<act>.<progress>` opens the story there, past the ring: `/spare/#at=1.57`.

## How it is put together

- The document never scrolls. `engine/main.ts` turns the wheel, a finger or the keys into a position along
  the act; an act ends by itself or by being held, and the next one starts at zero.
- `engine/acts/` has one file per scene. An act gets a `Frame` (progress, hold, pointer, time) and draws
  itself into a target; `engine/stage.ts` puts it on screen with what all acts share: the cross-burn
  between two acts, the hold's red and ripple, cuts, vignette and grain.
- `engine/content.ts` holds the words with the part of the act they live in. `engine/words.ts` draws each
  phrase once into a texture and wipes it in out of a high mip level.
- `engine/hand.ts` poses and lights the one hand of the story: jelly, moss, flesh, and the engraving on the
  banknote are the same mesh.
- Acts four and five share one picture, `public/pictures/town.webp`; `engine/places.json` says where each
  place landed in it, for the pins and the column of light.
- React (`components/`) owns every control, so all of them are real buttons: the ring can be drawn for
  you, the hold starts and stops with Enter, the map moves with the arrow keys.
- Reduced motion or no WebGL2 (`<html data-motion="off">`) shows the acts as pictures with their words
  (`components/still.tsx`). Screen readers get the same page while the canvas plays.

## Assets

Nothing of the original's media, models, copy, code or type is used.

- `scripts/hand.mjs` models and skins the hand from distance fields into `public/models/hand.bin`.
- `scripts/blender/garden.py` and `town.py` build, light and render the garden and the town in Blender
  (Cycles); `cwebp` turns the renders into `public/pictures`.
- The banknote, the blackboard, the scraps, the coins and all lettering are drawn on canvases at start.
- `scripts/stills.mjs` takes the still page's pictures and the poster from the running app; run it again
  after changing a scene.
- Type: Instrument Serif, Pinyon Script, Google Sans Flex and Fragment Mono (all SIL OFL, from Fontsource).
- Sound is synthesised in `engine/sound.ts`; there are no audio files.
- What the dock's field is given never leaves the page.
