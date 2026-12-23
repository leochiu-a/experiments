# Tethera

A rest house for counted sheep, after the motion of [Son Daven](https://sondaven.com/en): scenes woven out
of upright bars whose width is the light, a film of the house scrubbed by scrolling, a moon that opens
until the page has changed colour. The lodge, its keeper and its guests are invented; nothing here can be
booked, and what is written in the letter goes nowhere. Built with GSAP and Lenis inside TanStack Start on
Cloudflare Workers, served under `/tethera/` on the experiments site (see the repository README).

```bash
pnpm dev      # http://localhost:3211/tethera/
pnpm build    # every page prerendered + Worker in .cloudflare/output
```

## How it is put together

- React renders the pages once. `engine/use-page.ts` attaches everything that moves to `data-` attributes
  in one effect and takes it all back when the page is left.
- `engine/weave.ts` draws every `canvas[data-scene]`. A scene (`lib/scenes.ts`) is a list of layers; a layer
  is a sprite with one light value per cell, and each cell becomes one bar as wide as it is light. One
  WebGL context draws them all and copies the result out. Without WebGL the scenes stay empty and the page
  still reads.
- `engine/scenes.ts` is what scrolling does. It tweens the layers themselves: where they are, and which
  light counts as no bar (`black`) and as a full one (`white`). The hill sinking into the dark, the moon
  flooding the page and the change of season are all those two numbers.
- `engine/film.ts` draws the frame of `public/film` that belongs to the scroll position. Phones get a still.
- `engine/overture.ts` is the sheet of cells: the opening of a visit, and what closes and opens between pages
  (`engine/travel.ts`).
- `engine/reveal.ts` brings parts in, `engine/slider.ts` turns stacks of slides together, `engine/tabs.ts` has
  the tabs, the questions and the cards, `engine/seasons.ts` the knob over a plain range input,
  `engine/dialogs.ts` the menu, the dream and the letter as native dialogs.
- `lib/needles.ts` draws the edges between two colours, and the mask the menu rises behind.
- With reduced motion (`<html data-motion="off">`, `styles/still.css`) nothing is pinned or drifts, scenes are
  drawn once, and every control switches instead of moving.

## Assets

Nothing of the original's media, copy, code or type is used.

- `scripts/blender/` models everything in the pictures: `flock.py` the sheep and what is woven, `lodge.py` the
  house (its film and its photographs), `rooms.py` the insides. They share `apps/eave/scripts/blender/kit.py`.
- `scripts/sprites.mjs <frames>` packs the frames of `flock.py` one pixel to a cell into `public/weave`, draws the
  hills, the moon and the river, and writes `lib/sprites.ts`. `scripts/media.mjs <renders>` makes `public/media` and
  `public/film`.
- `scripts/wordmark.mjs` weaves the name out of Unbounded Black.
- Type: Forum and Michroma (both SIL OFL, from Fontsource).
- The wind and the bells are made in `engine/wind.ts` when the button is pressed.
