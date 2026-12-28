# Experiments

Motion and WebGL experiments in one repository, served as one site by one Cloudflare Worker,
`experiments`. Each experiment is its own [TanStack Start](https://tanstack.com/start) app, built on
its own; `apps/site` assembles the builds into the one Worker: every app's static assets under its
path, and an entry that hands each path the static assets do not answer to the app that owns it.
Live at [experiments.leochiu.com](https://experiments.leochiu.com).

![The index at experiments.leochiu.com](docs/screenshots/home.jpg)

| App | Path | Dev port |
|---|---|---|
| `apps/home` | `/`: the list of experiments | 3200 |
| `apps/contour` | `/contour/`: trail atlas with a WebGL flight | 3201 |
| `apps/fold` | `/fold/`: newspaper on one continuous roll | 3202 |
| `apps/crumb` | `/crumb/`: a croissant baked in one scroll | 3203 |
| `apps/orbit` | `/orbit/`: a portfolio of the experiments on a slider, a gallery and a sphere | 3204 |
| `apps/syllabus` | `/syllabus/`: a season of lectures on how these experiments move | 3205 |
| `apps/thread` | `/thread/`: one scroll through six WebGL worlds on a red thread | 3206 |
| `apps/inkwell` | `/inkwell/`: an uncoloured drawing walks through thirteen woodcut panels to find ink | 3207 |
| `apps/spare` | `/spare/`: a scrolled story about the hour nobody booked, from a full day to an idle town | 3208 |
| `apps/eave` | `/eave/`: a house for swallows, with an arch for a curtain and a list of nests | 3209 |
| `apps/flapjack` | `/flapjack/`: a workshop of flip-dot boards, shaded with one 4 × 4 letter | 3210 |
| `apps/tethera` | `/tethera/`: a rest house for counted sheep, woven out of upright threads | 3211 |
| `apps/umbel` | `/umbel/`: garden furniture for insects, to turn in the hand and paint | 3212 |
| `apps/orlo` | `/orlo/`: the launch of a plant saucer, sixty windows long | 3213 |
| `apps/wrack` | `/wrack/`: scroll lowers the sea and uncovers a story, oldest at the bottom | 3214 |
| `apps/vanitas` | `/vanitas/`: release notes for six still lifes that burn into one another | 3216 |
| `apps/float` | `/float/`: an island to drive round in a milk van, with things to knock over | 3217 |
| `apps/lug` | `/lug/`: a removals firm of animals who walk everything over, along a road that is laid as you scroll | 3218 |
| `apps/whorl` | `/whorl/`: the home page of a racing snail, whose kit shows wherever the pointer has just been | 3219 |
| `apps/snout` | `/snout/`: a comic about a mole who digs upwards, in matchboxes, on pages that keep moving | 3220 |
| `apps/valance` | `/valance/`: the yard office of a toy railway under a bed, a film that turns into wires as you scroll | 3221 |
| `apps/lent` | `/lent/`: the register of sixty years of borrowing on one street, a thousand pictures that gather as you scroll | 3222 |
| `apps/dollop` | `/dollop/`: a mountaineering club for people one centimetre tall, four mountains of Sunday lunch in one sky of steam | 3223 |
| `apps/mizzle` | `/mizzle/`: a machine for indoor weather that turns, comes apart on paper and shows eight weathers on its glass | 3224 |
| `apps/site` | all of the above, as the one Worker | 3200 (preview) |

| [Contour](https://experiments.leochiu.com/contour/) | [The Fold](https://experiments.leochiu.com/fold/) |
|---|---|
| ![Contour's cover: the atlas title over a relief map of the range](docs/screenshots/contour.jpg) | ![The Fold's front page: masthead and the lead headline](docs/screenshots/fold.jpg) |
| [Maison Crumb](https://experiments.leochiu.com/crumb/) | [Orbit](https://experiments.leochiu.com/orbit/) |
| ![Maison Crumb's first frame: "Fold the butter." beside butter and an egg over a bowl](docs/screenshots/crumb.jpg) | ![Orbit's sphere view: screenshots of the experiments as cards around the "L" monogram](docs/screenshots/orbit.jpg) |
| [Syllabus](https://experiments.leochiu.com/syllabus/) | [One Thread](https://experiments.leochiu.com/thread/) |
| ![Syllabus's lecture cards: the MOTION S01 header over pictures cut from the experiments](docs/screenshots/syllabus.jpg) | ![One Thread's work world: the Contour card beside a glass egg on the red thread](docs/screenshots/thread.jpg) |
| [Inkwell](https://experiments.leochiu.com/inkwell/) | [Spare](https://experiments.leochiu.com/spare/) |
| ![Inkwell's desert panel: a robed figure on stone steps before a red disc, drawn in ink lines](docs/screenshots/inkwell.jpg) | ![Spare's second act: a raised hand behind panes of broken glass with sums about the hours of a week, on a red curtain](docs/screenshots/spare.jpg) |
| [Eave](https://experiments.leochiu.com/eave/) | [Flapjack](https://experiments.leochiu.com/flapjack/) |
| ![Eave's first view: a stone house with bougainvillea around a pool under a deep blue sky, titled "Under the eaves"](docs/screenshots/eave.jpg) | ![Flapjack's first view: a wall of large painted discs turning in the dark behind the title "A sign workshop for boards that flip and never glow"](docs/screenshots/flapjack.jpg) |
| [Tethera](https://experiments.leochiu.com/tethera/) | [Umbel](https://experiments.leochiu.com/umbel/) |
| ![Tethera's opening scrolled halfway: a hill, a spruce and a cloud woven out of upright bars around a small picture of the lodge](docs/screenshots/tethera.jpg) | ![Umbel's first view: small pictures of insect-sized garden furniture flying towards the reader around the title "Furniture for the small, made for the garden"](docs/screenshots/umbel.jpg) |
| [Orlo](https://experiments.leochiu.com/orlo/) | [Wrack](https://experiments.leochiu.com/wrack/) |
| ![Orlo's first view: a terracotta saucer on a green cutting mat between garden tools, seen from above under the word ORLO](docs/screenshots/orlo.jpg) | ![Wrack part way through its first ebb: the words THE SEA LEFT. YOU STAYED. cut into pink sand, the upper ones full of water that mirrors the sky, the lower ones still under green water](docs/screenshots/wrack.jpg) |
| [Vanitas](https://experiments.leochiu.com/vanitas/) | [Float](https://experiments.leochiu.com/float/) |
| ![Vanitas's first view: oil-painted fruit hanging on strings over green hills around a framed card titled "The Still Life Edition", with a lime yo-yo below](docs/screenshots/vanitas.jpg) | ![Float's island: a blue milk van on orange paving behind the word FLOAT in thick white letters, with pink trees, grass and crates of bottles around it](docs/screenshots/float.jpg) |
| [Lug](https://experiments.leochiu.com/lug/) | [Whorl](https://experiments.leochiu.com/whorl/) |
| ![Lug's first view: a goose, a hare and a bear carrying a blue sofa with a sleeping black cat over their heads, on orange under the title "We walk it over"](docs/screenshots/lug.jpg) | ![Whorl's first view: a brown garden snail with amber eyes and a striped scarf; where the pointer passed he wears a pink helmet with a black visor](docs/screenshots/whorl.jpg) |
| [Snout](https://experiments.leochiu.com/snout/) | [Valance](https://experiments.leochiu.com/valance/) |
| ![Snout's first view: a mole with a pink star for a nose and a yellow hard hat, between a worm in a bowler hat and a green stag beetle, seen through an opening in the shape of a mole's hand](docs/screenshots/snout.jpg) | ![Valance half way through its opening: a red toy steam train under a bed at sunset, the wires of a scan already drawn over it](docs/screenshots/valance.jpg) |
| [Lent](https://experiments.leochiu.com/lent/) | [Dollop](https://experiments.leochiu.com/dollop/) |
| ![Lent's ring of ten borrowers: hundreds of small pictures of household things in clusters, each beside the name of the person who borrowed them](docs/screenshots/lent.jpg) | ![Dollop's first screen: a mountain of mashed potato with a pat of butter on its summit, standing in clouds of steam beside the club's name](docs/screenshots/dollop.jpg) |
| [Mizzle](https://experiments.leochiu.com/mizzle/) | |
| ![Mizzle's first view: a black cylinder seen from the front, its glass ringed in eight colours with a red umbrella made of lines on it, beside the title "Indoor weather, made to order"](docs/screenshots/mizzle.jpg) | |

Every experiment carries the same bar at the bottom of the page (`packages/site-bar`): back to
the index, its source on GitHub, and for a clone, a link to the original site.

Every page is prerendered at build time and served as a static asset. The Worker renders only
what is not prerendered (404 pages) and server routes (`/fold/api/weather`).

## Run

```bash
pnpm install
pnpm dev       # every app on its own port, in workerd (table above)
pnpm build     # Turborepo builds only what changed since its last build, then assembles the site
pnpm preview   # the assembled Worker in workerd; open http://localhost:3200
```

In dev each app runs on its own, so links between them (the index to an experiment, the site bar
back to the index) only work in `pnpm preview`. One app on its own:
`pnpm turbo run dev --filter=contour`, then open http://localhost:3201/contour/.

## Lint and format

```bash
pnpm lint       # oxlint over the repository, then tsc in every package
pnpm lint:fix   # oxlint's safe fixes
pnpm format     # oxfmt over the repository
```

A commit runs both on the staged files (husky and lint-staged; `pnpm install` sets up the hook).
Rules are in `.oxlintrc.json`, formatting in `.oxfmtrc.json`; captured sources in `docs/` are left as they are.

## Deploy

A push to `main` deploys on its own (`.github/workflows/deploy.yml`), but only when the push changed
something the site is built from: an app, a package they use, their dependencies or `turbo.json`.
A push of docs, screenshots or this README deploys nothing. Turborepo decides
(`turbo run deploy --affected`, against the commit before the push). The workflow needs two
repository secrets: `CLOUDFLARE_API_TOKEN` (an API token from the "Edit Cloudflare Workers"
template) and `CLOUDFLARE_ACCOUNT_ID`. Run it by hand from the Actions tab to deploy `main` as it is.

To deploy from your machine, log in once with `pnpm cf auth login`. Then:

```bash
pnpm run deploy   # build what changed, assemble, and deploy the one Worker
```

Every deploy is the whole site as one new version; Cloudflare uploads only the asset files that
changed. `pnpm cf deploy --prebuilt --dry-run` in `apps/site` checks the assembled build without
uploading.

The site is served at https://experiments.leochiu.com, the Worker's custom domain (`domains` in
`apps/site/assemble.ts`); Cloudflare manages its DNS record and certificate.

## Skills

`.claude/skills/motion-site` is the Claude Code skill these experiments were built with: motion
specs, architecture, WebGL and canvas guides, QA scripts and starter modules. Claude Code loads it
when working in this repository.

## Add an experiment

1. Create `apps/<name>` like `apps/contour`: Vite `base: "/<name>/"` in `vite.config.ts`, and in
   `cloudflare.config.ts` a Worker named `experiments-<name>` (for Vite only) with `assets: { basePath: "/<name>" }`.
2. The router and `<Link>` get the base path from Vite's `base`. Raw `<a href>`, `fetch`,
   `history.pushState` and `location.pathname` need it added or stripped: see
   `apps/fold/src/lib/base-path.ts`.
3. Add the app to `dependencies` in `apps/site/package.json` as `"<name>": "workspace:*"` (that
   mounts it at its `basePath`),
   and an entry with a poster to `apps/home/src/experiments.ts`.
4. Links between experiments are plain `<a>` (a full page load), never `<Link>`.
5. Add `"@experiments/site-bar": "workspace:*"` as a dependency and render `<SiteBar>` in the root route, with
   `original` for a clone and `hideWhile` naming the attributes on `<html>` that mark an intro or a
   full-screen view.
