# Figures, props and clothes without model files

Contents: which way · sculpting with distance fields · a hand that moves · places rendered in Blender ·
clothes · holding things

For when the reference uses scanned or licensed models you cannot ship. If a freely licensed model
fits, use that; it is less work.

## Which way

| Need | Make it with | Example |
|---|---|---|
| Head, hands, feet, hair, rocks | distance fields, meshed once by a script | `apps/inkwell/scripts/sculpt.mjs` |
| A hand (or limb) that changes pose | the same, bound to bones | `apps/spare/scripts/hand.mjs`, `src/engine/hand.ts` |
| A town, garden or room seen from one side | Blender script, rendered to one picture | `apps/spare/scripts/blender/` |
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

- Set the view transform to "Standard", or the film look shifts every colour you chose.
- Have the script also write where things landed in the picture (`world_to_camera_view`), as JSON. Pins, a
  column of light and hit areas read that file and cannot drift from the render.
- Add what moves in the shader: clouds, light, water, petals, slight parallax between picture and front.
- Build with NumPy arrays and share meshes between copies; test small and with few samples.
- Look at the wide and the portrait crop before the final render, and keep the subject inside both.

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
