# Original work: from no theme to a finished page

Contents: agree on the motion · no theme yet · one idea, one number · words · core effect first · judge it three
times · scaffold · static first

## Agree on the motion

Fill `assets/motion-spec-template.md` with the user (save it as `docs/motion-spec.md`): the page top to
bottom, every effect's trigger, property, from→to, timing (a scroll range for scroll-mapped effects,
never a duration), easing and what motion-off shows, the phases of each scroll scene, and 3–5 key frames
per scene. Get explicit agreement. If the user has
left the decisions to you, review the spec yourself instead and write the answers in it: what would make this only a wipe or a
fade, where it repeats itself, whether the ending works for somebody who touched nothing. If the user has a reference site or video, treat it as the reference
and follow `clone-workflow.md`.

## No theme yet

Offer 2–3 concrete concepts, each naming which section carries which effect and which row of the routing
table in `SKILL.md` it comes from. Recommend the one where one data source drives both the 2D and the 3D
view: the hand-off then lines up by construction. Then fill the spec for the chosen one.

## One idea, one number

With no reference, the danger is a page of good effects that belong to nothing.

- Say the idea as "scroll is the …" (the water level, the hour, the distance). One number then drives picture, words, sound and
  controls, and a new effect has to answer to it or it goes. The progress bar is the thing itself.
- Give a reason for each choice of palette, type, layout and sound that comes from the idea. "Looks good" also fits every other
  site. List what the first draft would do by habit (dark page with particles, glass cards, centred hero, fade-ins)
  and do none of it.
- Keep a colour for the instruments (level, buttons) that the picture never uses.
- Ask what follows the number late. Lag is what makes an effect look physical (`scene-under-text.md`).

## Words

Write the whole text before the scenes; it decides how many there are. Put every string in one file (`lib/story.ts` in
`apps/wrack`). Set rules for it, such as: a fact, then its consequence; never name the feeling. An ending lands when it
changes something already read, so make the first line the thing it changes and the largest thing on the page. Guard it: no
focus order, link or autoplay may bring a reader there early.

## Core effect first

Build one screen of the hardest effect with real copy before any second scene. If it does not make somebody want to scroll,
change the idea, not the number of scenes. The rest (story, objects, sound, phones) goes on top of something that works.

## Judge it three times

After the core effect, after the first full pass and before finishing: a sheet of frames through the whole scroll at 1440 and
390, open it, write down what is weak before touching code, fix that list, look again. The questions are different each time:
does the material convince; does the rhythm hold and does each scene differ; is anything at an edge, in the still version or on
a phone unfinished. There is no reference to compare with, so compare with the spec's key frames.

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
a layer on a page that works. When the pictures come out of the live scene, the still page gets its final ones last:
look at it again then, at both widths.
