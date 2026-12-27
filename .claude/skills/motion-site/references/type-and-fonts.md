# Type and fonts

## Licensed fonts on a reference site

Never download or ship a reference site's licensed font files (check the `@font-face` comments for
licence notices). Ask the user; the default is free near-matches. Keep free fonts the site already uses.

## Picking a substitute

1. Identify the role (masthead, headline, text, small caps/agate) and the original's character
   (contrast, width, x-height, terminals).
2. Render 6–12 candidates on the real page at the real size and compare screenshots side by side
   with the original (`scripts/compare-shots.mjs`). Look first, then measure.
3. Measure width against the original with `scripts/font-width.mjs`: width decides line breaks,
   and line breaks decide every section height below. Measure with the real strings each role
   sets (`--text="The Fold"` for a masthead, nav labels for the agate face): per-glyph widths differ,
   so a pangram can be off by 5% for a short display word. Re-measure after each change; the
   suggested factor is relative to the build's current setting.
4. Correct width, not just look:
   - Variable font with a `wdth` axis: `font-stretch: 92%` on `html` (only fonts declaring a
     stretch range react; the others ignore it). Load the axis (next/font: `axes: ["wdth"]`).
   - Otherwise scale the face: `size-adjust: 81%` in its `@font-face`. With next/font use
     `next/font/local` and `declarations: [{ prop: "size-adjust", value: "81%" }]`, loading the file
     from an npm package such as `@fontsource/<family>` (OFL fonts) — Google-hosted next/font has
     no `size-adjust` option.
5. Re-run the section-height comparison at 1440 and 390. Target: within a few px at desktop; at
   phone width any remaining gap should come from wrapping, not overflow.

## When no free face has the lettering

If one trait carries the look (perfectly round capitals, say), change a free face instead of settling:
load an OFL font with `opentype.js`, redraw those glyphs, keep the rest and write a new file
(`apps/inkwell/scripts/font.mjs`). The licence asks for a new name when the original is a reserved font
name; ship its licence text beside the file.

No free condensed display face with thick stems? Squeeze a **bold** wide one: its stems stay heavy enough at half
width, where a regular turns to hairlines. Give each letter back a few units of side bearing, which the squeeze
took too (`apps/eave/scripts/font.mjs`).

## Fitting headlines

Headlines that must fill a column exactly (`data-fit`): measure at a reference size, scale
`font-size` by `columnWidth / measuredWidth`, re-run after `document.fonts.ready` and on resize.
A substitute font changes how many lines a fitted headline takes; check fitted headlines visually.

## Text that animates

- Splitting text into letters/words for animation: keep the original text node for screen readers
  (`aria-label` on the wrapper, split spans `aria-hidden`), or animate CSS properties on whole words.
- Split just before the text comes in and put it back when it is done (`SplitText.revert()`), so it can wrap
  again and React finds its own text. Never split what a component re-renders.
- The element that is split must be a block: in a grid or flex box each word becomes an item, and the heading
  stacks one word per line until it is put back. Only a screenshot taken mid-animation shows it.
- Two line reveals that suit loud pages (`apps/whorl/src/engine/words.ts`): a marker (each line is wiped open with a block of
  colour over it, and the block then shrinks to the right, 0.13 s apart), and an oval (`clip-path: ellipse()` opening from the
  line's top while the line sinks into place). Let the clip reach 10% beyond the line, or it cuts descenders.
- An indent on the first line (`text-indent`) is inherited by every split word and line, and the paragraph breaks after
  each word. Reset it on all children and give it back to the first line only.
- Text set by the scroll, letter by letter (`apps/valance/src/engine/lit.ts`): each character has one of four states (to come,
  under the lamp, set, gone) and a class only when its state changes, so a frame touches a handful of letters. CSS does the
  fade. Letters to come stay readable in paragraphs (3:1 on the ground); only in short lines over a picture are they hidden.
- Reserve the final width before animating (measure the end state, set `width`/`letter-spacing`)
  so lines don't reflow mid-animation.
- First client render must equal the server's still markup; go live after mount.

## Scrambled labels

Short mono labels that flip in: write noise characters from left to right, and the real ones behind them 0.2 s
later, half a second at most (`apps/flapjack/src/engine/reveal.ts`). Keep brackets and spaces fixed. Only for a
monospaced face, or the line jitters. Store the real text on the element, so a scramble cut short never leaves noise, and
make every later change of that text go through the same function: a running one overwrites a plain `textContent`.

## Type in the scene

Lettering that burns, glows or arrives out of a blur belongs on the canvas (`apps/spare/src/engine/words.ts`). Lettering that
has to stay on top of its DOM text, selectable, or needs depth: `scene-under-text.md`.

- Draw a phrase once, white on clear, into a canvas texture with mipmaps; colour it in the shader. Mixed faces
  and sizes are a list of runs with small offsets, measured with `measureText`.
- Blur is a mip level: wipe from left to right and read a high level where a letter has not arrived yet. It
  costs one texture read. The same high level behind the letters is their glow.
- Script initials need their offset set by eye per letter; check each phrase in a screenshot.
- Give phrases a width for wide and for narrow windows; scaling one layout leaves them tiny or clipped.
- The words must also exist as text (see the still page in `gated-stories.md`).

## Dates and other client-only values

Server renders a stable placeholder; the client replaces it after mount (no hydration mismatch).
Never compute "today" during render.
