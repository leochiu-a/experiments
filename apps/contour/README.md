# Contour

A trail atlas of an invented range: the cover map lifts into relief and the camera walks the Ridge
Route as you scroll. Built with TanStack Start on Cloudflare Workers, served under `/contour/` on the
experiments site (see the repository README).

```bash
npm run dev       # http://localhost:3201/contour/
npm run build     # prerendered page + Worker in .cloudflare/output
npm run preview   # the build in workerd
```

Motion spec and QA: `docs/motion-spec.md`, `scripts/states.mjs`, `scripts/motion-shots.mjs`,
`scripts/perf.mjs` (each takes the base URL, default `http://localhost:3201/contour/`).
