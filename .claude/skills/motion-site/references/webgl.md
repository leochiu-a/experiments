# WebGL: raw WebGL2 and three.js

Many scenes in one scrolling page: `scrolling-worlds.md`. One canvas that is the whole page: `gated-stories.md`. One object through a long scroll: `one-object-story.md`. A scene made of the page's own text, water, traces on a ground: `scene-under-text.md`. A drawn look: `ink-drawing.md`. Models without
files: `figures-in-code.md`.

Contents: choosing · stage rules (both) · page-as-a-plane (DOM ↔ 3D handoff) · DOM → texture ·
cameras · post pass (lens, grading, grain) · materials that look printed · relief · interaction (picking,
physics) · performance · debugging · three.js specifics

## Choosing

| Use raw WebGL2 (`assets/starters/gl2-stage.ts`) | Use three.js (`assets/starters/three-stage.ts`) |
|---|---|
| One or two custom shaders, generated meshes (strips, paper, wire) | Many objects, loaded models (glTF), lights, shadows |
| Need exact control of passes and texture uploads | Need loaders, controls, post-processing addons |
| Bundle size matters (a few KB) | Team already knows three; scene graph helps |

Both obey the same stage rules below. Do not mix both in one canvas. For React-heavy scenes with
many interactive objects, `@react-three/fiber` with `frameloop="demand"` is fine; the rules still apply.

## Stage rules (both)

1. Create only when motion is on and the element is near the viewport; return `null` on any
   failure and show the still fallback (a static image, the DOM itself, or a 2D canvas version).
2. `devicePixelRatio` capped at 2. Size from the host element (`ResizeObserver`), CSS size set
   explicitly on the canvas.
3. Context attributes: `alpha: false` unless the canvas must show the page behind it (opaque is
   faster and avoids premultiplied-alpha fringes); `antialias: false` when a post pass follows
   (the post pass smooths), `true` for a single pass with hard edges.
4. Render only when something changed or while animating, only on screen, only while the tab is
   visible. An idle page draws zero frames, unless its picture moves by itself by design.
5. On destroy: dispose GPU objects, `loseContext()` / `renderer.forceContextLoss()`, zero the canvas.
6. Handle `webglcontextlost` (prevent default; rebuild by creating a new stage on restore).
7. Never upload a texture larger than `min(4096, MAX_TEXTURE_SIZE)` on a side; compute the scale
   first (`textureScale`). Tall page snapshots are the usual offender.

## Page as a plane: the DOM ↔ 3D handoff

The signature move of print/paper motion sites: the flat page becomes a 3D sheet, moves, and lands
back as the flat page — with no visible jump at either end.

- Perspective camera with vertical fov θ; place the plane `facing = (h/2) / tan(θ/2)` from the camera
  (`facingDistance`). Then 1 world unit = 1 CSS pixel and the plane exactly covers the viewport.
- First and last camera keys sit at `facing`, looking straight at the plane. In between, move along
  a Catmull-Rom path (`assets/starters/camera-path.ts`).
- Hold the camera on those end keys over a short range of progress with `held(p, 0.04, 0.96)`.
  Duplicating a key is not a hold: Catmull-Rom still drifts toward the next key.
- Swap canvas ↔ DOM **inside** the holds (e.g. at p = 0.02 and 0.98), never at p = 0 or 1. Layout
  is sub-pixel, so scroll progress can stop at 0.9993 and an end-threshold swap never fires.
- At the ends, fade in a "flat" uniform that disables lighting, blur and grain so the rendered
  frame is pixel-identical to the DOM; then swap canvas ↔ DOM in the same frame. Check it with
  `scripts/motion-shots.mjs --diff 0:0.03,1:0.97`: a handful of differing pixels is right.
- Snapshot the DOM into the plane's texture (next section) just before the canvas appears.

## DOM → texture

There is no browser API to render arbitrary DOM to a canvas. Options, in order:

1. Draw the content yourself: the scene shows text/shapes you also render in the DOM; draw them
   with 2D canvas calls from the same data (fonts via `ctx.font` after `document.fonts.ready`).
2. A rasteriser that walks the laid-out DOM: for each element read `getBoundingClientRect()` and
   computed styles; paint backgrounds, borders, text runs (`Range.getClientRects()` per line),
   inline SVG shapes, and existing canvases (`drawImage`). Covers editorial pages well; skip what
   the design doesn't use. Paint only the band that will be visible, at the scale `textureScale` allows.
3. `html2canvas`-style libraries: acceptable for prototypes; slow and inexact for production.

