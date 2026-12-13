# Syllabus

A season of lectures on how these experiments move, cloned from the motion of
[grids03.obys.agency](https://grids03.obys.agency/): a preloader that builds a modular word out of
rectangles and hands it to the header, a lecture list on ruled lines, cards whose pictures open,
drift and ripple under the pointer (WebGL), a pinned scene that sets up a grid's columns, gutters
and margins, a saying whose letters fly into place, an about table, and a finale where the word
follows the pointer. Built with TanStack Start on Cloudflare Workers, served under `/syllabus/` on
the experiments site (see the repository README).

```bash
pnpm dev      # http://localhost:3205/syllabus/
pnpm build    # the page prerendered + Worker in .cloudflare/output
```

## How it is put together

- `src/engine/` is the original's app code (`docs/research/source/app.js`, the part of its Vite
  bundle after gsap, Lenis and OGL), renamed with `docs/research/names.txt` and split into one
  module per scene by `docs/research/split.mjs`. It builds everything from JavaScript, as the
  original does; `routes/index.tsx` only renders the preloader, the intro copy and the still page.
- `src/styles/style.css` is the original stylesheet with its licensed face (Obys Sans) swapped for
  Inter Tight.
- Content is ours (`engine/content.js`): each lecture is a chapter of the motion-site notes that
  built these experiments, timed at reading speed; the word is MOTION, set in the original's module
  grid (`engine/logo.js`); the saying is "Eases are just tools…but these tools are…powerful".
- `engine/frames.js` lets gsap's ticker sleep once nothing moves (the original runs it forever), so
  an idle page draws no frames of its own. ScrollTrigger still keeps its empty
  `requestAnimationFrame` loop.

## Media

Nothing of the original's media is used. `scripts/media.mjs` screenshots the experiments on the
live site, cuts them to the original's picture sizes in grayscale (`public/media/pictures`), and
records the trailer from four of them (`public/media/trailer.mp4`).

## Motion off and phones

With reduced motion, `<html data-motion="off">`: no engine module loads and the page shows its
still version (`components/still.tsx`, `styles/still.css`): the word, every lecture with its
picture, the saying and the about copy. Changing the system setting reloads. Without WebGL the
pictures stay plain images, as in the original. Below 1200px wide or on touch screens the engine
shows the original's phone stub.
