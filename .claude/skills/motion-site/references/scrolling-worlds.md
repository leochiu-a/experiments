# Scrolling worlds: many 3D scenes in one page

Contents: when to use it · the geometry · sections and stacking · timing to the reader · insets ·
several render targets · loading · the still page · checking it

For a story told panel by panel, where each part of the page is its own 3D scene and the reader
just scrolls. Starter: `assets/starters/scrolling-worlds.ts`. Full example: `apps/inkwell`
(`engine/stage.ts`, `engine/main.ts`, `engine/scenes.ts`): 13 scenes and 2 product scenes.

Use something else when one camera travels through a continuous place (`webgl.md`, cameras;
`apps/thread`), or when the flat page itself turns into the 3D object (`webgl.md`, page as a plane).

## The geometry

- One fixed canvas, one renderer. The viewport is 10 world units tall on the z = 0 plane; the
  camera sits at `5 / tan(fov / 2)` and moves down with the scroll.
- So the z = 0 plane of a section moves exactly with the document. Anything drawn there stays glued to
  DOM text, and things nearer or farther get parallax with no parallax code.
- Lay scenes out in world units from the section's top edge (y = 0, going down). Heights in the CSS
  are `lvh`, so a section of 250lvh is 25 units tall on every screen; only the width changes.
- Use `frame.W` (viewport width in units) and a `narrow` switch for phones: move and rescale things
  per layout. Shrinking the desktop layout leaves everything tiny on a portrait screen.

## Sections and stacking

- The sections are real DOM: headings, captions and buttons are HTML in the flow. Order: section
  text you want covered by the drawing < canvas (`pointer-events: none`) < captions < fixed header.
- Read pointer events on `window` and convert to the section's world. The canvas never receives them.
- Read the scroll once per frame, from the smooth-scroll library if there is one
  (`lenis.animatedScroll`), and measure section tops on resize **and** on body resize: fonts landing
  or a caption wrapping moves every section below.

## Timing to the reader

- Tie events to world positions, not to section percentages: "the sip starts when the head is 3
  units below the middle" survives a change of section height; "at 63%" does not.
- Keep state that crosses scenes (the colour the reader picked) in one small story object that all
  scenes read. Ease it there once.

## Insets (small panels over the big one)

An inset is a second scene with its own camera, drawn into a rectangle given in world units. Render
it to the lower-left corner of the shared target at its own size, then composite it at its place.
Clamp the texture lookups to the part that was drawn, or the edges show leftovers of the last view.

## Several render targets

If the look needs a second buffer (normals, ids, depth), use one `WebGLRenderTarget` with `count: 2`
for all views, sized to the screen, and composite each view onto the page inside its scissor box.
`renderer.setViewport` / `setScissor` take CSS pixels; `target.viewport` / `target.scissor` take device
pixels.

## Loading

Build one scene per task, then `compileAsync` and draw every scene once behind the loading screen
or gate. Inkwell: 15 scenes ready in about 2 s, then no frame over 33 ms in the first half of the page
and one of 83 ms in the second (1440 × 900 at 2× on a laptop GPU).
If frames are slow, lower the pixel ratio in coarse steps (`apps/thread/src/engine/resolution.ts`).

A scene that moves by itself (wind, re-inked lines) keeps drawing while it is on screen; stop the
loop when the tab is hidden and skip every section that is off screen.

## The still page

With motion off, render each section as one picture and its captions. Take the pictures from the
running app with a script (`apps/inkwell/scripts/stills.mjs`) and re-run it after changing a scene.

## Checking it

Put a coloured square on z = 0 and a DOM box at the same place, and compare their boxes in
screenshots at a few scroll offsets, at 1440 and at 390 with a 2× pixel ratio. They should be equal to
the pixel.
