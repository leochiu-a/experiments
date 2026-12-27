# Scroll and time

Contents: smooth scroll · scroll → value · easing toward a target · pinned ("held") sections · texts by cue · from the first screen into the page ·
a sideways stretch · docking cards · settling · header colours · the ground's colour · keyboard · press-run gaps · loops · timelines and intros · navigation glides · page changes · viewport units · CSS-first options

## Smooth scroll (Lenis)

- `new Lenis({ autoRaf: true, anchors: true, lerp: 0.14 })`, created only while motion is on,
  destroyed when it goes off (`assets/starters/smooth-scroll.ts`). Versions 1.3.x: options include
  `lerp`, `duration`, `smoothWheel`, `syncTouch`, `prevent(node)`, `autoRaf`, `anchors`.
- `anchors: true` listens at the window, after a client router has already changed the address. For a link to `#x` on
  **another** page it then looks for `#x` on the page being left; call `event.stopPropagation()` on router links. For a link
  to `#x` on the **same** page the router's own jump and the glide undo each other and the page stays where it is, with the
  address changed (TanStack Router 1.17x). Leave `anchors` out and let the router jump, under a view transition
  (`apps/valance/src/router.tsx`). Plain `<a href="#x">` with `anchors: true` is fine.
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

## Texts by cue

In a tall scene with a sticky screen, give each text its time in window heights in the markup, `data-cue="1.2 2.6"`, and let one function
fade them all (`apps/lent/src/engine/cues.ts`). The copy, its order and its timing then stand in one place.

- One text is gone before the next comes. A cross-fade of two paragraphs in the same place is unreadable for as long as it lasts.
- Hidden ones also need `visibility: hidden` (an attribute the style sheet reads), or Tab and the pointer still find them.
- What drifts behind measures the boxes of the visible texts and fades near them (`data-clear`, plus the fixed bars). That keeps every line
  readable at any scroll position and any width, which no choice of paths does.
- A tall scene on a phone shows little beside the text: check there that enough of the pictures is left to see.

## From the first screen into the page

An object that stands on the lower edge of the first screen, waits while a sheet rises over the background, then travels
on with the page (`.crew` in `apps/lug/src/styles/home.css`). No script and nothing measured:

- The first screen is `sticky; top: 0`. The sheet follows it in the flow with a higher `z-index`.
- The object lies above both in an absolute track that starts with the first screen and is `100svh` + the depth in the
  sheet where it should land. In the track: `align-items: flex-end`, and on the object `position: sticky; bottom: 0` (or
  less than 0 to crop it on the first screen).
- Leave its landing place empty in the sheet: a free column on wide windows, padding above the text on narrow ones.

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

A header that is always there lies on headlines sooner or later. Let it leave while the page goes down and return when it goes
up, with a solid ground in the colour of the section under it; transparent only at the very top (`apps/whorl`, `Header`).
Keep it while something in it has `:focus-visible`.

Over pictures that pass at any place, a white logo with `mix-blend-mode: difference` is dark on the page and light on the picture, and
needs no measuring; it is weak on middle greys, so switch it to plain white while a picture fills the window. `readable.mjs` cannot
measure it: skip it there and look.

## The ground changes with the section

One colour for the whole window, set on `<html>` by the section that has reached the middle (`data-ground`), and all inks
as custom properties that follow. Change it by a half-second transition, not by scrubbing: between dark and light lies a
grey on which neither ink can be read, and a scrubbed page can be left standing there.

## Keyboard on a page of reveals

A part hidden with `visibility: hidden` until it scrolls in cannot take focus, so Tab silently skips it.
`apps/eave/src/engine/keyboard.ts`:

- The first Tab shows every part that is still to come.
- On `focusin`, a frame later, if the element is outside the window, jump there without easing. In a sideways
  stretch, turn its place in the row into a scroll position. In a pinned scene the target moves as you
  scroll: look again every 80 ms until it is in view.
- Leave out controls that the first scroll fades away (a button on the opening screen): jumping to them hides them, and the
  focus falls back to the top of the page.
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

## Page changes

When one page only has to pass the other (slide up, shrink, wipe), let the browser do it: View Transitions, in TanStack
Router `defaultViewTransition`. Overlays and WebGL are for changes where an object goes from one page into the next.

- Return the types only when the path changes (`types: ({ pathChanged }) => pathChanged && ["page"]`), or every `#` link
  plays the page change.
- `view-transition-name` on the fixed header and other fixed bars, or they travel with the old page.
- For a slide, `animation: none` on `::view-transition-group(root)` and `mix-blend-mode: normal` on old and new; the
  default cross-fade blends both.
- The old page is a picture of the moment of the click, so an open menu is in it and fades with it.
- To cover the window with a mark of the site's own instead: a spiral drawn as one stroke, so wide that its turns touch
  (`apps/whorl/src/lib/spiral.ts`, `engine/cover.ts`). Its dash winds up, the route changes, and it unwinds from the middle; the
  loader opens the same way. Length grows with the square of the radius, so `power1.in` moves the edge evenly.
- When both pages are places in one live scene, keep the canvas in the root and fly there (`one-sky.md`).
- None of it with reduced motion. To look at it, slow it down over CDP (`Animation.setPlaybackRate`, 0.1).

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
