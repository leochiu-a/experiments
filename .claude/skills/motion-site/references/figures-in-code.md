# Figures, props and clothes without model files

Contents: which way · sculpting with distance fields · a creature for photographs · a hand that moves · places rendered in Blender · a set with its light baked · product photographs from a shader ·
clothes · holding things

For when the reference uses scanned or licensed models you cannot ship. If a freely licensed model
fits, use that; it is less work.

## Which way

| Need | Make it with | Example |
|---|---|---|
| Characters in flat colour, moving, as SVG | functions of time (`flat-figures.md`) | `apps/lug/src/figures/` |
| An animal or mascot for photographs, in many poses, coats and places | distance field in Blender, paint by NumPy | `apps/whorl/scripts/blender/` |
| Head, hands, feet, hair, rocks | distance fields, meshed once by a script | `apps/inkwell/scripts/sculpt.mjs` |
| A hand (or limb) that changes pose | the same, bound to bones | `apps/spare/scripts/hand.mjs`, `src/engine/hand.ts` |
| Products: photographs, cut-outs, a live model and line drawings of the same thing | Blender, one builder per product (`products-in-the-hand.md`) | `apps/umbel/scripts/blender/` |
| A town, garden or room seen from one side | Blender script, rendered to one picture | `apps/spare/scripts/blender/` |
| Photographs of a house, rooms, coast, flowers; a camera flight round it | the same, with a shared kit | `apps/eave/scripts/blender/`, `apps/tethera/scripts/blender/` |
| A table, room or set the camera moves through live | the same scene, its light baked to a few pictures | `apps/orlo/scripts/blender/bench.py` |
| Photographs of a made object: signs, packs, parts, a workbench | a path tracer in a fragment shader | `apps/flapjack/scripts/photos/` |
| Robes, capes, sleeves, flags | a function of (u, v, time) | `assets/starters/cloth.ts` |
| Bottles, glasses, columns, limbs | `THREE.LatheGeometry` from a profile | `apps/inkwell/src/engine/props.ts` |
| A body that is posed and flies | lathed limbs on a small bone rig | `apps/thread/src/engine/mannequin.ts` |

Dress the figure: a long robe hides the hardest anatomy, and moving cloth carries most of the life.

## Sculpting with distance fields

- Build the form from ellipsoids and tapered capsules joined with a smooth minimum. Work in real
  proportions (head 0.24 tall) and look at it from four sides with a small ray-marched preview before
  meshing. That preview is the whole feedback loop; make it first.
- Mesh on a grid, then simplify (`meshoptimizer`) but take the normals from the field, so a light mesh
  still shades smoothly. Bake occlusion from the field as a fourth normal component.
- Store positions as 16-bit and normals as 8-bit integers. Clamp to ±32767: 32768 wraps round and
  throws vertices to the opposite side of the model. All of Inkwell's sculpted meshes are 1.8 MB.

## A creature for photographs

Blender ships `openvdb` and NumPy, so a soft body needs no other tool (`apps/whorl/scripts/blender/snail.py`): fill a grid with
ellipsoids and tapering capsules joined by a smooth minimum, `copyFromArray`, `convertToPolygons`, a light smooth modifier.
Hard parts (shell, helmet, goggles, eyes) are ordinary meshes with their own (u, v).

- **Paint is a function of (u, v)** that returns colours, baked to an image with NumPy (`liveries.py`). Thirteen coats are thirteen
  short functions, and every photograph can be taken in any of them.
- Pose, coat and kit are arguments of one `build()`; each shot is a camera, a place and a call. That is how one animal
  fills a whole site and stays the same animal.
- Skin reads as wet and alive through subsurface scattering, a clear coat and elongated bumps along the body.
- A garden or street behind is a few hundred leaves and lamps far away (20 units and more) and a wide aperture. Closer, they look
  like balls; if the subject itself is soft, focus nearer to the lens rather than closing down all the way.

## A hand that moves

- Sculpt it open, fingers apart and blended with the palm but not with each other. Bind each vertex to its
  nearest finger only, and blend between the joints of that finger, so no finger drags its neighbour.
- Write poses as a few numbers per finger (curl, spread) and ease between poses. One mesh then plays every
  hand in the story: point, reach, fist, raise.
- Vary the material, not the mesh: jelly, moss, skin and an engraving are the same hand in Spare. An engraved
  portrait is the hand drawn once to a target, then lines whose width follows its brightness.
