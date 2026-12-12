# Orbit

A portfolio of the experiments on this site, cloned from the motion of
[herasymenkox.com](https://herasymenkox.com/): a full-screen WebGL slider with a displacement
transition, a curved gallery strip, a three.js sphere of cards, case pages that open out of the
picture, a preloader wall, and a veil between pages. Built with TanStack Start on Cloudflare
Workers, served under `/orbit/` on the experiments site (see the repository README).

```bash
npm run dev       # http://localhost:3204/orbit/
npm run build     # the three pages prerendered + Worker in .cloudflare/output
```

## How it is put together

- `src/engine/` is the original's own ES modules (`docs/research/source/js`), ported nearly as they
  are: they read `window.gsap` (set by `engine/globals.js`) and `three` from npm. Each route renders
  the original markup and imports its page module (`entry-*.js`) once motion is on.
- `src/styles/` is the original stylesheet with its licensed faces swapped for free ones:
  PP Neue Montreal → Hanken Grotesk, PP Neue Montreal Mono → DM Mono, FH Phemister → Cormorant.
- Content is ours: the works are the experiments on this site (`engine/data.js`), the name and
  clock are Leo Chiu in Taipei, and the profile and connect pages say what this site is.
- `src/lib/pre-paint.ts` runs before paint: the motion switch, the original's skip-the-preloader
  rule, and its page transition (`transition.js`).

## Media

Nothing of the original's media is used. `scripts/media.mjs` cuts screenshots of each experiment
into the original's sizes (case pictures, orbit cards, preloader tiles, profile stacks) and the
crumb clip into the slider's film; `scripts/assets.mjs` generates the displacement texture, the
click sound and the "L" monogram (Cormorant SemiBold Italic).

## Motion off

With reduced motion or without WebGL, `<html data-motion="off">`: no page module starts, the work
page lists every work with its case page content, and the profile, connect and 404 pages show
their text as plain, scrolling pages (`styles/still.css`). Changing the system setting reloads.
