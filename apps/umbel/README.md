# Umbel

Garden furniture for insects, after the motion of [Floema](https://www.floema.com/en): small pictures
flying past the title, five photographs drawn up over each other by scrolling, buttons that stick together
like drops, and pieces that turn in the hand and change their paint. The workshop, its snail and its
twenty-one pieces are invented; nothing here can be ordered, and the list stays in the browser. Built with
GSAP, Lenis and three.js inside TanStack Start on Cloudflare Workers, served under `/umbel/` on the
experiments site (see the repository README).

```bash
pnpm dev      # http://localhost:3212/umbel/
pnpm build    # every page prerendered + Worker in .cloudflare/output
```

## How it is put together

- `lib/pieces.ts` is the catalogue: every page, filter, search result and count comes from it.
- React renders the pages and owns what a visitor chooses (filters, paint, the list in `lib/list.ts`).
  `engine/use-page.ts` attaches everything that moves to `data-` attributes in one effect and takes it all
  back when the page is left.
- `engine/stage.ts` is a three.js canvas that draws only in the window and only while something moves. On it
  stand `engine/tunnel.ts` (the pictures behind the title), `engine/leaves.ts` (a picture of branches
  swayed by a shader, for the shadows) and `engine/viewer.ts` (a piece in the hand). Without WebGL the first
  two are left out and a photograph stands in for the third.
- `engine/viewer.ts` recolours the one material of a model that is called `paint`.
- `engine/goo.ts` draws the necks between buttons that touch, as one path behind them.
- `engine/home.ts` has the opening, the wipes, the dark sheet and the pictures in the list of collections;
  `engine/reveal.ts` brings parts in; `engine/tones.ts` recolours the header; `engine/travel.ts` is the yellow
  bar and the page that slides away.
- With reduced motion (`<html data-motion="off">`, `styles/still.css`) nothing is pinned or drifts, scenes are
  drawn once, and every control switches instead of moving.

## Assets

Nothing of the original's media, copy, models, code or type is used.

- `scripts/blender/furniture.py` builds the pieces from their sizes in millimetres. Everything else is made from
  it: `cutouts.py` the pictures on cards, `models.py` the models for the browser, `drawings.py` the
  measured line drawings (hidden lines taken out), `scenes.py` with `garden.py` the photographs. They share
  `apps/eave/scripts/blender/kit.py`.
- `scripts/media.mjs <renders>` turns a folder with `cutouts/`, `photos/`, `models/` and `drawings.json` into
  `public/`, `lib/sizes.json` and `lib/drawings/`, and draws the two leaf shadows.
- Type: Figtree (SIL OFL, from Fontsource).
