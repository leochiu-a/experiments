# Lug

A clone, for study, of [MindMarket](https://mindmarket.com/) by Louis Paquet: a company page told by drawn characters
along a wide road. Here the company moves houses on foot, and everybody in it is an animal. All words, drawings and code
are this repository's own. Built with SVG, GSAP and Lenis inside TanStack Start on Cloudflare Workers, served under
`/lug/` on the experiments site (see the repository README).

```bash
pnpm dev      # http://localhost:3218/lug/
pnpm build    # the pages prerendered + Worker in .cloudflare/output
node scripts/sheet.mjs out.png [names] [times]   # the figures side by side, at several moments
```

## How it is put together

- A figure is a function of time that returns a flat list of SVG shapes (`figures/`). The server renders it at 0, which is
  also its still version. `engine/players.ts` runs one clock for the figures on screen and writes only the attributes
  that changed.
- `figures/kit.ts` has the few things every figure is made of: `tube` (a limb with its own outline), `joint` (where a
  knee goes, given a hip and a foot), shoes, paws, eyes and mouths.
- `engine/road.ts` lays the road: two very thick strokes, uncovered so that the tip stays at the same height in the
  window. The second stroke crosses over the first and casts a shade on it.
- The crew is `position: sticky; bottom` in a track that ends beside the first paragraph, so it waits on the lower edge of
  the window and then travels with the page without passing over any words.
- `engine/use-page.ts` ties a page to its scroll and undoes it all when the page is left. Below 1000 px the road has its
  own drawing and everything follows in one column.
- Pages change with the browser's View Transitions (`router.tsx`, `styles/base.css`). The header is a group of its own and
  stays.
- "What have you got?" is a sum done in the page. Nothing is sent.
