# The Fold

A newspaper about the words the web took from print, set on one continuous roll with a working
press. Built with TanStack Start on Cloudflare Workers, served under `/fold/` on the experiments
site (see the repository README).

```bash
npm run dev       # http://localhost:3202/fold/
npm run build     # the seven pages prerendered + Worker in .cloudflare/output
npm run preview   # the build in workerd
```

Every page renders the same roll (`src/routes/_roll.tsx`); the roll moves the URL itself as the
reader reaches each page, so the router is told not to touch the scroll (`src/router.tsx`).
`/api/weather` locates the reader from Cloudflare's `request.cf`.
