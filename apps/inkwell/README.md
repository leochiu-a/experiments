# Inkwell

A drawing nobody coloured walks through thirteen woodcut panels to find ink, after the motion of
[santionispirits.com](https://santionispirits.com/) by Active Theory: a gate that asks first,
panels whose 3D scenes scroll with the page, insets, a hand that reaches for a humming disc, three
bottles, a glass to fill, a robe that soaks up the colour you picked, and a collection page with a
bottle on a carousel. Built with three.js inside TanStack Start on Cloudflare Workers, served under
`/inkwell/` on the experiments site (see the repository README).

```bash
pnpm dev      # http://localhost:3207/inkwell/
pnpm build    # the page prerendered + Worker in .cloudflare/output
```

## How it is put together

- The page scrolls natively (Lenis). Each `[data-scene]` section is a 3D world whose z = 0 plane
  moves with the document; one fixed canvas draws the worlds in view (`engine/stage.ts`).
- `engine/ink.ts` is the drawing: hatching by light, ragged thresholds, flat colour. The stage then
  draws outlines from normals, depth and ids, the hand-drawn frames and the paper.
- `engine/scenes.ts` has the thirteen story panels, `engine/shelf.ts` the poster and the bottle,
  `engine/pilgrim.ts` the figure. His clothes are sheets moved each frame by `engine/cloth.ts`.
- `engine/content.ts` holds the captions, the inks and the section heights the scenes are laid out on.
- `components/keys.tsx` gives the keyboard what the pointer does: Tab goes to each scene with something
  to do, Enter starts and ends a hold, the arrow keys move the hand.
- Reduced motion or no WebGL2 (`<html data-motion="off">`) shows the comic as still pages.

## Assets

Nothing of the original's media, models, code or type is used.

- `scripts/sculpt.mjs` models the head, hair, hood, hands, foot and stones from distance fields into
  `public/models/pilgrim.bin`.
- `scripts/font.mjs` builds the display face from Amarante (SIL OFL, `public/fonts/OFL.txt`).
- `scripts/stills.mjs` takes the still pages' pictures from the running app; run it again after
  changing a scene.
- Sound is synthesised in `engine/sound.ts`; there are no audio files.
