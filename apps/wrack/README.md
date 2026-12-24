# Wrack

An original piece, not a clone. Scroll does not move a page, it lowers the sea: the water leaves the window, you walk
down after it, and what it uncovers gets older the further out it goes. At low water the tide turns, takes what you wrote
in the sand, and sets the first sentence down in another order. Built with WebGL2 and Lenis inside TanStack Start on
Cloudflare Workers, served under `/wrack/` on the experiments site (see the repository README). The idea, the reasons
and the table of the tide are in [docs/motion-spec.md](docs/motion-spec.md).

```bash
pnpm dev      # http://localhost:3214/wrack/
pnpm build    # the page prerendered + Worker in .cloudflare/output
```

## How it is put together

- `engine/tide.ts` turns the scroll into the waterline and the place of the window on the beach. Everything else follows
  from those two, so any moment opens with one `scrollTo`.
- `engine/sea.ts` draws it in four passes (`engine/glsl.ts`): what the sand remembers (wet film, foam, the reader's
  marks, on a coarse map of the whole beach) → heights of letters and things → the shape and shadows of the sand → the
  picture through the water. The water table under the beach sinks slower than the sea, which is why letters and
  grooves hold water.
- The page is laid out by the browser. `engine/layout.ts` reads where every letter and word stands; the sea draws them
  there, and the real text lies over it, unseen, to be selected and read aloud.
- `engine/marks.ts`: mouse, pen, finger and arrow keys. A finger that scrolls marks the sand on its way.
- `engine/sound.ts` is noise through filters, on the same waves as the picture. Silent until asked.
- With reduced motion or without WebGL2 (`<html data-motion="off">`, `styles/still.css`) it is an ordinary page with
  photographs.

## Assets

- `scripts/blender/things.py` makes the boot, forks, bottle, key and chair in code and renders colour, height and shadow
  (`scripts/blender/all.sh`); `scripts/things.mjs` packs them into `public/things`.
- `scripts/stills.mjs` takes the photographs of the still page and the poster from the running page, and
  `scripts/frames.mjs` a sheet of any moments, to look at.
- `scripts/readable.mjs` scrolls through the whole tide and measures the foam on every word that is out of the water.
- Type: Rammetto One and Atkinson Hyperlegible Next (both OFL), from Fontsource.
