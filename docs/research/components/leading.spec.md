# Page 4 Leading: pull the leads

## Overview
- **Owns (may edit/create):** src/components/pages/leading.tsx, new files under src/components/leading/
- **Markup:** `src/components/pages/leading.tsx`. Screenshots: `docs/design-references/orig-leading-1440.png`, `orig-leading-390.png`.
- **Interaction model:** drag/click (observe at https://thefold.news/leading/)

## Styles
All styles are the original's, verbatim, in `src/app/fold.css` (global, class-based). Do not add or change CSS there. Read the selectors that apply to your elements (grep `fold.css` for the class names / data attributes) to know which attributes or classes the CSS animates — set those from React; don't restyle with Tailwind.

## States & behaviours
- **Leading desk** (bundle 6615–6753 `nn`): `[data-leading]`, `[data-leading-forme]`, `[data-leading-copy]`, `[data-leading-said]`, `[data-leading-source]`, `[data-lead]`, `[data-lead-all]`, `[data-gap]`. Port the interaction exactly (pulling/inserting leads changes the line gaps of the copy; what is said; all-leads control), keyboard and aria as in the original.

## Does not own
Halftone drawing.
