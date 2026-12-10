// Assembles the built apps (this package's dependencies) into one Worker, `experiments`.
//
// Each app is built on its own by Vite into Cloudflare's Build Output. An app whose Worker config
// has `assets.basePath` (an experiment) is mounted under that path; the one without (home) is
// mounted at the root. Static assets are merged into one tree, so every prerendered page is served
// without running any code. Each app's server bundle is kept in its own folder, and a small entry
// hands a request that no asset matched to the app that owns its path (404 pages, server routes).
import { cp, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, relative } from "node:path";
import {
  cleanBuildOutputDir,
  getWorkerAssetsDir,
  getWorkerBundleDir,
  readBuildOutput,
  writeRootConfig,
  writeWorkerConfig,
} from "@cloudflare/build-output-utils";

const WORKER = {
  name: "experiments",
  compatibilityDate: "2026-12-09",
  compatibilityFlags: ["nodejs_compat"],
  // The site's address. Cloudflare creates the DNS record and certificate on deploy.
  domains: ["experiments.leochiu.com"],
};

const root = import.meta.dirname;
const require = createRequire(import.meta.url);
const pkg = JSON.parse(await readFile(join(root, "package.json"), "utf8"));

type App = { name: string; path: string; bundleDir: string; assetsDir: string };

const apps: App[] = [];
for (const name of Object.keys(pkg.dependencies)) {
  const appRoot = dirname(require.resolve(`${name}/package.json`));
  const { workers } = await readBuildOutput(appRoot);
  const { config, bundleDir, assetsDir } = workers.default;
  if (!bundleDir || !assetsDir) throw new Error(`${name}: expected both a server bundle and assets`);
  apps.push({ name, path: config.assets?.basePath ?? "", bundleDir, assetsDir });
}
if (apps.filter((app) => app.path === "").length !== 1) {
  throw new Error("exactly one app (home) must have no assets.basePath");
}

await cleanBuildOutputDir(root);
const bundleOut = getWorkerBundleDir(root);
const assetsOut = getWorkerAssetsDir(root);
for (const app of apps) {
  await cp(app.bundleDir, join(bundleOut, app.name), { recursive: true });
  await cp(app.assetsDir, join(assetsOut, app.path), { recursive: true });
}

// Longest path first, so the root app (path "") only gets what no experiment claims.
const routed = [...apps].sort((a, b) => b.path.length - a.path.length);
await writeFile(
  join(bundleOut, "index.js"),
  `${routed.map((app, i) => `import app${i} from "./${app.name}/index.js";`).join("\n")}

const APPS = [
${routed.map((app, i) => `  [${JSON.stringify(app.path)}, app${i}],`).join("\n")}
];

export default {
  fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    const [, app] = APPS.find(([path]) => pathname === path || pathname.startsWith(path + "/"));
    return app.fetch(request, env, ctx);
  },
};
`,
);

await writeWorkerConfig({
  root,
  config: WORKER,
  manifest: { type: "partial", mainModule: "index.js", modules: {} },
});
await writeRootConfig({
  root,
  buildContext: { isPreview: false, mode: "production" },
  producer: { name: pkg.name, version: pkg.version },
});

// The same Worker for `wrangler dev` (npm run preview): Build Output has no local runner.
await writeFile(
  join(root, ".cloudflare", "wrangler.json"),
  JSON.stringify(
    {
      name: WORKER.name,
      compatibility_date: WORKER.compatibilityDate,
      compatibility_flags: WORKER.compatibilityFlags,
      main: relative(join(root, ".cloudflare"), join(bundleOut, "index.js")),
      no_bundle: true,
      find_additional_modules: true,
      rules: [{ type: "ESModule", globs: ["**/*.js"] }],
      assets: { directory: relative(join(root, ".cloudflare"), assetsOut) },
    },
    null,
    2,
  ),
);

console.log(apps.map((app) => `${app.path || "/"} ← ${app.name}`).join("\n"));
