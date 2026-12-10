# Pitfalls (each one happened; symptom → cause → fix)

| Symptom | Cause | Fix |
|---|---|---|
| Contents panel opens as a thin strip; nav overlaps on phones | Tailwind generated `.contents{display:contents}` from the original's class name | Don't load Tailwind utilities with an original stylesheet |
| 404 page stays dark with a crosshair forever | Pre-paint script set intro attributes; the 404 route has no intro component to clear them | Pre-paint decides from a list of routes that have the intro |
| `page.goto(..., "networkidle")` times out | Error-status fetch whose body was never read stays open | Always read (`await res.json()`) or cancel the body; use `"load"` in scripts |
| Headers wrap to two lines on phones; sections taller | Substitute font 6–24% wider than the original | Measure with font-width.mjs; `font-stretch` (wdth axis) or `size-adjust` |
| Builder ported the wrong feature | Bundle range labelled by guess, not by reading its body | Identify modules by their selectors/strings/shaders |
| Two builders ported the same module | Ownership not written down before dispatch | Ownership table of files and line ranges first |
| Thrown object lost on the next page | Navigated with `location.href` (full load) | `router.push` to keep in-memory hand-off |
| Turbopack "can't resolve next" in a worktree | Symlinked `node_modules` | APFS clone (`cp -cR`) or `next dev --webpack` |
| `tsc` error `LayoutProps` not found in fresh worktree | Next's generated types missing | `next typegen` before `tsc` |
| All WebGL blank in Playwright | Headless Chromium without a GL backend | `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader` |
| Scroll effect never triggers in tests | `scrollTo` jumps; the effect waits for wheel input/rest via Lenis | Drive with `page.mouse.wheel` and wait for rest |
| Hydration mismatch on dates | "Today" computed during render | Stable server placeholder; replace after mount |
| Lint errors on every `<a>` in converted pages | `@next/next/no-html-link-for-pages` | Turn the rule off project-wide when a client router intercepts plain anchors; no per-file disables |
| Page colours shift inside the 3D scene | Tone mapping / linear textures in three.js | `SRGBColorSpace` output and textures, `NoToneMapping`, unlit material |
| Text on a tilted plane is mush | No mipmaps/anisotropy on the page texture | Mipmaps + anisotropy ≤ 8 |
| Next scene fails on iPhone after several page visits | WebGL contexts leaked | `loseContext()` / `forceContextLoss()` on destroy |
| Motion switch off leaves half-animated state | Module only checked motion at load | Every module stops and restores its still state on `site:state` |
| Picture drawn in the fallback font | Canvas painted before fonts loaded | Redraw after `document.fonts.ready` |
| Black canvas, no error | Shader compile failure not logged | Log `getShaderInfoLog` with numbered source; return null |
| Scroll-mapped animation jumps on mobile when toolbar hides | Heights in `vh` | `lvh` for scene heights |
