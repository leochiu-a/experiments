// Splits the prettified bundle into three.js core and the rest, and reports for the rest:
// every top-level name (line), and every name it reads from the three.js part (with its export name).
import { createRequire } from "node:module";
import fs from "node:fs";
const base = "/Users/leochiu.chiu/Desktop/experiments/node_modules/.pnpm/";
const req = (p, m) => createRequire(base + p + "/node_modules/")(m);
const { parse } = req("@babel+parser@7.29.18", "@babel/parser");
const traverse = req("@babel+traverse@7.29.18_supports-color@10.2.2", "@babel/traverse").default;

const [bundle, outJson] = process.argv.slice(2);
const src = fs.readFileSync(bundle, "utf8");
const ast = parse(src, { sourceType: "module" });
const body = ast.program.body;
// three's namespace object: var Lf = t({ Name: () => local, ... })
const exportsOf = new Map(); // local -> export name
for (const s of body) if (s.type === "VariableDeclaration") for (const d of s.declarations) {
  if (d.init?.type === "CallExpression" && d.init.arguments[0]?.type === "ObjectExpression" && d.init.arguments[0].properties.some((p) => p.key?.name === "REVISION")) {
    for (const p of d.init.arguments[0].properties) {
      const b = p.value.body;
      if (b.type === "Identifier") exportsOf.set(b.name, p.key.name);
    }
  }
}
// The app starts at the declarator tg (first after the renderer class) in the statement that declares eg.
const startLine = +process.argv[4] || 35434;
const top = new Map(); // name -> {line, app}
for (const s of body) {
  const decls = s.type === "VariableDeclaration" ? s.declarations.map((d) => [d.id.name, d.loc.start.line]) : s.id ? [[s.id.name, s.loc.start.line]] : [];
  for (const [n, l] of decls) top.set(n, { line: l, app: l >= startLine });
}
const uses = new Map(); // three local -> count
traverse(ast, {
  ReferencedIdentifier(p) {
    if (p.node.loc.start.line < startLine) return;
    const n = p.node.name, b = p.scope.getBinding(n);
    if (!b || b.scope.block.type !== "Program") return;
    const t = top.get(n);
    if (t && !t.app) uses.set(n, (uses.get(n) || 0) + 1);
  },
});
const three = [...uses.keys()].map((n) => ({ local: n, export: exportsOf.get(n) ?? null, line: top.get(n).line, count: uses.get(n) }));
const app = [...top].filter(([, v]) => v.app).map(([n, v]) => ({ name: n, line: v.line }));
fs.writeFileSync(outJson, JSON.stringify({ three, app }, null, 1));
console.log("three refs:", three.length, "unexported:", three.filter((x) => !x.export).map((x) => `${x.local}@${x.line}`).join(" "));
console.log("app top-level names:", app.length);
