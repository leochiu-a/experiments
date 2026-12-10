# Press: opening press run, press view, arrivals and scroll timelines

## Overview
- **Owns (may edit/create):** new files under src/components/press/ only. Export `<Press />` from src/components/press/press.tsx; the lead mounts it in paper.tsx at merge time (do not edit paper.tsx).
- **Markup:** The slug button `[data-press-view]` lives in `src/components/shell/slug-and-proofer.tsx` (shell builder owns it): listen for clicks on `[data-press-view]` via a delegated document listener rather than editing that file. Elements you animate (`[data-arrive]`, `.banner`, `.hed-1/.hed-3`, `.cutline`, `[data-print-again]`, `[data-how]`, `[data-arriving]`, `[data-inking]`, `canvas[data-loop]`) are in the page components — attach behaviour by querying the DOM from a client component mounted once; do not edit page files.
- **Interaction model:** time (opening run on first load) + click (press view) + scroll-driven (arrivals, cutlines, leaving)

## Styles
All styles are the original's, verbatim, in `src/app/fold.css` (global, class-based). Do not add or change CSS there. Read the selectors that apply to your elements (grep `fold.css` for the class names / data attributes) to know which attributes or classes the CSS animates — set those from React; don't restyle with Tailwind.

## States & behaviours
- **Opening press run** (bundle 13058–13450 `aa`, plain variant 4574–4903 `ct` with `?fold=plain`, WebGL helper 2060–2824 and 3759–4089): on first load with motion on, `html[data-press]` and `[data-hold]` are already set by the pre-paint script. Draw `canvas.press` and run the opening, then remove `data-press`/`data-hold`, set `data-bar`. If motion is off, skip. Observe it on the live site (`https://thefold.news/?intro`) with Playwright (`reducedMotion: "no-preference"`), record a few frames, and match timing.
- **Press view** (bundle 8166–8524 `Kn`, `press-pages` data = `PRESS_PAGES` in `@/lib/pages`; also 13250, 13500–13706 `.pressview`): clicking `[data-press-view]` steps back to show the whole paper on the press; clicking a page in it jumps there. Port the overlay structure and animation.
- **Press run / taxi view** (bundle 6753–6997 `sn`): port whatever it does for the page heads (`[data-pressrun]`).
- **Arrivals / inking** (bundle 12577–12918 `Gi`): headlines and `.slab` openers ink in as they arrive in view.
- **Print again / how / arriving** (bundle 12918–13001 `Yi`).
- **Loop canvases** (bundle 13001–13058 `Xi`): pause/resume `canvas[data-loop]` when off screen if this is separate from the halftone renderer — coordinate by only toggling attributes, the halftone builder owns drawing.
- **Scroll timelines** (bundle 11918–12272 `Oi`): cutlines, `[data-leaving]`, `[data-rule]`, `[data-apart]`, `[data-slipping]` — scroll-driven effects between pages (uses ViewTimeline when available).
- All of it is skipped / static when motion is off (`useMotion()` from `@/lib/proof`).

## Does not own
Slug bar, contents, switches, Lenis, roll (shell builder); halftone drawing (halftone builder).
