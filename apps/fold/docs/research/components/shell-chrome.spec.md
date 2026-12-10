# Shell chrome: slug bar, contents, switches, roll, smooth scroll

## Overview
- **Owns (may edit/create):** src/components/shell/slug-and-proofer.tsx (split into smaller files under src/components/shell/ as you see fit), src/components/shell/printer-marks.tsx, src/components/paper.tsx, new src/components/shell/*.tsx
- **Markup:** `src/components/shell/slug-and-proofer.tsx` (footer.slug, .contents panel, details.proofer, .focus-mark). Page routes render `<Paper at=…>`; `main#stories` carries `data-at`.
- **Interaction model:** click (contents toggle, switches) + scroll-driven (page in view, progress) + time (Lenis)

## Styles
All styles are the original's, verbatim, in `src/app/fold.css` (global, class-based). Do not add or change CSS there. Read the selectors that apply to your elements (grep `fold.css` for the class names / data attributes) to know which attributes or classes the CSS animates — set those from React; don't restyle with Tailwind.

## States & behaviours
- **Lenis smooth scroll** (`lenis` npm package is installed): `new Lenis({ autoRaf: true, anchors: true, lerp: 0.14 })`, only while motion is on (`useMotion()` from `@/lib/proof`); destroy when motion goes off. Elements with `data-lenis-prevent` keep native scroll. Bundle 13452–13466.
- **The roll** (bundle 12272–12577 `Ni`, 13540–13706): all seven pages are already rendered. On first load scroll instantly to the page in `main#stories[data-at]` (top of that page's `.press-margin`, or to `location.hash` target if present). As the reader scrolls, the page whose `[data-taxi-view]` holds the reading line becomes current: `history.replaceState` its `data-path` (keep hash empty), set `document.title` to that page's title from `ROLL` in `@/lib/pages`. Clicks on same-origin `a[href]` whose path is on the roll (and no modifier keys, no `target`, no `#`-only href) are intercepted: smooth-scroll (Lenis `scrollTo` with duration ~1.1s, easeInOutQuad as in bundle line 13571) to that page / hash instead of navigating; `history.pushState` the new path; `popstate` scrolls back.
- **Slug bar** (bundle 3535–3575 `Pe`, 6552–6615 `Zt`/`Qt`): `[data-slug-page]` shows the current page's number · name (from that page's colour bar/opener data; see bundle), `[data-slug-patch]` colour patch class follows the page (`patch--k|c|m|y|cm|cy|my` — per `data-plate` in the contents list). `[data-slug-where]` reads "Above the fold" / "Below the fold" etc. and `.slug__scale` ticks show progress — port exactly from `Zt`. `aria-label` on the contents toggle updates ("Contents. Now reading: …").
- **Contents panel** (bundle 3575–3690 `Fe`): `[data-contents-toggle]` opens/closes `.contents` (remove/add `inert`, `aria-expanded`, the class/attribute the CSS animates on — read `fold.css` for `.contents` selectors), Escape and outside click close it, links inside navigate through the roll and close the panel; `aria-current="page"` follows the current page.
- **Switches** (bundle 2824–2958 `ae`): `[data-switch="motion"]` toggles `html[data-motion]` on/off; `[data-switch="edition"]` toggles `html[data-edition]` day/night; update `aria-pressed`, the label text (Motion **on/off**, **Day/Night** edition) and save to `localStorage["fold-proof"]` (merge with existing keys). After every change dispatch `new CustomEvent("fold:proof")` on `document.documentElement` (see `PROOF_EVENT` in `@/lib/proof`).
- **Review panel** `details.proofer` (bundle 2750–2958): only shown when `html[data-review]` (CSS handles visibility). Its inputs (`[data-proof="edition|motion|lattice|pitch|turn|turnstyle"]`) write the same root attributes/CSS vars as the pre-paint script in `src/app/layout.tsx` and persist to `fold-proof`; dispatch `fold:proof`.
- **`[data-bar]`**: set `data-bar` on `<html>` once fonts are ready (`document.fonts.ready`), as bundle 13527 does, so the slug bar slides up (CSS).
- **Focus mark** `.focus-mark` (search the bundle for `.focus-mark`): follows keyboard focus if the original does.
- **`[data-fit]`** text fitting (bundle 3687–3760 `Ve`): port as a small client hook/component applied to the elements carrying `data-fit` across all pages — do this by a single client effect mounted in Paper that queries `[data-fit]` (do NOT edit page files; other builders own them).

## Does not own
Press view and the opening press run (press builder), halftones, page desks.
