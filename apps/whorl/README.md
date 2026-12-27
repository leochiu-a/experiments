# Whorl

A clone, for study, of [Lando Norris](https://landonorris.com/) by OFF+BRAND.: the home page of somebody who races. Here
that is Otis, an invented garden snail. All words, pictures and code are this repository's own; no person, team, result
or helmet of the original is in it. Built with raw WebGL2, GSAP and Lenis inside TanStack Start on Cloudflare Workers,
served under `/whorl/` on the experiments site (see the repository README).

```bash
pnpm dev      # http://localhost:3219/whorl/
pnpm build    # the pages prerendered + Worker in .cloudflare/output
scripts/blender/all.sh <folder>     # every picture as PNG (Blender 5.2)
node scripts/media.mjs <folder>     # those PNGs to public/img
```

## How it is put together

- `engine/dress.ts` holds two photographs from one camera, Otis bare and Otis dressed. The pointer stamps cones into a
  small texture of heights that sinks a little at every step; where it stands above half, the second photograph shows.
  Left alone, the trail wanders by itself. Without WebGL2, or with reduced motion, a button changes the still picture.
- `engine/cover.ts` is the loader and the way between pages: a spiral stroke so wide that its turns touch. Its dash winds
  up over the window and unwinds from the middle.
- `engine/scenes.ts` has everything the scroll drives, `engine/words.ts` the two ways a line of text appears.
- The ground is one colour for the whole window. A section names its own (`data-ground`) and the change is timed, not
  scrubbed, so words are never read on a half-way colour. The header has a solid ground whenever it lies over the page.
- Each cell of the twelve coats is a button: hover, focus or a tap shows the shell worn.
- `scripts/blender/snail.py` makes Otis from one distance field (openvdb), `liveries.py` paints the shell and helmet with
  numpy, `shots.py` is the camera work. It borrows `kit.py` from `apps/eave`.
