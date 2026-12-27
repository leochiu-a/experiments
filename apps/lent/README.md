# Lent

A clone, for study, of [Tracing Art](https://www.getty.edu/tracingart/) by Resn for the Getty: a long scroll that follows
real paintings through an archive of real sales. Here it is the register of sixty years of borrowing on Pottle Row, a street
that does not exist. The street, its people, the things, the records and every figure are invented and the page says so; no
picture, word or record of the original is in it. Built with Blender, WebGL2 and Lenis inside TanStack Start on Cloudflare
Workers, served under `/lent/` on the experiments site (see the repository README).

```bash
pnpm dev      # http://localhost:3222/lent/
pnpm build    # the page prerendered + Worker in .cloudflare/output

# The pictures (about twenty minutes on an M3), then what the page loads:
scripts/blender/all.sh <folder>
node scripts/media.mjs <folder>
```

Fonts: Newsreader and Instrument Sans; the hand in the ledger is La Belle Aurore (all OFL).

## How it is put together

- `lib/register.json` is the list of sixty-four things: what Blender models (`scripts/blender/things.py`), the order of the
  sheets, and the record cards. `lib/copy.ts` has every other word.
- `engine/story.ts` is the one loop: scroll position, then the scenes, then the pictures behind them. It draws only when
  something moved.
- `engine/crowd.ts` says where each of up to 1,143 pictures is, as a function of the scroll position alone: the ribbon of the
  opening, the drifting field, rings of ten and of five, a disc and its parts. One picture stands for four loans, so the
  counts on the page and in the picture agree. `engine/sprites.ts` draws them in one call from a texture array.
- `engine/scenes.ts` moves what is in the document: the framed picture that fills the window, the ledger, the names.
- `engine/cues.ts` fades every text in and out by its `data-cue="from to"`, in windows, and reports the boxes that have to
  stay clear; the crowd fades where it would lie behind words.
- `scripts/ledger.mjs` writes the two pages of the ledger, `scripts/blender/scenes.py` puts them on paper.
- With reduced motion the page is a plain document of the same texts and pictures. Without WebGL2 it scrolls the same way
  with a shelf of things in place of the crowd.
