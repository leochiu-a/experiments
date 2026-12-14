// Renames the engine's top-level names (names-*.txt) and splits main.js into one ES module per
// section. Unnamed top-level statements stay with the declaration before them; everything from the
// `main` section on stays in main.js (the entry). Imports between modules are worked out from use.
//   node split.mjs <main.js> <outDir> names-a.txt names-b.txt …
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const base = "/Users/leochiu.chiu/Desktop/experiments/node_modules/.pnpm/";
const req = (p, m) => createRequire(base + p + "/node_modules/")(m);
const { parse } = req("@babel+parser@7.29.18", "@babel/parser");
const traverse = req("@babel+traverse@7.29.18_supports-color@10.2.2", "@babel/traverse").default;
const generate = req("@babel+generator@7.29.17", "@babel/generator").default;
const t = req("@babel+types@7.29.18", "@babel/types");
const prettier = req("prettier@3.10.2", "prettier");

const [srcFile, outDir, ...nameFiles] = process.argv.slice(2);
const names = new Map(), moduleOf = new Map();
for (const f of nameFiles) {
  let section = null;
  for (const line of fs.readFileSync(f, "utf8").split("\n")) {
    const m = line.match(/^# (.+)$/);
    if (m) { section = m[1].trim(); continue; }
    const [a, b] = line.trim().split(/\s+/);
    if (a && b) {
      if (names.has(a)) throw new Error(`named twice: ${a}`);
      if ([...names.values()].includes(b)) throw new Error(`name used twice: ${b}`);
      names.set(a, b); moduleOf.set(b, section);
    }
  }
}
const src = fs.readFileSync(srcFile, "utf8");
const ast = parse(src, { sourceType: "module" });
traverse(ast, { Program(p) { for (const [a, b] of names) if (p.scope.hasOwnBinding(a)) p.scope.rename(a, b); } });
// three.js and its addons under their own names again (`Vector3`, not the bundle's `U`).
traverse(ast, {
  Program(p) {
    for (const d of p.node.body) if (d.type === "ImportDeclaration") for (const s of d.specifiers) {
      const real = s.type === "ImportNamespaceSpecifier" ? "THREE" : s.imported.name;
      if (s.local.name !== real) p.scope.rename(s.local.name, real);
    }
  },
});
// Readability: !0/!1 → booleans, statement-level comma chains → statements.
traverse(ast, {
  UnaryExpression(p) {
    if (p.node.operator === "!" && p.node.argument.type === "NumericLiteral" && [0, 1].includes(p.node.argument.value))
      p.replaceWith(t.booleanLiteral(p.node.argument.value === 0));
  },
  ExpressionStatement(p) {
    const e = p.node.expression;
    if (e.type === "SequenceExpression" && (p.parentPath.isBlockStatement() || p.parentPath.isProgram()))
      p.replaceWithMultiple(e.expressions.map((x) => t.expressionStatement(x)));
  },
});
const imports = ast.program.body.filter((s) => s.type === "ImportDeclaration");
const importedFrom = new Map(); // local -> import declaration source + imported name
for (const d of imports) for (const s of d.specifiers)
  importedFrom.set(s.local.name, { source: d.source.value, kind: s.type, imported: s.imported?.name });
const constant = new Set();
traverse(ast, { Program(p) { for (const [n, b] of Object.entries(p.scope.bindings)) if (b.constantViolations.length === 0) constant.add(n); } });

const chunks = new Map(), definedIn = new Map();
const add = (mod, node) => (chunks.get(mod) ?? chunks.set(mod, []).get(mod)).push(node);
let current = null;
for (const s of ast.program.body) {
  if (s.type === "ImportDeclaration") continue;
  if (current === "main") { add("main", s); continue; }
  const decls = s.type === "VariableDeclaration" ? s.declarations : s.type === "FunctionDeclaration" ? [s] : null;
  if (!decls) { add(current, s); continue; }
  for (const d of decls) {
    const n = d.id.name;
    const mod = n === "ASSET" ? current ?? "assets" : moduleOf.get(n);
    if (!mod) throw new Error("no module for " + n);
    current = mod;
    if (mod === "main") { add("main", s.type === "FunctionDeclaration" ? s : t.variableDeclaration(s.kind, [d])); continue; }
    definedIn.set(n, mod);
    add(mod, s.type === "FunctionDeclaration" ? s : t.variableDeclaration(constant.has(n) ? "const" : "let", [d]));
  }
}
const used = new Map();
const outputs = {};
for (const [mod, body] of chunks) {
  const file = t.file(t.program(body, [], "module"));
  const free = new Set();
  traverse(file, {
    ReferencedIdentifier(p) { if (!p.scope.hasBinding(p.node.name)) free.add(p.node.name); },
    AssignmentExpression(p) { if (p.node.left.type === "Identifier" && !p.scope.hasBinding(p.node.left.name)) free.add(p.node.left.name); },
  });
  const local = new Map(), external = new Map();
  for (const n of free) {
    if (definedIn.has(n) && definedIn.get(n) !== mod) {
      const from = definedIn.get(n);
      (local.get(from) ?? local.set(from, []).get(from)).push(n);
      (used.get(from) ?? used.set(from, new Set()).get(from)).add(n);
    } else if (importedFrom.has(n)) {
      const i = importedFrom.get(n);
      (external.get(i.source) ?? external.set(i.source, []).get(i.source)).push(i.kind === "ImportNamespaceSpecifier" ? `* as ${n}` : i.imported === n ? n : `${i.imported} as ${n}`);
    }
  }
  outputs[mod] = { file, local, external };
}
const reassigned = [];
for (const [mod, o] of Object.entries(outputs)) {
  const exp = used.get(mod) ?? new Set();
  o.file.program.body = o.file.program.body.map((node) => {
    const n = node.type === "FunctionDeclaration" || node.type === "ClassDeclaration" ? node.id?.name : node.type === "VariableDeclaration" ? node.declarations[0].id.name : null;
    return n && exp.has(n) ? t.exportNamedDeclaration(node, []) : node;
  });
  const code = generate(o.file, { comments: true }).code;
  const ext = [...o.external].sort(([a], [b]) => (a === "three" ? -1 : b === "three" ? 1 : a.localeCompare(b))).map(([from, ns]) => {
    const star = ns.find((x) => x.startsWith("* as"));
    const named = ns.filter((x) => !x.startsWith("* as")).sort();
    return [star && `import ${star} from "${from}";`, named.length && `import { ${named.join(", ")} } from "${from}";`].filter(Boolean).join("\n");
  });
  const head = [...ext, ...[...o.local].sort().map(([from, ns]) => `import { ${ns.sort().join(", ")} } from "./${from}.js";`)].join("\n");
  for (const n of [...o.local.values()].flat())
    if (new RegExp(`(^|[^.\\w$])${n.replace(/\$/g, "\\$")}\\s*(=[^=>]|\\+=|-=|\\+\\+|--|\\|\\|=|\\?\\?=)`, "m").test(code)) reassigned.push(`${mod}: ${n}`);
  const pretty = await prettier.format(`${head}\n\n${code}\n`, { parser: "babel", printWidth: 110 });
  fs.writeFileSync(path.join(outDir, `${mod}.js`), pretty);
  console.log(mod.padEnd(18), String(pretty.split("\n").length).padStart(5), "lines; imports", [...o.local.keys()].join(","));
}
console.log("reassigned imports:", reassigned.join("; ") || "none");
