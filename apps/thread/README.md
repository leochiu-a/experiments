# One Thread

One long scroll through six WebGL worlds joined by a red thread, cloned from the motion of
[ysuriadesign.co](https://ysuriadesign.co/): a gate that asks for sound, volumetric fog and dust,
a green memory world of ruins and grass, a red desert with a floating frame, the work chapter
where cards fly past a cracking glass egg, a figure that wakes, charges and flies, and a finale
that tears the picture apart before the footer. Built with three.js inside TanStack Start on
Cloudflare Workers, served under `/thread/` on the experiments site (see the repository README).

```bash
pnpm dev      # http://localhost:3206/thread/
pnpm build    # the page prerendered + Worker in .cloudflare/output
```

## How it is put together

- `src/engine/` is the original's app code (`docs/research/source/assets/`, the part of its Vite
  bundle after three.js and its addons), cut out by `docs/research/extract.mjs`, renamed with
  `docs/research/names-*.txt` and split into one module per world or system by
  `docs/research/split.mjs`, then typed by hand as strict TypeScript (each world is its own
  `World` subtype; `worlds.ts` returns them as a typed tuple). three.js and its addons are imported from the `three` package
  (0.187; the original bundled r186). `engine/main.ts` is the boot, the scroll story and the frame
  loop; its debug switches (`?slots`, `?perf`, `?rec`, free camera) are gone. `?q=low|high` stays.
- `src/components/scene.tsx` is the original's body markup; the engine fills it from JavaScript.
- `src/styles/style.css` is the original stylesheet with its face swapped for Geist.
- Content is ours (`engine/content.ts`): the chapters tell how these experiments were made, the
  work chapter shows Contour, The Fold, Orbit and Maison Crumb, and the counters count this site.
- The figure is `engine/mannequin.ts`: a jointed wooden-mannequin body built from lathed limbs
  and ellipsoids on the same 20-bone rig as the original's scanned figure (bone names, rest
  pose and proportions read from it), so the original's poses drive it unchanged.
- The scene is fill-rate bound, so `engine/resolution.ts` adapts the render scale: it starts at
  1.25 on hi-DPI screens, steps down after a slow second, up only after four fast ones, and stops
  rising after two drops (each change reallocates every post-processing target). The original
  started at 1.5 and kept flipping between sizes, which stalled for up to seconds at a time.

## Media

Nothing of the original's media is used. `scripts/media.mjs` cuts the work pictures and the
Maison Crumb loop from Orbit's experiment shots (`public/media/work`). `scripts/music.mjs`
synthesises the two music loops (`public/media/audio`) from a seed: a filtered pad, sub bass,
soft drums and an echoed arpeggio.

## Motion off

With reduced motion or without WebGL2, `<html data-motion="off">`: no engine module loads and the
page shows its still version (`components/still.tsx`, `styles/still.css`): the intro, each
chapter with its numbers, the work with pictures and links, the finale and the footer. Changing
the system setting reloads.
