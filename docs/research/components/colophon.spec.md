# Last page Colophon: pie, last copy, end roll

## Overview
- **Owns (may edit/create):** src/components/pages/colophon.tsx, new files under src/components/colophon/
- **Markup:** `src/components/pages/colophon.tsx`. Screenshots: `docs/design-references/orig-colophon-1440.png`, `orig-colophon-390.png`. Note the live page is taller (in Chrome the colophon block grew to ~5500px with `.pie` 2070px and `.lastcopy` 828px) because script builds parts of it.
- **Interaction model:** scroll-driven + click (observe at https://thefold.news/colophon/ with motion on)

## Styles
All styles are the original's, verbatim, in `src/app/fold.css` (global, class-based). Do not add or change CSS there. Read the selectors that apply to your elements (grep `fold.css` for the class names / data attributes) to know which attributes or classes the CSS animates — set those from React; don't restyle with Tailwind.

## States & behaviours
- **Pie** (bundle 7932–8166 `Pn`, `zn`): `[data-pie]`, `[data-pie-stage]`, `[data-pie-text]`, `.pie__side`, `.pie__word`, `.pie__letter` — type being 'pied' (spilled) as you scroll/click. Port it.
- **Last copy / end roll** (bundle 11708–11918 `mi`, `yi`): `[data-lastcopy]`, `[data-endroll-panel]`, `[data-endroll-open]`, `[data-endroll-throw]`, `.sheet[data-reels]`, `feGaussianBlur` filter. The original's `yi(e, ha)` takes a navigate callback: in the clone, navigating to a roll page should scroll to it (dispatch a click on an `a[href]` with that path, which the shell intercepts).

## Does not own
Halftone drawing, press view.
