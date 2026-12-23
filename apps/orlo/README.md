# Orlo

The launch of a plant saucer, after the motion of [Oryzo AI](https://oryzo.ai) by Lusion: one object that
leaves the workbench, turns in the dark, rests in a hand, comes out of a wrapper, is worn by garden gnomes,
takes the heat and turns over with a message underneath, in sixty windows of scrolling. The saucer, its
reviews and its open weights are invented; nothing is for sale, and what is typed stays in the page. Built
with three.js and Lenis inside TanStack Start on Cloudflare Workers, served under `/orlo/` on the experiments
site (see the repository README).

```bash
pnpm dev      # http://localhost:3213/orlo/
pnpm build    # the page prerendered + Worker in .cloudflare/output
```

## How it is put together

- One fixed canvas lies behind the whole page. `engine/story.ts` reads the scroll once a frame as `v`, in windows,
  and hands it to `engine/director.ts`, which knows where the camera and the saucer are at every `v`.
- Elements say when they are there: `<Show at="22 23.65">`. The words inside come in by CSS (`Split`,
  `styles/base.css`).
- `engine/bench.ts` is the workbench: baked in Blender to a few textures, with the camera free to move. The saucer
  on it is live (`engine/saucer.ts`), so its shadow and its light are formulas, not a shadow map.
- Away from the bench, things are placed in pixels in front of the camera (`engine/air.ts`, `engine/hand.ts`), so
  the saucer meets frames and titles that the page lays out. `engine/profile.ts` holds the outline that both the
  model and its shading are made from.
- The magazine cover is a window on the live bench: the scene is cut to the frame, and the frame grows to the page.
- `engine/curve.ts` draws the circles, their handles and the word they turn into.
- With reduced motion or without WebGL (`<html data-motion="off">`, `styles/still.css`) nothing is
  pinned, three.js is not loaded, and pictures of the scene lie behind each part.

## Assets

Nothing of the original's media, copy, models, code or type is used.

- `scripts/blender/`: `clay.py` has the saucer and its clay, `bench.py` bakes the workbench, `pictures.py` renders
  the photographs. They share `apps/eave/scripts/blender/kit.py`.
- `scripts/art/draw.mjs` draws the labels, prints, charts and chalk sketches; `scripts/fronds.mjs` the shadow of the
  leaves; `scripts/cells.mjs` the texture of the grip test; `scripts/media.mjs` brings it all into `public/`;
  `scripts/obj.mjs` writes the model to download; `scripts/shoot.mjs` takes the stills, the cover and the film from
  the running page.
- The hand is the one modelled for [Spare](../spare).
- Type: Hanken Grotesk, Literata, DM Mono and Caveat (all OFL), from Fontsource.

## Left out

The original's sound, the separate page of its open-weight model, a newsletter that reaches anybody (the field
here only answers), and its long preloader.
