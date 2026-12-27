# Float

A clone, for study, of [Bruno Simon's portfolio](https://bruno-simon.com): a small world one drives through instead of
scrolling. Here it is an island before breakfast and the vehicle is an electric milk van, which also swims. All words,
shapes, sounds and code are this repository's own. Built with three.js and Rapier inside TanStack Start on Cloudflare
Workers, served under `/float/` on the experiments site (see the repository README).

```bash
pnpm dev      # http://localhost:3217/float/
pnpm build    # the page prerendered + Worker in .cloudflare/output
```

`?at=gate|board|notes|skittles|dairy|churns` starts at a place, `&hour=0..1` at a time of day (0.7 is night), and
`?motion=off` opens the version on paper.

## How it is put together

- `engine/land.ts` bakes one 384-pixel picture of the whole island: distance to the shore, grass, distance to the road.
  The ground, the sea, the grass, the wheels, the buoyancy and the planting all read it, so they cannot disagree.
- `engine/float.ts` is Rapier's ray-cast vehicle with a second set of forces for water. `engine/physics.ts` holds the
  bodies that can be knocked over, and draws them from instanced meshes.
- `engine/look.ts` is the one material: Lambert light, coloured shadows, the hour of the day, and the disc outside which
  nothing exists until the start.
- The grass is one patch of blades that wraps round the point the camera looks at.
- `engine/camera.ts` eases a target, an angle and a distance. Driving, reading a note, the noticeboard and the title are
  four sets of those numbers.
- `engine/controls.ts` takes keys, one finger (drive that way), two fingers and the mouse (the view).
- `lib/state.ts` is all that the loop and React tell each other. A dialog stops the loop.
- `components/paper.tsx` is the same content without the drive, for reduced motion, no WebGL2 and by choice.

## Assets

- `scripts/assets.mjs` cuts the letters out of Bagel Fat One and the noticeboard's pictures out of the index's posters.
- `scripts/map.mjs` photographs the island from above, off the running dev server. Run it after moving anything.
