// Captures a reference site's source verbatim, so layout and behaviour are copied, not guessed:
// every route's HTML, its <main> fragment, each stylesheet and script it loads (same origin),
// inline <style>/<script> blocks, and prettified copies of the scripts for line-range reading.
// ES modules are followed through their relative imports (static, re-exports and `import()`), and
// the whole tree is also written under <outDir>/modules/ with its original paths, ready to port.
//
// Usage: node <skill>/scripts/capture.mjs <baseUrl> <outDir> <path> [path...]
//   e.g. node capture.mjs https://example.com docs/research/source / /about/ /work/
// Prettifying uses the project's prettier if installed (a dev dependency); otherwise raw copies only.
// Also fetch a 404 route (e.g. /no-such-page/) — it is a real page with its own design.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const [base, outDir, ...routes] = process.argv.slice(2);
if (!base || !outDir || !routes.length) {
  console.error("Usage: capture.mjs <baseUrl> <outDir> <path> [path...]");
  process.exit(1);
}
const origin = new URL(base).origin;
const dirs = { pages: path.join(outDir, "pages"), assets: path.join(outDir, "assets"), modules: path.join(outDir, "modules") };
Object.values(dirs).forEach((dir) => fs.mkdirSync(dir, { recursive: true }));
let prettier = null;
try {
  prettier = createRequire(`${process.cwd()}/`)("prettier");
} catch {}

const slug = (route) => route.replace(/^\/|\/$/g, "").replace(/[^a-z0-9-]+/gi, "-") || "index";
const seen = new Set();
const inline = { styles: [], scripts: [] };
const bare = new Set();

// Specifiers of `import … from "x"`, `import "x"`, `export … from "x"` and `import("x")`.
// Minifiers also write import(`x`); one with a ${…} inside cannot be known here.
const IMPORTS = /(?:\bimport\s*(?:[\w*{}\s,$]+\s*from\s*)?|\bexport\s*[\w*{}\s,$]+\s*from\s*|\bimport\s*\(\s*)(["'`])([^"'`$]+)\1/g;

// Workers: new Worker(new URL("scene.js", import.meta.url)). A name without ./ is still a file here.
const WORKERS = /\bnew\s+URL\(\s*(["'`])([^"'`$]+\.m?js)\1\s*,\s*import\.meta\.url/g;

function moduleImports(body, url) {
  const found = [];
  for (const [, , file] of body.matchAll(WORKERS)) {
    const target = new URL(file, url);
    if (target.origin === origin) found.push(target.href);
  }
  for (const [, , spec] of body.matchAll(IMPORTS)) {
    if (/^(\.{0,2}\/|https?:)/.test(spec)) {
      const target = new URL(spec, url);
      if (target.origin === origin) found.push(target.href);
    } else bare.add(spec);
  }
  return found;
}

async function save(url, isModule = false) {
  if (seen.has(url)) return;
  seen.add(url);
  const response = await fetch(url);
  if (!response.ok) return console.warn(`  ${response.status} ${url}`);
  const name = new URL(url).pathname.replace(/^\//, "").replace(/\//g, "__") || "asset";
  const body = await response.text();
  fs.writeFileSync(path.join(dirs.assets, name), body);
  if (prettier && /\.(m?js|css)$/.test(name)) {
    try {
      const pretty = await prettier.format(body, { parser: name.endsWith(".css") ? "css" : "babel", printWidth: 110 });
      fs.writeFileSync(path.join(dirs.assets, name.replace(/\.(m?js|css)$/, ".pretty.$1")), pretty);
    } catch (error) {
      console.warn(`  could not prettify ${name}: ${String(error).slice(0, 120)}`);
    }
  }
  console.log(`  asset ${name} (${body.length} bytes)`);
  if (isModule || /\bimport\b|\bexport\b/.test(body)) {
    const imports = moduleImports(body, url);
    if (isModule || imports.length) {
      const file = path.join(dirs.modules, new URL(url).pathname);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, body);
      for (const next of imports) await save(next, true);
    }
  }
}

for (const route of routes) {
  const url = new URL(route, origin).href;
  const response = await fetch(url);
  const html = await response.text();
  const name = slug(route);
  fs.writeFileSync(path.join(dirs.pages, `${name}.html`), html);
  const main = html.match(/<main[\s\S]*?<\/main>/i)?.[0];
  if (main) fs.writeFileSync(path.join(dirs.pages, `${name}.main.html`), main);
  console.log(`${route} -> HTTP ${response.status}, ${html.length} bytes${main ? "" : " (no <main>)"}`);
  for (const [, href] of html.matchAll(/<link[^>]+rel=["']?stylesheet["']?[^>]*href=["']([^"']+)["']/gi)) {
    const asset = new URL(href, url);
    if (asset.origin === origin) await save(asset.href);
  }
  for (const [tag, src] of html.matchAll(/<script[^>]+src=["']([^"']+)["'][^>]*>/gi)) {
    const asset = new URL(src, url);
    if (asset.origin === origin) await save(asset.href, /type=["']?module/i.test(tag));
  }
  for (const [, href] of html.matchAll(/<link[^>]+rel=["']?modulepreload["']?[^>]*href=["']([^"']+)["']/gi)) {
    const asset = new URL(href, url);
    if (asset.origin === origin) await save(asset.href, true);
  }
  for (const [, css] of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) inline.styles.push(`/* ${route} */\n${css}`);
  for (const [, js] of html.matchAll(/<script(?![^>]+src=)[^>]*>([\s\S]*?)<\/script>/gi)) if (js.trim()) inline.scripts.push(`// ${route}\n${js}`);
}
fs.writeFileSync(path.join(outDir, "inline-styles.css"), inline.styles.join("\n\n"));
fs.writeFileSync(path.join(outDir, "inline-scripts.js"), inline.scripts.join("\n\n"));
const modules = fs.readdirSync(dirs.modules, { recursive: true }).filter((f) => /\.m?js$/.test(f));
if (modules.length) console.log(`\n${modules.length} ES modules in ${dirs.modules} (see clone-workflow.md, 2b).`);
if (bare.size) console.log(`Bare imports (npm packages or an import map): ${[...bare].sort().join(", ")}`);
console.log(`\nSaved to ${outDir}. Next: map the bundle (read it; do not trust names) — see references/clone-workflow.md.`);
