# Experiments

Motion and WebGL experiments in one repository, served as one site. Each experiment is its own
Next.js app, built and deployed on its own, and the home app stitches them together with
[Next.js Multi-Zones](https://nextjs.org/docs/app/guides/multi-zones).

| App | Path | Port (dev and start) |
|---|---|---|
| `apps/home` | `/` — the list of experiments; routes each experiment's path to its zone | 3200 |
| `apps/contour` | `/contour` — trail atlas with a WebGL flight | 3201 |
| `apps/fold` | `/fold/` — newspaper on one continuous roll | 3202 |

## Run

```bash
npm install
npm run dev      # all three apps; open http://localhost:3200
npm run build    # Turborepo builds only what changed since its last build
npm start        # production servers for all three
```

One app: `npx turbo run dev --filter=contour`. To build only the apps a branch changed:
`npx turbo run build --filter="...[origin/main]"`.

## Deploy

Each app is a separate deployment with its own root directory (`apps/<name>`). Skip a deploy when
nothing in the app changed (on Vercel, `npx turbo-ignore` as the ignored-build step).

`home` must know where each zone lives. Set these on the home deployment:

| Variable | Example |
|---|---|
| `CONTOUR_URL` | `https://contour-experiments.example.app` |
| `FOLD_URL` | `https://fold-experiments.example.app` |

Unset, they default to `http://localhost:3201` and `:3202`.

## Add an experiment

1. Create `apps/<name>` with `basePath: "/<name>"` and `env: { BASE_PATH: basePath }` in
   `next.config.ts`, and its own port in `package.json`.
2. Next prefixes the base path only for `<Link>` and the router. Raw `<a href>`, `fetch`,
   `history.pushState`, `location.pathname` and metadata icon URLs need it added or stripped:
   see `apps/fold/src/lib/base-path.ts`.
3. Add the zone to `ZONES` and `matcher` in `apps/home/src/proxy.ts`, and an entry with a poster
   to `apps/home/src/experiments.ts`.
4. Links between zones are plain `<a>` (a full page load), never `<Link>`.

Each zone keeps its own trailing-slash policy (`fold` uses `trailingSlash: true`, Contour does
not). That is why `home` routes with Proxy and `skipTrailingSlashRedirect` instead of `rewrites`,
which drop the trailing slash and would loop.
