# Motion spec: Contour — an atlas of the Varden Range

Original design. One continuous page at `/`, plus a designed 404 ("Off the map"). The Varden Range
and its trails are fictional. Every map, profile and 3D relief on the site comes from **one seeded
height field** (`height(x, y)`), so the flat canvas maps and the 3D terrain always agree.

## Reference

- Reference sites / videos: none (original). Acceptance is against the key frames below.
- Mood in three words: quiet, cartographic, tactile.
- Device priority: desktop-first; phone (390 × 844) must work and is checked.

## Page, top to bottom

| Section | Content |
|---|---|
| Nav (fixed) | "Contour" wordmark · links Range / Ridge Route / Trails / Conditions · Motion on/off switch |
| `#cover` | Masthead CONTOUR, line "An atlas of the Varden Range · 1:25 000", full-width hero contour map (canvas) with the Ridge Route in red |
| `#range` | Short essay on the range + three figures (highest peak, trail km, huts) |
| `#ridge` | The flight scene: a full-viewport map sheet of the Ridge Route with a HUD (km, elevation) |
| `#trails` | Three trail cards, each with an elevation-profile canvas |
| `#conditions` | Three looping canvas tiles: Wind, Snowline, Cloud shadow |
| Footer | Colophon |

## Effects

| # | Element | Trigger | Property / what moves | From → To | Timing | Easing | Motion off shows |
|---|---|---|---|---|---|---|---|
| 1 | whole document | wheel / touch | Lenis smooth scroll | — | `lerp: 0.14`, `anchors: true` (nav links glide) | Lenis default | native scroll, nav links jump |
| 2 | `#cover canvas` contour levels | page load on `/` at `scrollY ≤ 4`, once per load | each contour level, valley floor → summit | alpha 0 → 1 | level *i* starts at `i × 110 ms`, fades over 240 ms (13 levels ≈ 0–1 560 ms) | ease-out quad | all levels drawn |
| 3 | `#cover h1` letters | intro | letters rise and ink in | y 0.35em → 0, opacity 0 → 1 | starts 1 500 ms, 600 ms each, 50 ms stagger | cubic-bezier(.2,.7,0,1) | final state |
| 4 | `#cover` Ridge Route line | intro | red trail line draws along its length | 0 → 100 % of length | 2 100 → 3 100 ms | easeInOutCubic | full line |
| 5 | nav + line under masthead | intro end | fade in | opacity 0 → 1 | 3 100 → 3 400 ms | ease-out | visible |
| 6 | intro (all of 2–5) | any wheel / touch / key during it | skip to final state | — | immediate | — | — |
| 7 | `#ridge` sheet | scroll through a **400lvh** gap (sticky 100lvh panel); `p = scrolled / (gap − 100lvh)` | WebGL replaces the DOM map: camera path + terrain lift | p 0 → 1 (phases below) | scroll-mapped, eased follow 0.2 | smootherstep per phase | gap removed: one 100lvh static map |
| 8 | `#ridge` HUD | same p | km and elevation read along the trail | km 0.0 → 14.1, elevation from height field | follows the camera | — | "14.1 km · 1 120 → 2 486 m" summary |
| 9 | `#trails` profile canvases | scroll, while on screen | profile line + fill draw left → right; km ticks appear as passed | open 0 → 1 over view progress 0.15–0.55 | scroll-mapped, eased follow 0.25 | smoothstep | full profile |
| 10 | `#conditions` Wind | on screen | streamline particles drift across a contour patch | phase 0 → 1 | 6 s period, shared clock 12.6 fps | linear | still frame at phase 0 |
| 11 | `#conditions` Snowline | on screen | snow fill above a rising/falling elevation | snowline 1 600 ↔ 2 300 m | 8 s period, 12.6 fps | sine | still frame (snowline 1 950 m) |
| 12 | `#conditions` Cloud shadow | on screen | halftone cloud shadow drifts over the map | x −30 % → 130 % | 10 s period, 12.6 fps | linear | still frame (shadow centred) |
| 13 | loops 10–12 | mouse/pen hover | hold still | — | while hovered | — | — |
| 14 | section headings (`h2`) below the cover | top passes 85 % of viewport, once | rise and fade in | y 16px → 0, opacity 0 → 1 | 700 ms | cubic-bezier(.2,.7,0,1) | visible |