Upload with `UNPACK_FLIP_Y_WEBGL` (canvas rows run top-down), generate mipmaps, enable anisotropic
filtering (≤ 8) so text on a tilted plane stays legible. For partial redraws use `texSubImage2D` on
the region, and update the first two or three mip levels yourself from downscaled canvases instead
of regenerating all mips.

## Cameras

- Keyframes `{ at, eye, target, fov, roll }` in screen units derived from viewport size (e.g. eye x
  = `width * (0.55 + 0.3 * narrow)` where `narrow = min(1, width / height)`), so the same path frames
  well on phones and desktops.
- Add life with tiny procedural shake proportional to speed (`sin(t * 0.067) * unit * 0.0025`),
  zero at the flat ends.
- Drive `at` from scroll progress (scroll-drive) or from a timeline; never from wall-clock in a
  scroll-mapped scene.

## Post pass: lens, grading, grain

Render the scene into an offscreen target whose alpha channel stores normalised depth
(`distance / reach`). A full-screen triangle pass then:

- Depth of field: blur radius `min(|depth − focus| × aperture, 18 px)`; 20 taps on a golden-angle
  spiral (`angle = i × 2.39996 + random_turn`, `radius = sqrt(i/20) × blur`), random turn per pixel
  to trade banding for noise.
- Grading: vignette `1 − smoothstep(0.35, 0.95, length(uv − 0.5)) × 0.75`, slight S-curve, cool shadows
  and warm highlights; grain from a hash of `gl_FragCoord` and time.
- Everything scaled by `look = 1 − flat`, so the handoff frames are untouched.
- Motion blur for fast travel: sample the plate texture along the motion direction (16 taps),
  softness `log2(pixelsPerTap) × 0.6`.

## Materials that look printed

- Paper colour from the CSS variable, converted to linear for lighting and back.
- Halftone in the fragment shader: rotate uv by the screen angle (black 45°, colour 75° / 15° / 0°),
  dot radius from luminance; multiply inks (overprint), add slight misregistration offsets per ink.
- Ink coverage animates by thresholding a noise field against a uniform (`uInk`), so type "prints in".
- Crumpled paper: subdivide a grid, displace by a ridged noise of the crumple amount, recompute
  normals per face for crisp facets; flatten by lerping displacement to 0.

## Relief from a height function

- Do not take `dFdx(height(p))`: it is constant over 2 × 2 pixels and shows as blocks. Take the derivatives of the
  **position**, sample the height again at `p + dFdx(p)` and `p + dFdy(p)`, and build the slope from the differences.
- A threshold on value noise draws little squares along its lattice. For pits or grains put one ball in some
  cells of a lattice, small enough never to leave its cell: one cell to look at, round, and cheaper than the noise.
- Pits lit from below look like bumps. Darken their floor as well as shading their walls.
- Fade the relief with `length(dFdx(p))`, or it sparkles far away.

## Interaction

- Picking: render object ids to a small offscreen target and `readPixels` once per click (not per
  move), or ray-cast against simple proxies (spheres) on the CPU. Avoid `readPixels` per frame:
  it stalls the GPU.
- Throwing/physics: a few spheres with velocity, gravity, damping and a cylinder/bowl collider in
  JS is enough. Boxes that stack, topple or carry a vehicle need an engine however few they are: `drivable-worlds.md`.
- Drag to throw: keep the last 80–120 ms of pointer samples; release velocity = displacement / time.
- Hold to act: ease a 0..1 value towards 1 while the pointer is down and back when it is up, and drive
  the scene from that value. Set `user-select: none` on the section (a drag selects text otherwise) and
  prevent the context menu while holding, or a long press on a phone opens it.
- Liquid in a glass or bottle: discard or recolour the lathed body above a level held in a uniform. Measure
  the level along the world's up direction turned into the object's space, so it stays flat as the
  vessel tilts; the pour is a thin tube whose length and width follow the hold value (`pour()` in
  `apps/inkwell/src/engine/scenes.ts`).
- Keyboard: every 3D interaction has a DOM equivalent (buttons, focusable list) for keyboard and
  screen readers; the canvas itself is `aria-hidden`. In a scrolled story, put real buttons in the
  scene's section, unseen until focused and then fixed at the foot of the window; focus scrolls to the
  moment where the action shows. Make a hold a toggle (`aria-pressed`), ignore key repeat, and end it on
  blur and on leaving the scene (`apps/inkwell/src/components/keys.tsx`).

## Performance

- Full-screen noise shaders cost by the pixel. If a 2× laptop drops to 30 fps, cap the ratio at 1.5 before
  simplifying the scene; controls and text in the DOM stay sharp. Measure at `deviceScaleFactor: 2`.
