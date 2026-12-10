# Experiments

Motion and WebGL experiments in one repository, served as one site on Cloudflare Workers. Each
experiment is its own [TanStack Start](https://tanstack.com/start) app and its own Worker, built
and deployed on its own. The `home` Worker is the front door: it serves the index and hands each
experiment's path to that experiment's Worker over a
[service binding](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/).
Live at [experiments.leochiu.com](https://experiments.leochiu.com).

![The index at experiments.leochiu.com](docs/screenshots/home.jpg)

| App | Worker | Path | Port |
|---|---|---|---|
| `apps/home` | `experiments-home` | `/`: the list of experiments; routes each experiment's path to its Worker | 3200 |
| `apps/contour` | `experiments-contour` | `/contour/`: trail atlas with a WebGL flight | 3201 |
| `apps/fold` | `experiments-fold` | `/fold/`: newspaper on one continuous roll | 3202 |
| `apps/crumb` | `experiments-crumb` | `/crumb/`: a croissant baked in one scroll | 3203 |

| [Contour](https://experiments.leochiu.com/contour/) | [The Fold](https://experiments.leochiu.com/fold/) |
|---|---|
| ![Contour's cover: the atlas title over a relief map of the range](docs/screenshots/contour.jpg) | ![The Fold's front page: masthead and the lead headline](docs/screenshots/fold.jpg) |

Every experiment carries the same bar at the bottom of the page (`packages/site-bar`): back to
the index, its source on GitHub, and for a clone, a link to the original site.

Every page is prerendered at build time and served as a static asset. The Workers render only
what is not prerendered (404 pages) and server routes (`/fold/api/weather`).

## Run

```bash
npm install
npm run dev       # all the apps in workerd; open http://localhost:3200
npm run build     # Turborepo builds only what changed since its last build
npm run preview   # the builds of all of them, in workerd
```

Locally, the home Worker reaches the others through Miniflare's dev registry, so the apps it
forwards to must be running too (`npm run dev` and `npm run preview` start all of them). One app on
its own: `npx turbo run dev --filter=contour`, then open http://localhost:3201/contour/.

## Deploy

Log in once with `npx cf auth login`. Then:

```bash
npx turbo run deploy --filter=fold   # build (cached if unchanged) and deploy one Worker
npm run deploy                       # all of them
```

Deploy `contour`, `fold` and `crumb` before the first `home` deploy: home's bindings name their Workers.
To deploy only what a branch changed: `npx turbo run deploy --filter="...[origin/main]"`.
`npx cf deploy --prebuilt --dry-run` in an app checks its build without uploading.

The site is served at https://experiments.leochiu.com, home's custom domain (`domains` in
`apps/home/cloudflare.config.ts`); Cloudflare manages its DNS record and certificate.

## Skills

`.claude/skills/motion-site` is the Claude Code skill these experiments were built with: motion
specs, architecture, WebGL and canvas guides, QA scripts and starter modules. Claude Code loads it
when working in this repository.

## Add an experiment

1. Create `apps/<name>` like `apps/contour`: Vite `base: "/<name>/"` in `vite.config.ts`, and in
   `cloudflare.config.ts` a Worker named `experiments-<name>` with `assets: { basePath: "/<name>" }`.
2. The router and `<Link>` get the base path from Vite's `base`. Raw `<a href>`, `fetch`,
   `history.pushState` and `location.pathname` need it added or stripped: see
   `apps/fold/src/lib/base-path.ts`.
3. In `apps/home`, add a binding to `cloudflare.config.ts`, the path to `ZONES` in
   `src/zones.ts`, and an entry with a poster to `src/experiments.ts`.
4. Links between experiments are plain `<a>` (a full page load), never `<Link>`.
5. Add `@experiments/site-bar` as a dependency and render `<SiteBar>` in the root route, with
   `original` for a clone and `hideWhile` naming the attributes on `<html>` that mark an intro or a
   full-screen view.