### Flight scene phases (effect 7)

The sheet is the viewport-sized map (same canvas drawing as the DOM map). Camera starts and ends at
`facing = (h/2) / tan(fov/2)`, so the first and last frames are pixel-identical to the DOM map.
Relief height at full lift: `0.22 × h` for the highest point.

| p | What happens |
|---|---|
| 0 → 0.04 | Flat hold: camera exactly at facing, no lift. DOM map swaps to the WebGL canvas at p > 0.02 (no visible change). |
| 0.04 → 0.30 | Camera pitches back to ~55° and drops toward the trailhead; terrain lifts 0 → 1; shading, distance fog (to paper colour) and vignette fade in (`look` 0 → 1). |
| 0.30 → 0.80 | Camera flies low along the Ridge Route from trailhead to summit (Catmull-Rom through 5 keys), looking ahead along the trail, roll up to ±6° on bends. HUD counts km/elevation. |
| 0.80 → 0.96 | Camera rises and swings back to facing; terrain lowers 1 → 0; `look` 1 → 0. |
| 0.96 → 1 | Flat hold. At p ≥ 0.98 the canvas hides and the DOM map shows. |

## Key frames (storyboard)

Flight scene at 1440 × 900 and 390 × 844:

- **p = 0** — flat Ridge Route map fills the viewport: sepia contours, red trail, labels, HUD "km 0.0 · 1 120 m". Identical to motion off.
- **p = 0.2** — sheet tilted back ~35°, relief half-risen, slopes shaded, paper-coloured space above the far edge of the sheet.
- **p = 0.45** — low behind the trailhead looking up-valley along the red line toward the summit; ridges shaded, far ridges fade into paper.
- **p = 0.75** — near the summit, banked a few degrees on a bend, looking across the range.
- **p = 1** — flat map again, identical to p = 0 except the HUD reads the summit values.

Intro at 1440 × 900: **0.9 s** lower half of the contour levels drawn, masthead empty; **2.0 s**
all contours, masthead letters mid-rise, no trail; **3.6 s** final state (= motion off).

## Fallbacks and states

- **Reduced motion / motion off**: native scroll; no intro (final state from first paint); flight gap
  never rendered (one 100lvh static map); profiles full; loops show their still frame. Switching
  motion at runtime stops/rebuilds every module and keeps the reader on the same line.
- **No WebGL2**: everything else animates; the flight scene returns `null`, the gap is removed
  (keeping the reader's line), the static map shows.
- **Phone (390 wide, coarse pointer)**: same effects; camera keys derived from viewport size so
  framing holds in portrait; nav collapses to wordmark + switch; no hover hold.
- **Night theme**: out of scope.
- **404**: designed "Off the map" page, no intro cover, nav links back to `/`.

## Acceptance

Production build (`next build && next start`):

1. `smoke.mjs` on `/` and `/no-such-page/` (motion on): zero errors, zero open requests.
2. `section-shots.mjs` reduced motion at 1440 and 390, every section opened and looked at.
3. Motion-on screenshots of the intro (0.9 s, 2.0 s, 3.6 s) and of the flight at p = 0, 0.2, 0.45,
   0.75, 1 at both widths, checked against the key frames above.
4. Handoff check: pixel diff between the DOM map (p = 0, p = 1) and the WebGL frame inside the
   holds (p = 0.03, p = 0.97), expected ≈ 0; plus a paper colour check of the WebGL clear colour
   in a screenshot (`#efe9dc` → 239, 233, 220).
5. Motion off at runtime mid-flight keeps the reader's line; reduced motion from first paint; no-WebGL
   run (no `WEBGL_ARGS`) shows the static map without errors.
