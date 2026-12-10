# Page 2 Web: sheet → web → proof, legs and reels

## Overview
- **Owns (may edit/create):** src/components/pages/web.tsx, new files under src/components/web/
- **Markup:** `src/components/pages/web.tsx`. Screenshots: `docs/design-references/orig-web-1440.png`, `orig-web-390.png`.
- **Interaction model:** scroll-driven + click (determine exactly by observing the live page at https://thefold.news/web/)

## Styles
All styles are the original's, verbatim, in `src/app/fold.css` (global, class-based). Do not add or change CSS there. Read the selectors that apply to your elements (grep `fold.css` for the class names / data attributes) to know which attributes or classes the CSS animates — set those from React; don't restyle with Tailwind.

## States & behaviours
- **Move** (bundle 7520–7633 `En`; `[data-move]` is not in the server HTML, so the script builds it — find where):  `[data-move]`, `.move__sheet`, `.move__web`, `.move__proof` — the desk on this page.
- **Legs / reels** (bundle 6997–7224 `hn`, `?leads=off`): `.page__body .legs`, `.sheet[data-reels]` — `.legs` appears in the bodies of web, markup, leading and cut-and-paste. Build it as a client component exported from `src/components/web/legs.tsx` that the lead will mount once in Paper (it should query all `.page__body .legs` on the roll), and use it on nothing yourself outside web.tsx. Report how to mount it.

## Does not own
Halftone drawing.