- Skin needs creases at the joints, a warmer edge where light grazes and very little bump; more reads as clay.

## Places rendered in Blender

When a scene is seen from one side and holds hundreds of things, render it once
(`blender -b -P town.py -- out.png places.json`) and draw it as a picture. Only with Blender installed
(`which blender`); a script keeps it repeatable, and nothing needs a licence.

- View transform "Standard" when the picture must match page colours or looks drawn. For anything that should
  pass as a photograph use "AgX", and match the page by painting the sky afterwards.
- Have the script also write where things landed in the picture (`world_to_camera_view`), as JSON. Pins, a
  column of light and hit areas read that file and cannot drift from the render.
- Add what moves in the shader: clouds, light, water, petals, slight parallax between picture and front.
- Build with NumPy arrays and share meshes between copies; test small and with few samples.
- For a set of photographs, put materials, plants, sun and camera in one module and give each script a
  `--view`, `--night` and `--scale`. Render everything at a third of the size first and look at it as a sheet.
- Render with a transparent film and put the sky behind in the media script: exposure and time of day can then
  change without a new render, and one picture can stand on a flat colour.
- Realism came from repetition with variation: thousands of instanced leaves and petals, bevels on every edge,
  stone in courses, grass near the camera. Night is the same scene with warm light inside and a dim blue sky.
- A film of a building is the same scene with a camera on a path (`apps/tethera/scripts/blender/lodge.py`): the first and last
  frame then match the stills. Build repeated bays as instances and let haze grow with distance; it hides where the
  landscape ends. Render the film **after** the stills: two renders on one GPU each take several times as long.
- A picture whose parts must move is rendered one layer at a time: `painted-pages.md`.
- Queue the final renders in the background and build the page meanwhile; one took 1–2 minutes on an M3.
- Look at the wide and the portrait crop before the final render, and keep the subject inside both.

## A set with its light baked

When the camera moves but the set does not, bake it: textures on simple shapes, no lights in the browser
(`apps/orlo/scripts/blender/bench.py`: a table, a wall and some thirty things in about 1.4 MB of geometry and five pictures).

- **Photograph the flat parts instead of baking them**: an orthographic camera square on to the table, mat or wall, with
  everything in front hidden from the camera (`visible_camera = False`) but still casting shadow. It is denoised and
  has no seams. Bake only the rest, joined into one mesh with one atlas.
- Leave the live object out of the bake, shadow included, and add its shadow in the shader (`one-object-story.md`).
- Write positions as Int16 and let the script print the sizes. Ship a half-size set of pictures to phones.
- Exported pictures are used with `flipY = false` when the UVs come from glTF; black props are usually this.
- Things that swap (an empty table, a pot on it) are separate meshes; shoot the table without them.

## Product photographs from a shader

For geometric objects a path tracer over distance fields (~250 lines of GLSL, run by Playwright on the real GPU, one
frame per sample, added up in a float texture) makes photographs in seconds, with no Blender. Not for plants, cloth or
faces.

- What reads as a photograph: a soft lamp of real size, four bounces, depth of field, a coloured seamless wall, wear
  and variation per part, and a filmic curve. Vary camera and scene, not only colour, or the set looks like one picture.
- Repeat by cell (`floor(p / cell)`) for thousands of parts. A cell knows only its own part, so **no step may be longer
  than the distance to the nearest neighbour outside it**: dark smudges and holes are steps that jumped into one. Cap by the
  distance to the cell's border plus the smallest gap; far away, treat the whole field as one slab.
- Raising the iteration count does not cure those smudges. Find which bound is too generous.
- Split a run by name so a fix renders only what it touched, and look at all of it as one sheet.

## Clothes

- `cloth.ts` rebuilds a sheet or tube each frame. A robe is a tube with a radius per height, folds that
  deepen towards the hem and a gust that travels down it. No simulation, no state, scrubs both ways.
- Black cloth usually means reversed winding, not lighting. Closed tubes correct themselves in the
  starter; for open sheets flip them.
- Sleeves must cover the end of the arm mesh. Cut the arm at the cuff in the shader if it shows through.

## Holding things

Place the object first, then put the hand on it: keep the grip's offset in the hand's own space, and
compute the hand's position from the object's position and the hand's rotation. Moving the object then
never breaks the grip. Check from the side as well: a forearm must lead back to the body.
