# Halftone pictures

## Overview
- **Owns (may edit/create):** src/components/halftone.tsx (replace the stub body; keep the exported props), new files under src/lib/halftone/
- **Markup:** Used in page components as `<Halftone scene=… duo=… pitch=… loop=… label=… />` (14 scenes; see `HalftoneScene`). Keep rendering a `<canvas>` with the same data attributes, because the original CSS and other behaviours select `canvas[data-halftone]`.
- **Interaction model:** static (stills) + time-driven (scenes with `loop`, seconds per loop) + visibility (only animate in view)

## Styles
All styles are the original's, verbatim, in `src/app/fold.css` (global, class-based). Do not add or change CSS there. Read the selectors that apply to your elements (grep `fold.css` for the class names / data attributes) to know which attributes or classes the CSS animates — set those from React; don't restyle with Tailwind.

## States & behaviours
- Port the renderer (bundle 6170–6480: `xt`, `Ct`, `Dt`, `Ot`, `kt`, `At`, `Mt`..`qt`) and every scene drawing (bundle 4903–6170: `front` 5008, `web` 5224, `markup` 5294, `leading` 5360, `cut` 5407, `clock` 5591, `correct` 5638, `candle` 5693, `glass` 5786, `bell` 5822, `links` 5901, `tag` 5978, `leads` 6039, `paste` 6087; shared helpers 4903–5008). Rewrite readably in TypeScript (clear names, typed), keep the maths identical so the pictures match.
- Dot screen at 45°, pitch from the `pitch` prop else the `--dot-pitch` CSS var (default 6; the review panel can change it), black + optional duo ink (yellow/cyan/magenta — take the ink colours from `fold.css` custom properties so night edition works), `html[data-lattice]` shows the lattice. Size to the canvas's CSS box with devicePixelRatio; redraw on resize (ResizeObserver) and on `fold:proof`.
- Loops run only while on screen (IntersectionObserver) and only while motion is on (`useMotion()` from `@/lib/proof`); with motion off draw the still frame the original draws.
- Front-page behaviour (bundle 6480–6552 `Xt`) and desk figures (bundle 7224–7273 `vn`): if they change how a halftone is drawn (e.g. a scene parameter driven by scroll or by a desk), expose it as a prop or an imperative handle and document it in your report; the page builders will wire it.
- Compare against `docs/design-references/orig-front-1440.png` (front scene, markup/leading/cut minis, clock, correct, candle, glass, bell), `orig-web-1440.png` (web, links), `orig-markup-1440.png` (markup, tag), `orig-leading-1440.png` (leading, leads), `orig-cut-and-paste-1440.png` (cut, paste).

## Does not own
Page markup.
