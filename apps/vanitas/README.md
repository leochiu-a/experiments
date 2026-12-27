# Vanitas · The Still Life Edition

A clone, for study, of [The Renaissance Edition](https://www.shopify.com/editions/winter2026): release notes hung in a
gallery of oil paintings that turn into one another as the page scrolls. Here the product is things that do not move: a
candle, a bowl of fruit, a glass, a watch, some flowers and a skull. All words, pictures and code are this repository's
own. Built with WebGL2, Lenis and Blender inside TanStack Start on Cloudflare Workers, served under `/vanitas/` on the
experiments site (see the repository README).

```bash
pnpm dev      # http://localhost:3216/vanitas/
pnpm build    # the page prerendered + Worker in .cloudflare/output
```

## How it is put together

- One fixed canvas lies behind the page. `engine/story.ts` measures where the chapters, the sheets of paper and the
  panels are, and answers from the scroll alone which painting is on the wall, how far it has passed into the next, and
  where the paper lies. It keeps no state, so every position can be opened with one `scrollTo`.
- `engine/easel.ts` paints that answer. A painting is three to ten cut-out layers (`lib/scenes.ts`) at different depths,
  each with what it does by itself: swinging fruit, a rolling ball, a pinwheel, a flame, a watch that shows the time.
  Two paintings go to two targets; `engine/glsl.ts` finds the drawing under the paint, lets a hot front run from one to
  the other, and tears the paper. Only the painting on the wall and its two neighbours stay in GPU memory.
- The paper is drawn by the canvas and laid out by the browser: `[data-paper]` has no background of its own.
- `engine/nav.ts` takes the title page apart and puts it back together as the index in two corners. Every part of it,
  and of the bar, is dark on paper and light on paint by itself.
- A click in the index does not scroll past everything: the page fades, the painting you left passes straight into the
  one you asked for, and the page comes back there.
- `engine/works.ts` is the watch coming apart: 48 pictures on a canvas that stands still.
- `components/` holds the chapters and their small demonstrations; `lib/edition.ts` nearly all the words, which are also
  what the search looks through.
- Motion off ("Hold still", reduced motion, no WebGL2): photographs of the same paintings, paper torn with a
  `clip-path`, no canvas and no waiting (`styles/still.css`).

## Assets

- `scripts/blender` models, lights and paints everything in code: `still.py` is the kit (it borrows
  `apps/eave/scripts/blender/kit.py`), `scenes.py` and `extra.py` the seven paintings, `works.py` the watch taken apart.
  Each layer is rendered with the others only casting light and shadow on it, then smoothed into strokes by a Kuwahara
  filter. `all.sh <folder>` renders all of it, about half an hour on an M3.
- `scripts/media.mjs` cuts the layers and writes `lib/paintings.json`; `scripts/extras.mjs` makes the rest.
- `scripts/check.mjs` uses the page like a reader, by mouse, finger and keyboard; `scripts/shots.mjs` photographs any
  scroll positions; `scripts/poster.mjs` makes the poster.
- Type: Hanken Grotesk, Instrument Serif and Pinyon Script (all OFL), from Fontsource.

## Left out

Shopify's products, demos and films, six of its twelve chapters (this one repeats the same templates with other
content), the regional and account links, and its sign-up. The past editions in the menu are only names.
