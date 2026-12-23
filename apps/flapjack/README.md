# Flapjack

A workshop for flip-dot boards, after the motion of [Lama Lama's own site](https://lamalama.com/): one
glyph on a 4 × 4 grid that does all the shading, a list of work whose rows open in place, cards that dock
at the edge, a bar that talks. The workshop, its boards and its clients are invented; nothing here is
for sale. Built with GSAP and Lenis inside TanStack Start on Cloudflare Workers, served under
`/flapjack/` on the experiments site (see the repository README).

```bash
pnpm dev      # http://localhost:3210/flapjack/
pnpm build    # every page prerendered + Worker in .cloudflare/output
```

## How it is put together

- React renders the pages once. `engine/use-page.ts` attaches everything that moves to `data-` attributes
  in one effect and takes it all back when the page is left.
- `lib/glyph.ts` is the whole tone system: the sixteen squares of an F and the order they light in. The
  shaders read it as sixteen shades of grey, so the opening, the page change, the backdrops and every
  picture coming in are the same pattern at different sizes.
- `engine/gl/backstage.ts` is one fixed canvas behind the page. It draws what the page leaves room for:
  the ground, the wide backdrops, and each `[data-pic]` in place of its `<img>`. An idle page draws nothing.
- `engine/gl/field.ts` remembers where the pointer went, on a coarse grid; the pictures and the ground are
  stirred by it. Press and hold on a picture to break it up.
- `engine/wipe.ts` is a second canvas on top, for the opening and between pages (`engine/travel.ts`).
- `engine/reveal.ts` splits text into lines or scrambles it, just before it comes in.
- `engine/cases.ts` opens a row of the list with GSAP Flip. `engine/docks.ts` stacks the cards at the edge.
- `engine/header.ts` is the bar: its message and mark follow the section in view; the menu and the letter
  live inside it. `engine/dialogs.ts` is the film and the deck, as native dialogs.
- On touch screens the canvas draws a picture only while it comes in, then hands over to the `<img>`.
  Without WebGL, or with reduced motion, the `<img>`s are simply there.

## Assets

Nothing of the original's media, copy, code or type is used.

- `scripts/photos.mjs` makes the photographs: a path tracer in a fragment shader (`scripts/photos/`), run in
  Chromium through Playwright. Needs a GPU; a picture takes between a second and half a minute.
- `scripts/films.mjs` saves a still of every moving picture, from the shader that also plays them.
- Type: Inter Tight and Sometype Mono (both SIL OFL, from Fontsource).
- The letter goes nowhere: what is typed never leaves the page.
