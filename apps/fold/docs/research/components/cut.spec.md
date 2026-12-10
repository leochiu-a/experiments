# Page 5 Cut and paste: the scissors desk

## Overview
- **Owns (may edit/create):** src/components/pages/cut-and-paste.tsx, new files under src/components/cut/
- **Markup:** `src/components/pages/cut-and-paste.tsx`. Screenshots: `docs/design-references/orig-cut-and-paste-1440.png`, `orig-cut-and-paste-390.png`.
- **Interaction model:** click/keyboard (observe at https://thefold.news/cut-and-paste/)

## Styles
All styles are the original's, verbatim, in `src/app/fold.css` (global, class-based). Do not add or change CSS there. Read the selectors that apply to your elements (grep `fold.css` for the class names / data attributes) to know which attributes or classes the CSS animates — set those from React; don't restyle with Tailwind.

## States & behaviours
- **Cut desk** (bundle 4089–4513 `Ye`): `[data-cut]`, `[data-cut-sheet]`, `[data-cut-note]`, `[data-cut-said]`, `[data-cut-source]`, `[data-cut-reset]`, `[data-cut-send]`, `[data-cut-line]`, `[data-slip]`, `[data-cut-word]`, `.cut__scissors` (custom cursor). Words of the clippings can be cut out and pasted up into a note; keyboard (`#cut-keys`), reset, send. Port all of it including the scissors cursor and the slip animations.

## Does not own
Halftone drawing.
