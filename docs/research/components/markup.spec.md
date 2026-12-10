# Page 3 Markup: the blue-pencil desk

## Overview
- **Owns (may edit/create):** src/components/pages/markup.tsx, new files under src/components/markup/
- **Markup:** `src/components/pages/markup.tsx`. Screenshots: `docs/design-references/orig-markup-1440.png`, `orig-markup-390.png`.
- **Interaction model:** click/drag (observe at https://thefold.news/markup/)

## Styles
All styles are the original's, verbatim, in `src/app/fold.css` (global, class-based). Do not add or change CSS there. Read the selectors that apply to your elements (grep `fold.css` for the class names / data attributes) to know which attributes or classes the CSS animates — set those from React; don't restyle with Tailwind.

## States & behaviours
- **Markup desk** (bundle 7273–7520 `yn`, `Cn`, `wn`): `[data-markup]`, `[data-markup-copy]`, `[data-markup-source]`, `[data-markup-said]`, `[data-mark]`, `[data-word]`, `.markup__field`, `[data-point]`, `[data-markup-reset]`. Marks map to tags `{ strike: del, italic: em, bold: strong, insert: ins }`. Port the whole interaction (choosing a mark, marking words, what is 'said', reset), keyboard support and aria-live as in the original.
- Desk figure canvas interplay (bundle 7224–7273 `vn`, selector `canvas[data-halftone="markup"]`): report if the desk needs anything from the Halftone component.

- **Obey marks** (bundle 7633–7932 `Nn`): `[data-obey]`, `.obey__mark`, `.obey__note`, `.obey__letter`, SVG drawn marks; `[data-obey='caret']:not([data-obeyed])` (bundle ~12700). Only markup.tsx carries `[data-obey]`.

## Does not own
Halftone drawing.
