# Dollop

A clone, for study, of [Montfort](https://mont-fort.com/) by Immersive Garden: one sky behind the whole site, from a mountain
in the clouds down past a ship, round a globe and in under the leaves, and a flight along the range from page to page. Here
it is the Dollop Alpine Club, whose members are one centimetre tall and climb Sunday lunch. The club, its mountains and its
huts are invented and the page says so; no picture, word, sound or code of the original is in it. Built with Blender, WebGL2
and Lenis inside TanStack Start on Cloudflare Workers, served under `/dollop/` on the experiments site (see the repository
README).

```bash
pnpm dev      # http://localhost:3223/dollop/
pnpm build    # four pages prerendered + Worker in .cloudflare/output

# The pictures, then what the pages load:
scripts/blender/all.sh <folder>
node scripts/media.mjs <folder>
```

Font: Jost (OFL).

## How it is put together

- `lib/copy.ts` has the words and, for each mountain, its picture, its liquid and what floats on it. The three mountain
  pages are one template, `components/peak.tsx`.
- `engine/tour.ts` is the one loop, mounted in the root so that the canvas outlives a page change. A page announces itself
  with `useArrival`; the tour then flies there in grey through falling salt, and the colours run down from the summit.
- `engine/scenes.ts` turns the scroll position into a `Look`: which scenes are seen, where and in what light. It remembers
  nothing, so any position can be opened directly.
- `engine/world.ts` draws a `Look`. Mountains are cut-out renders standing at different depths; puffs of steam (one instanced
  call from a texture array) are drawn between them, back to front. `engine/glsl.ts` has the shaders: the sprout from two
  equirectangular maps, the liquids from above, the parsley, the salt.
- Words marked `data-read` keep their surroundings calm: pictures fade and ripples lie flat behind them. Place names on the
  sprout stay hidden while they would cross a text.
- `engine/sound.ts` makes the simmering when asked to; there are no sound files.
- With reduced motion the pages are plain documents of the same texts with still pictures; without WebGL2 they scroll the
  same way with those stills.
