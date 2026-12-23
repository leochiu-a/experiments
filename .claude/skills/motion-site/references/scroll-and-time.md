# Scroll and time

Contents: smooth scroll · scroll → value · easing toward a target · pinned ("held") sections ·
a sideways stretch · docking cards · settling · header colours · keyboard · press-run gaps · loops · timelines and intros · navigation glides · viewport units · CSS-first options

## Smooth scroll (Lenis)

- `new Lenis({ autoRaf: true, anchors: true, lerp: 0.14 })`, created only while motion is on,
  destroyed when it goes off (`assets/starters/smooth-scroll.ts`). Versions 1.3.x: options include
  `lerp`, `duration`, `smoothWheel`, `syncTouch`, `prevent(node)`, `autoRaf`, `anchors`.
- Scrollable panels inside the page: `data-lenis-prevent` on the panel.
- Programmatic moves go through Lenis (`scrollTo(y, { immediate, force, duration, easing, onComplete })`),
  otherwise Lenis animates back to its own target. Call `lenis.resize()` before scrolling after
  layout changes (fonts, removed spacers).
- Read positions with `getBoundingClientRect()` inside rAF; never cache layout across frames.

## Scroll → a value in 0..1

```ts
// 0 when the element's top enters at the bottom; 1 when its bottom leaves at the top.
const p = clamp01((innerHeight - box.top) / (innerHeight + box.height));
// Use a sub-range so the motion happens while the element is comfortably on screen:
const s = clamp01((p - 0.12) / 0.7);
```

Other common anchors: "top passes 78% of the viewport" (`box.top < innerHeight * 0.78`) to trigger a
one-shot; "share of the section read" `clamp01(-top / (height - innerHeight))` for progress bars.

## Easing toward the target (not jumping to it)

Every frame: `current += (target - current) * 0.2…0.25`. This smooths wheel steps and Lenis lag
alike, and naturally stops: when `|target - current| < ε`, stop requesting frames. Pair with a
frame budget: if applying a pose took > 9 ms, skip every other frame. All of this is in
`assets/starters/scroll-drive.ts` (`drive(element, { target, apply })`).

Shape progress with `smoothstep` / `smootherstep` (in the same file), never linear, unless the
motion must track the finger exactly.

## Pinned ("held") sections

A section that stays on screen while the scroll moves through a tall gap:

- Keep a spacer of the section's height in the flow, make the section `position: fixed` (class
  `held`) while within ~2.5 viewports, and translate it by the scroll delta. Measure the spacer on
  resize and font load. Motion off → remove `held`, transform and spacer extras.
- `position: sticky` is enough when nothing needs to move outside the section's box; prefer it.

## A stretch that goes sideways

The section is as tall as its row is wide; the row sits in a `position: sticky` screen and moves left by
`row.scrollWidth - innerWidth` (`apps/eave/src/engine/scenes.ts`).

- Set the section's height from the row before every measure (GSAP: `onRefreshInit`), or a resize leaves a
  blank end.
- Anything inside that starts "when it is seen" must be tied to the row's tween (`containerAnimation`): its
  vertical position never changes. The same goes for parallax inside the row.
- On phones and with motion off, lay the same markup out vertically. Build the scenes per width with
  `gsap.matchMedia()` so crossing the breakpoint takes the old ones down.

## Cards that dock at the edge

Small cards that ride up with their section and stack at the top corner: `position: fixed`, and each frame
`y = max(next free place in the stack, its section's top)`, adding up the cards' real heights
(`apps/flapjack/src/engine/docks.ts`). Reading the height each frame lets a card fold while the ones under it follow.
Fold a card by itself once the reader is most of a window past its docking, and never again after they pressed it.

## Settling on a whole screen

To rest on full-screen sections without CSS snapping: when scroll events stop for ~60 ms and one marked
section covers more than half the window, glide to its top. It fights anything that jumps the page (tests,
captures, focus), so those must use `immediate` or land outside the section.

## A header over many backgrounds

