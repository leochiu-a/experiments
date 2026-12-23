# Eave

A house for swallows, after the motion of [ERA Residence](https://www.era-residence.com/) by The First The
Last: an arch that opens on a pool, a deep blue sky that turns to evening at a click, flowers that sway at
the edge of the page, a stretch where scrolling goes sideways, and a list of homes to choose from. The
house, its twenty-five nests and everything said about them are invented; nothing here is for sale or for
rent. Built with GSAP and Lenis inside TanStack Start on Cloudflare Workers, served under `/eave/` on the
experiments site (see the repository README).

```bash
pnpm dev      # http://localhost:3209/eave/
pnpm build    # every page prerendered + Worker in .cloudflare/output
```

## How it is put together

- React renders the pages once. `engine/use-page.ts` attaches everything that moves to `data-` attributes
  in one effect and takes it all back when the page is left or motion is switched off.
- `--u` in `styles/base.css` is one unit of the design: 1/1600 of a desktop window, 1/640 of a tablet,
  1/416 of a phone. Every size is a multiple of it, so the layout keeps its proportions.
- `engine/curtain.ts` drives the arch. It is a hole cut in a sheet by CSS masks (`--w` is its width, `--y`
  its top), used for the opening and between pages (`engine/travel.ts`).
- `engine/reveal.ts` splits text just before it comes in and puts it back when it is done.
- `engine/scenes.ts` holds what is tied to scroll: the hero, the sideways track, the overhang, the parallax.
- `engine/chrome.ts` lets each half of the header take the colour of the zone under it (`data-zone`).
- `engine/sway.ts` bends all flower pictures with one WebGL context and copies each to its own canvas.
- `engine/tabs.ts` also changes day to night: two renders of one scene from one camera, faded.
- `lib/nests.ts` is the whole register; the list, the filters and the 25 pages read it.
- With `<html data-motion="off">` (reduced motion, or the switch) `styles/still.css` lays the sideways
  track and the held sections out one under another. Without WebGL the flowers are still pictures.

## Assets

Nothing of the original's media, copy, code or type is used.

- `scripts/blender/` models, plants, lights and renders the house, the rooms, the coast, the flowers and
  the clouds in Blender (Cycles). `kit.py` holds what they share. The renders have no sky.
- `scripts/media.mjs <folder>` paints the skies behind the renders and writes `public/media`.
- `scripts/font.mjs` makes `public/fonts/eave-didone.otf` by narrowing Bodoni Moda (SIL OFL; the licence
  is beside it).
- Type: Eave Didone, Imperial Script and Mona Sans (all SIL OFL, the last two from Fontsource).
- The nests, marks and maps are drawn as SVG in the components.
- The letter goes nowhere: what is typed never leaves the page.
