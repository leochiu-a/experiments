# Worlds one moves through

For a page that is a small place with a vehicle in it, instead of a scroll: the reader steers, bumps into
things, and finds the content standing about. (A walking figure has not been tried.) Seen working in `apps/float` (paths below are in its `src/`).

Contents: decide first · one picture of the land · physics · vehicle and water · camera · steering · look ·
words in the world · panels · opening · without the drive · looking at it and testing it

## Decide first

- The world must answer at once: something to knock over stands in the first view. Content comes second, and each place
  holds one kind of thing. Six places with one good act each are more than twelve signs.
- Everything can be reached without driving: a map whose names are buttons that take one there, a menu, and a page with
  the same content (last section but one). The map also saves the reader who is lost.
- Leave out what needs a server that others write to (messages, high scores): keep feats and best times in the browser.

## One picture of the land

Bake the whole place into one small float array first: distance to the shore, share of grass, distance to the road
(384² covers 200 units; `engine/land.ts`). Shapes are circles and thick lines joined with a smooth maximum, plus a little
simplex noise. The array answers the physics and the planting; the same numbers as a **half-float** texture answer the
shaders of ground, sea and grass (eight bits show as steps along the shore). Nothing can then disagree, and moving a bay is
one line.

Bake it inside the function that reads it, not at the first use by the shaders. Here the physics was built first, read an
array of zeros, and got a flat ground: the van drove **on** the sea, which looked fine in every screenshot.

## Physics

- A handful of balls needs no engine. As soon as boxes stack, things topple over each other or a vehicle rides on them, use
  Rapier (`@dimforge/rapier3d-compat`): hulls, sleeping, a ray-cast vehicle and height fields are in it. three.js and
  Rapier together weigh about 1.4 MB with Brotli; load them with a dynamic `import()` behind a loader, and see the
  Worker's own limit in `architecture.md`.
- `heightfield(rows, columns, heights, scale)`: one point more than cells each way, the index runs along z first
  (`heights[ix * (n + 1) + iz]`), centred on the origin.
- Put loose things to sleep where they stand (`setSleeping(true)`). They cost nothing until touched and cannot creep apart
  while the page loads. Draw each kind as one `InstancedMesh` and write a matrix only for bodies that are awake.
- A knock is a jump in a body's velocity between two steps; its size sets the loudness of the sound and the camera's shake.
- Everything that can fall over needs a way to stand up again: keep `home` for each body, and a marker that resets the set.

## Vehicle and water

- `world.createVehicleController(chassis)`: put the centre of mass well below the box (−0.55 here) and set the inertia by hand,
  or it rolls over in the first bend. Less steering angle at speed. Engine force falls to nothing at top speed. Pressing
  against the direction of travel brakes first and reverses afterwards.
- Leave the vehicle's own body out of its wheel rays (the last argument of `updateVehicle`).
- Water is one more set of forces: lift by depth minus some of the vertical speed, a little bobbing, drag, and thrust
  along the bow instead of the wheels. At the edge of the world a current pushes back; no wall needed.
- Upside down for a second and a half: put it on its wheels. One key and one button do the same, and fetch it out of the sea.
- Do not reset a "time in the water" counter in the first frame that is not in the water: waves lift the body out. Only wheels on
  the ground end it.

## Camera

Target, angle round, angle up and distance, each eased towards a wish (`engine/camera.ts`). Driving, title, reading a note and
looking at a board are only different wishes, so any change of view is one smooth move. A long lens (25°) from above keeps
the place toy-like. The target runs a little ahead of the vehicle. Turned by hand, the view swings back once under way.
On a phone stand further off, and when something is to be read, turn the target to that thing: a narrow window cannot hold both.

## Steering

- Keys by `event.code`, so that WASD works on other layouts, and the arrows too. Drop all held keys on `blur` and when a
  panel opens, or the van drives off by itself. Leave Enter and Space to a focused button.
- One finger anywhere: the drag is a **direction on the ground** (turn it by the camera's angle), not a steering wheel; its length is
  the throttle. Draw a ring round the vehicle that shows it. Straight behind means reverse: enter it above 2.5 rad and leave
  below 1.9, or it flickers between the two. Two fingers turn and zoom the view; a tap on the vehicle hops.
- Tell keys to keyboards and gestures to fingers, once, and take the hint away after the first drive.

## Look

- One function makes every material (`look()` in `engine/look.ts`): `MeshLambertMaterial` patched through `onBeforeCompile`
  with small hooks (vertex, normal, colour, glow), and `customProgramCacheKey` built from the hooks, or two different patches
  share one program. Shadows take their colour from a violet `HemisphereLight`.
- Grass: one square of instanced blades that wraps round the point the camera looks at
  (`focus + mod(seed − focus + half, size) − half`), planted by the land texture. The number of blades is then the same for any
  size of world. 60 000 on a laptop, 22 000 on a phone.
- Leaves: about 230 cards round a ball, all lit with the ball's normal. The shadow map follows the target in whole texels.
- The day is a table of a few hours (sun, sky, sea, lamps) and one number. Give a game its own hour: a round before sunrise
  needs no clock on the wall.
- A level view shows the end of the world. Let the sea fade into the sky's colour far out, and set `scene.background` to it.

## Words in the world

- Signs are canvas textures: load their fonts first. They stand up when the vehicle comes near and lie down again; only one may
  matter at a time, so keep the distance at which they rise shorter than their spacing.
- Buttons of the page lie over the world. Check every sign at 390 wide with the vehicle in front of it: here a column of
  buttons hid the ends of the notes until it became a row, and the praise for reading the last note covered that note.
- To look at something large, park the vehicle beside it first.
- Markers (a ring on the ground) offer one act, and the page shows it as a real button with its key.

## Panels

Menu and map are `<dialog>` elements. While one is open the loop returns before the physics: nothing moves, nothing is drawn. Redraw
once when the window changes size, as a new size empties the canvas. What the loop tells React goes through one small store
(`lib/state.ts`), written only when a value changes.

## Opening

Start with a disc of ground (`discard` outside a radius) and the title beside it; the first click or Enter starts the sound and
lets the radius grow. It hides nothing that is still loading: compile, draw everything once with the radius at full size, then show.

## Without the drive

`data-motion="off"` is a page with the same content: the map as a picture with numbers, the places, the notes, the works,
the keys. Reduced motion opens it by default but still offers the drive as a button; no WebGL2 opens it without. The probe for WebGL2
in the pre-paint script is one context, released at once, so `states.mjs` counts 1 there, not 0.

## Looking at it and testing it

- `?at=<place>&hour=0..1` starts anywhere at any light. Without it no view can be looked at twice.
- Photograph the map from the scene itself (an orthographic camera in tiles, development only; `scripts/map.mjs`).
- Holding a key for so many milliseconds never arrives at the same spot. Let the test steer: import the module that holds the position
  in the development server (find its address in `performance.getEntriesByType("resource")`; importing the bare path makes a second copy
  with its own zeros), and press real keys by the angle to the goal. That way a whole round was driven, and it is how the flat sea was found.
- For each feat, reach it once and read it back from storage. A screenshot cannot show that it can never be won.
- The page does not scroll, so `perf.mjs` measures a still title. Record frame times while keys are held.
