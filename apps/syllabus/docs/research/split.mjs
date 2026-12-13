// Rename the app code's top-level names and split it into ES modules by the sections of names.txt.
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

const [srcFile, namesFile, outDir] = process.argv.slice(2);
const names = new Map(), moduleOf = new Map();
let section = null;
for (const line of fs.readFileSync(namesFile, "utf8").split("\n")) {
  const m = line.match(/^# (.+)$/);
  if (m) { section = m[1].trim().replace(/ /g, "-"); continue; }
  const [a, b] = line.trim().split(/\s+/);
  if (a && b) { names.set(a, b); moduleOf.set(b, section); }
}
const LIBS = {
  gsap: `import { gsap } from "gsap";`,
  ScrollTrigger: `import { ScrollTrigger } from "gsap/ScrollTrigger";`,
  Lenis: `import Lenis from "lenis";`,
};
const OGL = ["Renderer", "Camera", "Transform", "Texture", "Program", "Mesh", "Plane"];

const src = fs.readFileSync(srcFile, "utf8");
const ast = parse(src, { sourceType: "module" });
traverse(ast, {
  Program(p) {
    for (const [a, b] of names) if (p.scope.hasOwnBinding(a)) p.scope.rename(a, b);
  },
});
// Free library identifiers.
traverse(ast, {
  ReferencedIdentifier(p) {
    const n = p.node.name;
    if (names.has(n) && !p.scope.hasBinding(n)) p.node.name = names.get(n);
  },
});
// Readability: !0/!1, statement-level comma chains, template literals without expressions.
traverse(ast, {
  UnaryExpression(p) {
    if (p.node.operator === "!" && p.node.argument.type === "NumericLiteral" && [0, 1].includes(p.node.argument.value))
      p.replaceWith(t.booleanLiteral(p.node.argument.value === 0));
  },
  ExpressionStatement(p) {
    let e = p.node.expression;
    if (e.type === "SequenceExpression" && (p.parentPath.isBlockStatement() || p.parentPath.isProgram()))
      p.replaceWithMultiple(e.expressions.map((x) => t.expressionStatement(x)));
  },
  TemplateLiteral(p) {
    if (p.node.expressions.length === 0 && !p.parentPath.isTaggedTemplateExpression() && !p.node.quasis[0].value.cooked.includes("\n"))
      p.replaceWith(t.stringLiteral(p.node.quasis[0].value.cooked));
  },
});
// Split top-level statements by module.
const chunks = new Map();
const constant = new Set();
traverse(ast, { Program(p) { for (const [n, b] of Object.entries(p.scope.bindings)) if (b.constantViolations.length === 0) constant.add(n); } });
const add = (mod, node) => (chunks.get(mod) ?? chunks.set(mod, []).get(mod)).push(node);
const definedIn = new Map();
for (const s of ast.program.body) {
  if (s.type === "VariableDeclaration") {
    for (const d of s.declarations) {
      const mod = moduleOf.get(d.id.name);
      if (!mod) throw new Error("no module for " + d.id.name);
      definedIn.set(d.id.name, mod);
      const binding = ast.program && null;
      add(mod, t.variableDeclaration(constant.has(d.id.name) ? "const" : "let", [d]));
    }
  } else if (s.type === "FunctionDeclaration") {
    const mod = moduleOf.get(s.id.name);
    if (!mod) throw new Error("no module for " + s.id.name);
    definedIn.set(s.id.name, mod);
    add(mod, s);
  } else add("main", s);
}
const used = new Map(); // module -> Set of names imported from others
const outputs = {};
for (const [mod, body] of chunks) {
  const file = t.file(t.program(body, [], "module"));
  const free = new Set();
  traverse(file, {
    ReferencedIdentifier(p) {
      const n = p.node.name;
      if (!p.scope.hasBinding(n)) free.add(n);
    },
    // assignment targets too
    AssignmentExpression(p) {
      if (p.node.left.type === "Identifier" && !p.scope.hasBinding(p.node.left.name)) free.add(p.node.left.name);
    },
  });
  const imports = new Map(); const libs = []; const ogl = [];
  for (const n of free) {
    if (LIBS[n]) libs.push(LIBS[n]);
    else if (OGL.includes(n)) ogl.push(n);
    else if (definedIn.has(n)) {
      const from = definedIn.get(n);
      (imports.get(from) ?? imports.set(from, []).get(from)).push(n);
      (used.get(from) ?? used.set(from, new Set()).get(from)).add(n);
    }
  }
  outputs[mod] = { file, libs, ogl, imports };
}
const reassigned = [];
for (const [mod, o] of Object.entries(outputs)) {
  const exp = used.get(mod) ?? new Set();
  for (const n of [...o.imports.values()].flat()) {
    // detect assignment to imported names
  }
  o.file.program.body = o.file.program.body.map((node) => {
    const n = node.type === "FunctionDeclaration" ? node.id.name : node.type === "VariableDeclaration" ? node.declarations[0].id.name : null;
    return n && exp.has(n) ? t.exportNamedDeclaration(node, []) : node;
  });
  let code = generate(o.file, { concise: true }).code;
  const head = [
    ...o.libs.sort(),
    ...(o.ogl.length ? [`import { ${o.ogl.sort().join(", ")} } from "ogl";`] : []),
    ...[...o.imports].sort().map(([from, ns]) => `import { ${ns.sort().join(", ")} } from "./${from}.js";`),
  ].join("\n");
  for (const n of [...o.imports.values()].flat())
    if (new RegExp(`(^|[^.\\w$])${n.replace(/\$/g, "\\$")}\\s*(=[^=>]|\\+=|-=|\\|\\|=|\\?\\?=)`, "m").test(code)) reassigned.push(`${mod}: ${n}`);
  const pretty = await prettier.format(`${head}\n\n${code}\n`, { parser: "babel", printWidth: 110 });
  fs.writeFileSync(path.join(outDir, `${mod}.js`), pretty);
  console.log(mod.padEnd(12), pretty.split("\n").length, "lines; imports", [...o.imports.keys()].join(","));
}
console.log("reassigned imports:", reassigned.join("; ") || "none");
