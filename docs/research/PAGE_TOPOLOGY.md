# The Fold — page topology

Source: https://thefold.news (Astro static site). Captured 2026-12-10.

## How the original is put together

- Seven pages, each its own URL: `/`, `/web/`, `/markup/`, `/leading/`, `/cut-and-paste/`, `/puzzles/`, `/colophon/`.
  The server HTML of each URL holds only that page (`main#stories > div[data-taxi-view]`).
- On the client, a "roll" (bundle `Ni`, lines 12272–12577) fetches the neighbouring pages and stitches
  all seven into one continuous scroll, so every URL shows the whole paper, opened at the page asked for.
  The URL, `document.title` and the slug bar follow the page in view.
- One stylesheet for all pages (`docs/research/source/styles.css`, now `src/app/fold.css`), one JS bundle
  (`docs/research/source/bundle.pretty.js`, 13,706 lines, formatted from the minified original).
- Smooth scroll: Lenis 1.3.27 (`lerp: 0.14, anchors: true, autoRaf: true`), only while motion is on.
- Root attributes drive global state: `data-edition` (day|night), `data-motion` (on|off), `data-press`,
  `data-hold`, `data-bar`, `data-review`, `data-lattice`, `data-turn-style`; settings persist in
  `localStorage["fold-proof"]`. The pre-paint script is in `src/app/layout.tsx`.

## How the clone is put together

- Every route renders `<Paper at="/path/" />` (`src/components/paper.tsx`): printer's marks, all seven
  pages in roll order inside `main#stories`, then the slug bar and the review panel.
- Each page is a component in `src/components/pages/*.tsx`, converted mechanically from the original
  markup (`scripts/html-to-jsx.mjs`). Class names and data attributes are the original ones, so
  `fold.css` styles them exactly.
- Fonts: Newsreader (same as original). Licensed faces swapped for free ones:
  Pavilion → Playfair Display 900 (`--ff-mast`), Atelier Fleur → Instrument Serif (`--ff-hed`),
  Britti Sans → Instrument Sans (`--ff-agate`).
- Halftone pictures: `<Halftone scene=… />` (`src/components/halftone.tsx`).

## Order and sizes (desktop 1440, reduced motion)

| # | Page | Path | Height | Interaction model |
|---|------|------|--------|-------------------|
| 1 | A1 Front page | `/` | 3507 | static + time (halftone loops) + click (fold / spike / unfold) |
| 2 | Page 2 Web | `/web/` | 1426 | scroll-driven (move: sheet → web → proof) + click |
| 3 | Page 3 Markup | `/markup/` | 2487 | click/drag (blue-pencil desk) |
| 4 | Page 4 Leading | `/leading/` | 2273 | drag/click (pull the leads) |
| 5 | Page 5 Cut and paste | `/cut-and-paste/` | 2490 | click/keyboard (cut words, paste a note) |
| 9 | Back page Puzzles | `/puzzles/` | 1796 | click/keyboard (sudoku, crossword, typo) + WebGL stone |
| 10 | Last page Colophon | `/colophon/` | 1723 | scroll/click (pie, end roll) |

Fixed overlays: `footer.slug` (bottom bar), `.contents` (rises from the bar), `.pressview` (press view),
`canvas.press` (opening press run), `details.proofer` (review panel, only with `?review`).

## Bundle module map (`docs/research/source/bundle.pretty.js`)

Init list is `ma()` at line 13475. Global inits at 13527–13538.

| Module | Lines | Feature |
|--------|-------|---------|
| Lenis | 1–~1400 | smooth scroll library (use the `lenis` npm package) |
| `B` + shaders | 2060–2824 | WebGL used by the opening press |
| `ae` | 2824–2958 | proof switches (motion, edition), `fold-proof` storage, review panel |
| `xe` | 3001–3280 | sheet halves / fold line / spike per sheet |
| `je`,`Pe` | 3403–3575 | page turn / `data-slug-page` updates |
| `Fe` | 3575–3690 | contents panel |
| `Ve` | 3687–3760 | `[data-fit]` text fitting |
| `We`..`Ke` + shader | 3759–4089 | WebGL helper |
| `Ye` | 4089–4513 | cut-and-paste desk |
| `Xe`,`et` | 4513–4574 | today's date, weather (Open-Meteo, `fold-weather` cache) |
| `ct` + shader | 4574–4903 | opening press, plain variant (`?fold=plain`) |
| scenes `vt` | 4903–6170 | halftone scene drawings (front, web, markup, leading, cut, clock, correct, candle, glass, bell, links, tag, leads, paste) |
| `xt`..`qt` | 6170–6480 | halftone renderer, loops, visibility |
| `Xt` | 6480–6552 | front-page halftone behaviour |
| `Zt`,`Qt` | 6552–6615 | slug bar: where on the page, scale |
| `nn` | 6615–6753 | leading desk |
| `sn` | 6753–6997 | press run / taxi view |
| `hn` | 6997–7224 | legs / reels (`?leads=off`) |
| `vn` | 7224–7273 | desk figures (markup, leading, cut canvases) |
| `wn` | 7273–7520 | markup desk (blue pencil) |
| `En` | 7520–7633 | web page: move sheet → web → proof |
| `Nn` | 7633–7932 | obey marks (SVG) |
| `zn` | 7932–8166 | colophon pie |
| `Kn` | 8166–8524 | press view |
| `qn`..`ir` | 8524–8810 | puzzle of the day: sudoku / crossword / typo generators |
| `ar`..`Mr` + shaders | 8810–10186 | the stone: metal type in WebGL ("set them in metal") |
| `Nr`..`ni` + shader | 10186–11018 | stone desk |
| `si`,`ci`,`li` | 11018–11559 | puzzle boards (sudoku, crossword, typo) |
| `di`..`pi` | 11559–11708 | spike / basket (front) |
| `yi` | 11708–11918 | last copy / end roll (colophon) |
| `Oi` | 11918–12272 | scroll timelines: cutlines, leaving |
| `Ni` | 12272–12577 | the roll |
| `Gi` | 12577–12918 | inking / arrival of headlines |
| `Yi` | 12918–13001 | print again / how / arriving |
| `Xi` | 13001–13058 | `canvas[data-loop]` |
| `aa` | 13058–13450 | opening press run |
| `ca`..`wa` | 13452–13706 | Lenis wiring, page fetch, click interception |
