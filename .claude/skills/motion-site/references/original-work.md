# Original work: from no theme to a static page

Contents: agree on the motion · no theme yet · scaffold · static first

## Agree on the motion

Fill `assets/motion-spec-template.md` with the user (save it as `docs/motion-spec.md`): the page top to
bottom, every effect's trigger, property, from→to, timing (a scroll range for scroll-mapped effects,
never a duration), easing and what motion-off shows, the phases of each scroll scene, and 3–5 key frames
per scene. Get explicit agreement. If the user has a reference site or video, treat it as the reference
and follow `clone-workflow.md`.

## No theme yet

Offer 2–3 concrete concepts, each naming which section carries which effect and which row of the routing
table in `SKILL.md` it comes from. Recommend the one where one data source drives both the 2D and the 3D
view: the hand-off then lines up by construction. Then fill the spec for the chosen one.

## Scaffold

In the experiments repository, follow "Add an experiment" in its `README.md` (TanStack Start app under
`apps/`, own dev port and base path) and copy the shape of the closest app. Elsewhere, for Next.js
(checked at create-next-app 16; see `--help` for later versions):

```bash
npx create-next-app@latest <dir> --ts --app --src-dir --no-tailwind --no-react-compiler --no-cache-components --eslint --import-alias "@/*" --use-npm --yes
```

- `--no-tailwind`: write the design's own stylesheet (utilities collide with hand-named classes).
  `--no-cache-components`: `--yes` turns Cache Components on, which changes rendering rules the starters
  don't need. Scaffold before writing `docs/`, so the folder starts empty.
- The generated `AGENTS.md` tells agents to read `node_modules/next/dist/docs/` before writing Next.js
  code. Do that for any Next API you are not sure of.
- Add the project's production server to the workspace's `.claude/launch.json` (see `qa.md`).

## Static first

Lay out every section as static, accessible HTML/CSS that already looks right with motion off. Motion is
a layer on a page that works.
