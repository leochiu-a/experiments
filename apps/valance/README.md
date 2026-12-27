# Valance

A clone, for study, of [Terminal Industries](https://terminal-industries.com) by REJOUICE: a company page that opens
with a film of a lorry yard turning into a scan. Here it is the yard office of a toy railway under a bed. The railway, its
words, models, pictures and code are this repository's own; nothing of the original is in it, and there is no company, no
customer and no figure that means anything. Built with Blender, WebGL2, GSAP and Lenis inside TanStack Start on Cloudflare
Workers, served under `/valance/` on the experiments site (see the repository README).

```bash
pnpm dev      # http://localhost:3221/valance/
pnpm build    # the pages prerendered + Worker in .cloudflare/output

# The pictures, the film and the scan (about forty minutes on an M3), then what the page loads:
scripts/blender/all.sh <folder>
node scripts/media.mjs <folder>
```

Fonts: Host Grotesk and Martian Mono (OFL).

## How it is put together

- `scripts/blender/toys.py` makes every toy twice: as a mesh, and as the wires of the same thing. `yard.py` is the scene,
  `flight.py` the way of the camera. It writes `scan/flight.json` (240 cameras, wide and tall), `wires.bin` and `points.bin`.
- `engine/opening.ts` shows the film (144 pictures, `engine/film.ts`) and draws the wires over it live, through the camera of
  the picture that is on screen. After the film has gone dark the same camera flies on through the wires; steam then lies down
  as the lines of a grid. `engine/glsl.ts` has the shaders.
- `engine/board.ts` is the yard from above on a 2D canvas: one photograph of the empty floor, the trains as cut-outs with
  their shadows, and the same scan flattened. Four steps, four parts of the yard.
- `engine/lit.ts` sets text letter by letter with the scroll.
- `lib/copy.ts` has all the words, `lib/lateness.ts` the arithmetic. The ticket stays in the page; nothing is sent.
- With reduced motion the opening is its first picture with the three sentences on it, and the board a still.

One page of the reference's inner template is built, `/signal/`.