Give each section `data-zone="light|picture|dark"` (split a section into several zones where its picture ends
or a dark panel covers only one side). Measure the zones once per layout, and on scroll colour **each part** of
the header by the zone under that part's own centre: the logo and the menu often lie on different grounds.

## Keyboard on a page of reveals

A part hidden with `visibility: hidden` until it scrolls in cannot take focus, so Tab silently skips it.
`apps/eave/src/engine/keyboard.ts`:

- The first Tab shows every part that is still to come.
- On `focusin`, a frame later, if the element is outside the window, jump there without easing. In a sideways
  stretch, turn its place in the row into a scroll position. In a pinned scene the target moves as you
  scroll: look again every 80 ms until it is in view.
- A sticky or sideways screen needs `overflow: clip`, not `hidden`: focus scrolls a hidden box by itself, on top of your
  own jump, and the row stays shifted.
- Test by pressing Tab through the whole page twice and asserting that each focused box is in the window.

## Gaps that the scene fills ("press runs")

A tall empty block between sections (`height: 300lvh`) whose scroll progress drives a WebGL
camera. Rules:

- The gap exists only with motion on and WebGL available. Its height comes from CSS keyed on root
  attributes, so it is right from the first paint with no hydration mismatch and no layout jump:
  ```css
  .flight-gap { height: 0 }
  @media (prefers-reduced-motion: no-preference) {
    html:not([data-motion="off"]):not([data-flight="none"]) .flight-gap { height: 300lvh }
  }
  ```
  The pre-paint script sets `data-motion`; the scene sets `data-flight="none"` when it cannot start
  (no WebGL2, shader failure).
- Removing the gap (motion switched off, scene unavailable) goes through `keepLine(change)`
  (`assets/starters/keep-line.ts`): it records how far the reader is into the section they are in,
  applies the change and restores that position, so they keep their line.
- While the gap is on screen, the section reported as "being read" is the one before it.
- Expose the scene's eased value as a data attribute (`data-progress`) so tests can wait until it
  is at rest (`drive`'s `onRest`).

## Loops

Many small looping animations on one page share **one** clock (`assets/starters/shared-clock.ts`):
ticks only while at least one loop is on screen and the tab is visible; fixed frame rate (12.6 fps
gives a printed, stop-motion feel; use full rate for fluid motion). Hovering holds a loop still.
Pause the clock during page changes (`html[data-turning]`).

## Timelines and intros

- Write intros as a timeline of named phases with absolute times
  (`{ at: 0, cover }, { at: 700, mark }, { at: 2400, run }, { at: 6800, lift }`), driven by one rAF
  loop reading `performance.now() - start`. Easy to tune and to skip.
- Skippable: any wheel/touch/key ends it at the final state.
- Safety net: the pre-paint script removes the cover after a fixed timeout even if JS never loads.
- While it runs, set `data-intro` on `<html>` so other modules (nav progress text) stand aside; when it
  ends, dispatch the "section changed" event so they refresh.
- `?intro` in the URL replays it for review.

## Navigation glides

Links between sections on one continuous page: intercept clicks on same-origin `a[href]` (skip
`target`, `download`, modified clicks, query-only links, hash-only same-section links), glide 1.1 s
with easeInOutQuad, `history.pushState` at start, set `data-turning` during, dispatch `site:landed`
on arrival. Back/forward (`popstate`) glides too. A long glide across a scene gap may take longer
(≈ 5 s per 4 viewports) so the scene is seen, not skipped.

## Viewport units

- Use `lvh` for scene-driven heights (does not change as mobile toolbars show/hide; `vh` does and
  makes scroll-mapped animations jump). `dvh` only for things that must fit the visible area now.
- In JS, measure 100lvh with a fixed probe element; `innerHeight` is the small viewport on mobile.

## CSS-first options

Before writing JS, check whether CSS does it:

- Scroll-linked: `animation-timeline: view()` / `scroll()` with `animation-range`. Feature-detect
  (`CSS.supports("animation-timeline: view()")`) and fall back to the JS driver.
- Entrance one-shots: an `IntersectionObserver` that toggles a class; the transition lives in CSS.
- Web Animations API (`element.animate(...)`) for imperative one-shots that need `finished` promises.
