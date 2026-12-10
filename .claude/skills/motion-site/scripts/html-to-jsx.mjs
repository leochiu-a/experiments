// Convert a captured HTML fragment into a React component file (static JSX), keeping every class,
// data attribute and aria attribute so the original stylesheet applies unchanged.
// Usage (from the project root, with htmlparser2 installed as a dev dependency):
//   node <skill>/scripts/html-to-jsx.mjs <in.html> <out.tsx> <ComponentName>
import fs from "node:fs";
import { load } from "./lib.mjs";

const { parseDocument } = load("htmlparser2");

const [input, output, name] = process.argv.slice(2);
const html = fs.readFileSync(input, "utf8");
const doc = parseDocument(html, {
  lowerCaseTags: false,
  lowerCaseAttributeNames: false,
  recognizeSelfClosing: true,
  decodeEntities: true,
});

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const RENAME = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  readonly: "readOnly",
  maxlength: "maxLength",
  minlength: "minLength",
  colspan: "colSpan",
  rowspan: "rowSpan",
  srcset: "srcSet",
  crossorigin: "crossOrigin",
  autocomplete: "autoComplete",
  autoplay: "autoPlay",
  contenteditable: "contentEditable",
  spellcheck: "spellCheck",
  enterkeyhint: "enterKeyHint",
  inputmode: "inputMode",
  datetime: "dateTime",
  "xlink:href": "xlinkHref",
  "xml:space": "xmlSpace",
  value: "defaultValue",
  checked: "defaultChecked",
  selected: "defaultSelected",
  focusable: "focusable",
};
const BOOLEAN = new Set(["hidden", "inert", "disabled", "open", "defaultChecked", "readOnly", "required", "multiple", "autoPlay", "muted", "loop", "playsInline", "controls", "novalidate"]);

const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const str = (s) => JSON.stringify(s);

function styleObject(css) {
  const entries = css
    .split(";")
    .map((d) => d.trim())
    .filter(Boolean)
    .map((d) => {
      const i = d.indexOf(":");
      const prop = d.slice(0, i).trim();
      const val = d.slice(i + 1).trim();
      const key = prop.startsWith("--") ? str(prop) : /^-ms-/.test(prop) ? camel(prop.slice(1)) : camel(prop);
      return `${key}: ${str(val)}`;
    });
  return `{{ ${entries.join(", ")} }}`;
}

function attrs(el) {
  return Object.entries(el.attribs)
    .map(([k, v]) => {
      if (k.startsWith("data-") || k.startsWith("aria-")) return `${k}=${str(v)}`;
      if (k === "style") return `style=${styleObject(v)}`;
      let key = RENAME[k] ?? (k.includes("-") ? camel(k) : k);
      if (el.name === "select" && k === "value") key = "defaultValue";
      if (el.name === "option" && k === "value") key = "value";
      if (BOOLEAN.has(key) && (v === "" || v === key || v === k)) return key;
      if (["tabIndex", "colSpan", "rowSpan", "maxLength", "minLength"].includes(key) && /^-?\d+$/.test(v)) return `${key}={${v}}`;
      return `${key}=${str(v)}`;
    })
    .join(" ");
}

function text(t) {
  if (!t) return "";
  if (/^[^{}<>&"'`\\]+$/.test(t) && t === t.trim() && !/\s{2,}/.test(t)) return t;
  return `{${str(t)}}`;
}

function render(node, depth) {
  const pad = "  ".repeat(depth);
  if (node.type === "text") {
    const t = text(node.data);
    return t ? pad + t : "";
  }
  if (node.type === "comment") return `${pad}{/* ${node.data.trim().replace(/\*\//g, "* /")} */}`;
  if (node.type === "script" || node.type === "style") {
    const a = attrs(node);
    const body = node.children.map((c) => c.data).join("");
    return `${pad}<${node.name} ${a} dangerouslySetInnerHTML={{ __html: ${str(body)} }} />`;
  }
  if (node.type !== "tag") return "";
  const a = attrs(node);
  const open = `<${node.name}${a ? " " + a : ""}`;
  if (VOID.has(node.name) || node.children.length === 0) return `${pad}${open} />`;
  const kids = node.children.map((c) => render(c, depth + 1)).filter(Boolean);
  return `${pad}${open}>\n${kids.join("\n")}\n${pad}</${node.name}>`;
}

const roots = doc.children.map((c) => render(c, 2)).filter(Boolean);
const body = roots.length === 1 ? roots[0] : `    <>\n${roots.join("\n")}\n    </>`;
fs.writeFileSync(
  output,
  `// Converted from the original page markup by scripts/html-to-jsx.mjs.\nexport function ${name}() {\n  return (\n${body}\n  );\n}\n`,
);
console.log(`${output}: ${roots.length} root(s)`);
