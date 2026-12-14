// Cuts the original's own code out of its bundle (source/assets/main.pretty.js) as one ES module:
// three.js core becomes named imports from "three" (by the bundle's own namespace table), and the
// three.js addons it bundled (GLTFLoader, MeshoptDecoder, RoomEnvironment, BufferGeometryUtils,
// SkeletonUtils) come from "three/addons" instead.
//   node extract.mjs source/assets/main.pretty.js out.js
import { createRequire } from "node:module";
import fs from "node:fs";
const base = "/Users/leochiu.chiu/Desktop/experiments/node_modules/.pnpm/";
const req = (p, m) => createRequire(base + p + "/node_modules/")(m);
const { parse } = req("@babel+parser@7.29.18", "@babel/parser");
const traverse = req("@babel+traverse@7.29.18_supports-color@10.2.2", "@babel/traverse").default;
const generate = req("@babel+generator@7.29.17", "@babel/generator").default;
const t = req("@babel+types@7.29.18", "@babel/types");

const [bundle, out] = process.argv.slice(2);
const APP_START = 35434; // first declarator after the WebGLRenderer class (the fog uniforms)
// Bundled addons (RoomEnvironment, BufferGeometryUtils, SkeletonUtils + GLTFLoader, MeshoptDecoder), by the line range of their declarations in main.pretty.js.
const ADDON_RANGES = [
  [35564, 35643], // RoomEnvironment + its light material helper
  [38515, 38835], // BufferGeometryUtils: mergeGeometries, mergeAttributes, mergeVertices, toTrianglesDrawMode
  [42837, 45177], // SkeletonUtils.clone + GLTFLoader
  [45178, 45339], // MeshoptDecoder
];
const ADDON_IMPORTS = {
  ag: ["RoomEnvironment", "three/addons/environments/RoomEnvironment.js"],
  v_: ["mergeGeometries", "three/addons/utils/BufferGeometryUtils.js"],
  b_: ["mergeVertices", "three/addons/utils/BufferGeometryUtils.js"],
  Ov: ["GLTFLoader", "three/addons/loaders/GLTFLoader.js"],
  Oy: ["MeshoptDecoder", "three/addons/libs/meshopt_decoder.module.js"],
};
const inAddon = (line) => ADDON_RANGES.some(([a, b]) => line >= a && line <= b);

const src = fs.readFileSync(bundle, "utf8");
const ast = parse(src, { sourceType: "module" });
const exportsOf = new Map();
for (const s of ast.program.body) if (s.type === "VariableDeclaration") for (const d of s.declarations) {
  const obj = d.init?.type === "CallExpression" && d.init.arguments[0];
  if (obj?.type === "ObjectExpression" && obj.properties.some((p) => p.key?.name === "REVISION"))
    for (const p of obj.properties) if (p.value.body.type === "Identifier") exportsOf.set(p.value.body.name, p.key.name);
}
// Top-level names of the three part (anything declared before APP_START).
const threeTop = new Set();
for (const s of ast.program.body) {
  const ds = s.type === "VariableDeclaration" ? s.declarations : s.id ? [s] : [];
  for (const d of ds) if (d.loc.start.line < APP_START) threeTop.add((d.id ?? s.id).name);
}
const used = new Map(); // local -> export
traverse(ast, {
  ReferencedIdentifier(p) {
    const line = p.node.loc?.start.line ?? 0;
    if (line < APP_START || inAddon(line)) return;
    const n = p.node.name, b = p.scope.getBinding(n);
    if (!b || b.scope.block.type !== "Program" || !threeTop.has(n)) return;
    if (n === "Lf") return; // the namespace: handled below
    const e = exportsOf.get(n);
    if (!e) throw new Error(`three internal ${n} has no export`);
    used.set(n, e);
  },
});
// Keep app statements / declarators.
const body = [];
for (const s of ast.program.body) {
  const line = s.loc.start.line;
  if (s.type === "VariableDeclaration") {
    const keep = s.declarations.filter((d) => d.loc.start.line >= APP_START && !inAddon(d.loc.start.line));
    if (keep.length) body.push(t.variableDeclaration(s.kind, keep));
  } else if (s.loc.end.line >= APP_START && line >= APP_START && !inAddon(line)) body.push(s);
  else if (s.loc.end.line >= APP_START && line < APP_START) throw new Error(`statement straddles the app start at ${line}`);
}
const imports = [...used].sort((a, b) => a[1].localeCompare(b[1])).map(([l, e]) => (l === e ? e : `${e} as ${l}`));
const head = [
  `import { ${imports.join(", ")} } from "three";`,
  `import * as Lf from "three";`,
  `const ASSET = import.meta.env.BASE_URL.replace(/\\/$/, "");`,
  ...Object.entries(ADDON_IMPORTS).map(([l, [e, m]]) => `import { ${e} as ${l} } from "${m}";`),
].join("\n");
// Asset URLs are root paths on the original; here they sit under the app's base path.
const code = generate(t.program(body), { retainLines: false, comments: true }).code.replace(/`\/(media|models)\//g, "`${ASSET}/$1/");
fs.writeFileSync(out, `${head}\n\n${code}\n`);
console.log(`imports from three: ${imports.length}; statements: ${body.length}`);