- Budget per frame on a mid phone: ≤ 4 ms JS, ≤ 8 ms GPU. Profile with the Performance panel.
- One context per visible scene; reuse a context across phases of the same scene.
- Static geometry in `STATIC_DRAW` buffers built once; animated geometry in one `DYNAMIC_DRAW`
  buffer updated with `bufferSubData`.
- Interleave attributes (position, normal, uv = 32 bytes per vertex); one VAO per mesh.
- Cache uniform locations; set uniforms that never change once.

## Debugging

- Always log shader info logs with numbered source (gl2-stage does). Silent black canvases are
  almost always a compile/link failure or a framebuffer that isn't complete.
- Headless Chromium has no GPU: launch with `--use-gl=angle --use-angle=swiftshader
  --enable-unsafe-swiftshader` (in `scripts/lib.mjs` as `WEBGL_ARGS`) or every scene returns null.
  SwiftShader is for pixels only; for timing use `scripts/perf.mjs` (real GPU).
- `gl2-stage` creates and removes its own canvas. After `loseContext()` a canvas can never get a
  WebGL context again, so never reuse one across starts (motion off → on would show nothing).
- Read back a pixel (`readPixels`) in tests to assert colour, e.g. that page colour `#eeeae3` comes
  out as (238, 234, 227) — this catches colour-space mistakes immediately.

## three.js specifics (verified on three 0.187)

- WebGL2 only since r163. Call `canvas.getContext("webgl2", attributes)` yourself and hand `{ canvas, context }` to
  `WebGLRenderer`: where there is none, three writes three errors to the console before it throws.
- `renderer.setPixelRatio(Math.min(2, devicePixelRatio))`, `renderer.setSize(w, h)` from ResizeObserver,
  then `camera.aspect = w / h; camera.updateProjectionMatrix()`.
- Colour that must match the DOM: `renderer.outputColorSpace = THREE.SRGBColorSpace`,
  `renderer.toneMapping = THREE.NoToneMapping`, every colour texture `texture.colorSpace = THREE.SRGBColorSpace`,
  `MeshBasicMaterial` (unlit) for flat page planes. Tone mapping (ACES, AgX) is for photographic
  scenes and shifts page colours.
- A scene that is mostly pictures, gradients and your own shaders is simpler in display space throughout:
  leave textures at `NoColorSpace`, set colours unconverted (`new Color().setStyle(css, LinearSRGBColorSpace)`)
  and leave `colorspace_fragment` out of your `ShaderMaterial`s; blending then behaves as in CSS. Do it for
  the whole canvas or not at all: three's own materials convert, and lit ones need linear colour.
- Canvas textures: `new THREE.CanvasTexture(canvas)`; after redrawing the canvas set `needsUpdate = true`.
  `anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())`.
- Loop: own the rAF (render on demand) or `renderer.setAnimationLoop(fn)`; stop with `setAnimationLoop(null)`.
- Addons import from `three/addons/...` (maps to `examples/jsm`), e.g.
  `import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js"`.
- Dispose: traverse and dispose geometry, materials and their textures (`disposeTree`), then
  `renderer.dispose()` and `renderer.forceContextLoss()`, then remove the canvas.
- Custom shaders (`ShaderMaterial`): three always prepends `#version 300 es`, precision lines and its
  built-in uniforms/attributes (`projectionMatrix`, `modelViewMatrix`, `position`, `uv`), so never write
  `#version` or precision yourself. Default mode keeps WebGL1 syntax working (`attribute`/`varying`/
  `gl_FragColor` are `#define`d). With `glslVersion: THREE.GLSL3` write `in`/`out` and declare your own
  `out vec4` in the fragment shader. `RawShaderMaterial` injects nothing: write everything.
- GLSL shared by both stages: `dFdx`/`fwidth` do not exist in the vertex stage, and macro names starting
  with `GL_` are reserved. Both fail only when the shader compiles.
- `PCFSoftShadowMap` is gone in 0.187 (a warning, and PCF instead): use `PCFShadowMap`.
- Compile before showing: `await renderer.compileAsync(scene, camera)` for each scene, **then draw it once**: the GPU
  finishes a program at its first drawing, so without that the page halts in mid-scroll. What comes later in the story can
  be drawn one part a frame, all parts visible, into a scissor of one pixel (`warm()` in `apps/orlo/src/engine/director.ts`).
  The system keeps compiled shaders between runs, so a second test looks fine; add a random constant to every
  fragment shader in the test (wrap `shaderSource`) to see a first visit.
