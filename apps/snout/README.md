# Snout

A clone, for study, of [Ponpon Mania](https://ponpon-mania.com/) by Patrick Heng and Justine Soulié: an interactive
comic. Here it is about Dot, a star-nosed mole who digs upwards. Story, characters, drawings, lettering and code are this
repository's own; nothing of the original is in it. Built with Canvas 2D, three.js and GSAP inside TanStack Start on
Cloudflare Workers, served under `/snout/` on the experiments site (see the repository README).

```bash
pnpm dev      # http://localhost:3220/snout/
pnpm build    # the pages prerendered + Worker in .cloudflare/output
```

There are no picture files. Fonts: Bagel Fat One and Grandstander (OFL).

## How it is put together

- `art/pen.ts` is an ink pen for a 2D canvas: a shape is a list of points, its outline a slightly larger shape in ink
  below it, so lines swell and thin. `beat` changes eight times a second and makes them breathe.
- `art/cast.ts` has the three characters as functions of a pose, `art/places.ts` soil, sky and lost things,
  `art/letters.ts` speech and noises, `art/pages.ts` the panels, `art/covers.ts` the matchbox labels. None of them touches
  the DOM. `wash` turns every colour into one of four inks for the pages below ground.
- `lib/story.ts` holds the words once: the panels draw them, and screen readers get them with a description of each panel.
- `engine/home.ts` is the first screen, one 2D canvas seen through a mole's hand. `engine/shelf.ts` (boxes) and
  `engine/reader.ts` (pages) are three.js scenes on `engine/stage.ts`, where one unit is one CSS pixel. The reader keeps
  four canvases for seven pages and draws at most one of them per frame.
- `engine/passage.ts` is the way between pages: the hand shuts, or a curtain goes over. It waits for the next scene.
- With reduced motion or without WebGL2 the boxes are a list and the chapter is a column of pages, drawn once.

Only the first chapter is drawn; the other four boxes say so.
