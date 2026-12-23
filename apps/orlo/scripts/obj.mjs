// The saucer, to take home: its profile turned round its axis, in millimetres.
//
//   node scripts/obj.mjs        → public/models/orlo-1.obj
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { PROFILE } from "../src/engine/profile.ts";

const AROUND = 96;
const MM = 80;
const at = (r, y, a) =>
  `v ${[r * Math.cos(a), y, r * Math.sin(a)].map((n) => (n * MM).toFixed(3)).join(" ")}`;
const inner = PROFILE.slice(1, -1);
const lines = ["# Orlo-1, an open-weight plant saucer. Take it.", "o orlo-1"];
for (const [r, y] of inner) for (let i = 0; i < AROUND; i++) lines.push(at(r, y, (i / AROUND) * Math.PI * 2));
lines.push(at(0, PROFILE[0][1], 0), at(0, PROFILE.at(-1)[1], 0));
const v = (ring, i) => ring * AROUND + (i % AROUND) + 1;
const last = inner.length - 1;
const poles = inner.length * AROUND;
for (let i = 0; i < AROUND; i++) {
  lines.push(`f ${poles + 1} ${v(0, i)} ${v(0, i + 1)}`);
  for (let k = 0; k < last; k++) lines.push(`f ${v(k, i)} ${v(k + 1, i)} ${v(k + 1, i + 1)} ${v(k, i + 1)}`);
  lines.push(`f ${poles + 2} ${v(last, i + 1)} ${v(last, i)}`);
}
await writeFile(join(import.meta.dirname, "../public/models/orlo-1.obj"), `${lines.join("\n")}\n`);
