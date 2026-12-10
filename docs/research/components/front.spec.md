# Front page: masthead ears, fold, spike and basket

## Overview
- **Owns (may edit/create):** src/components/pages/front.tsx, new files under src/components/front/
- **Markup:** `src/components/pages/front.tsx` (converted from the original). Screenshot: `docs/design-references/orig-front-1440.png`, `orig-front-390.png`.
- **Interaction model:** click (fold / unfold, read it again, open it out, throw it away, spike) + time (date, weather)

## Styles
All styles are the original's, verbatim, in `src/app/fold.css` (global, class-based). Do not add or change CSS there. Read the selectors that apply to your elements (grep `fold.css` for the class names / data attributes) to know which attributes or classes the CSS animates — set those from React; don't restyle with Tailwind.

## States & behaviours
- **Today's date** `[data-today]` and **weather** `[data-weather-degrees]`, `[data-weather-line]` (bundle 4513–4574 `Xe`, `et`): date in the original's format ("Thursday 10 December 2026"); weather from Open-Meteo for the reader's location exactly as the original requests it, cached in `localStorage["fold-weather"]` like the original. Render server-side placeholders that match the original's no-JS text, then fill on the client (avoid hydration mismatch: render placeholder, update in effect).
- **The fold** (bundle 3001–3280 `xe`): sheet halves (`.half--top`), the fold line, `[data-taxi]`, `:scope > .fold`, `[data-slug-where]` interplay. The front page is shown folded: "This newspaper, folded. The story is below the fold. Unfold to read it" and the buttons READ IT AGAIN / OPEN IT OUT / THROW IT AWAY / MADE BY OFF+BRAND. Port what each does.
- **Spike and basket** (bundle 11559–11708 `di`, `fi`, `pi`, and 9500 `.banner`, `.spike__head`): `[data-spike]`, `[data-spike-read]`, `[data-spike-link]`, `[data-spike-page]`, `[data-spiked]`, `.basket__hed a`, `[data-spike-go]`, `[data-spike-back]`, `[data-basket]`, `.basket__ball`. Port the interaction.
- **Front halftone** (bundle 6480–6552 `Xt`): if it drives the front `<Halftone scene="front">` (e.g. a fold parameter), coordinate through the `Halftone` props; note in your report what you need from the halftone builder instead of editing `halftone.tsx`.
- Turn interactive parts into small client components; leave the rest server-rendered.

## Does not own
Halftone drawing, slug bar.
