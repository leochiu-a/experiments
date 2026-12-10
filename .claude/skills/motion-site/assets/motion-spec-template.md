# Motion spec: <site / section>

Fill this in and get the user's agreement before building motion. One row per effect.
Every number here is a decision; nothing is left for the builder to guess.

## Reference

- Reference sites / videos and the exact moment to match (URL + timestamp or scroll position):
- Mood in three words:
- Device priority (desktop-first / phone-first):

## Effects

| # | Element | Trigger | Property / what moves | From → To | Timing | Easing | Motion off shows |
|---|---|---|---|---|---|---|---|
| 1 | `.hero h1` | page load, once | letters rise, opacity | y 24px → 0, 0 → 1 | 600 ms, 30 ms stagger | cubic-bezier(.2,.7,0,1) | final state |
| 2 | `[data-scene=press]` | scroll through 300lvh gap | camera along keys K0–K4 | p 0 → 1 | scroll-mapped, eased follow 0.25 | smootherstep | gap removed |
| 3 | `.figure canvas` | scroll, while on screen | unfold `open` | 0 → 1 over p 0.12–0.82 | scroll-mapped | smoothstep | still frame |
| 4 | loops | on screen | `open` cycles | 0 → 1 | 6 s period, 12.6 fps | linear | still frame |

Triggers: load · scroll-mapped (give the range) · enters viewport (give the threshold) · hover ·
click · rest at bottom. Timing for scroll-mapped effects is a scroll range, never a duration.

## Key frames (storyboard)

For each scroll-mapped scene, 3–5 frames at given progress values (sketch, screenshot of the
reference, or a description precise enough to draw): p = 0, 0.3, 0.6, 1.

## Fallbacks and states

- Reduced motion / motion off:
- No WebGL:
- Phone (coarse pointer, small viewport):
- Night theme:

## Acceptance

How we will check it: which screenshots at which progress values, compared with which reference.
