# Mizzle

A clone, for study, of the home page of [Anime.js](https://animejs.com/) by Julian Garnier: a machine with a round glass that
turns out of its shell, is planned in an editor, shows eight things on its glass and comes apart on paper. Here it is Mizzle, a
machine that makes weather indoors. The machine, its parts and its teaspoons are invented and the page says so; no picture,
model, word or code of the original page is in it. The library itself is used (`animejs`, MIT, from npm). Built with three.js, a
2D canvas and anime.js inside TanStack Start on Cloudflare Workers, served under `/mizzle/` on the experiments site (see the
repository README).

```bash
pnpm dev      # http://localhost:3224/mizzle/
pnpm build    # one page prerendered + Worker in .cloudflare/output

# The stills for the page without motion, taken from the built page (pnpm exec vite preview):
node scripts/stills.mjs http://localhost:3224/mizzle/
```

Fonts: Bai Jamjuree and Sometype Mono (OFL).

## How it is put together

- `lib/copy.ts` has the words and the eight weathers, `lib/story.ts` the timetable in window heights. The markup
  (`data-cue="from to"`) and the engine read the same numbers.
- `engine/poses.ts` is one paused anime.js timeline over plain numbers: turns, size, paper, where each stave and part is.
  `engine/main.ts` seeks it to the scroll position and paints. Any moment can be opened by scrolling there.
- `engine/machine.ts` builds the machine from lathes and boxes. Three flat tones and a line on each hard edge; one uniform
  turns it into a pencil drawing on paper.
- `engine/faces.ts` draws the ring and the eight weathers on a 2D canvas that lies on the machine as a texture, so it tilts
  with it. `engine/glass.ts` has the pictures whose pieces are moved by anime.js.
- The desk is HTML with a hole in it. It starts so large that the hole is the window; the scene is drawn into the hole's box.
- With reduced motion, or without WebGL2, the page is a plain document of the same texts with stills.
