import { WEATHERS } from "@/lib/copy";
import { clamp, dice, ease, lerp } from "@/lib/math";
import type { createPieces } from "./glass";

// What the glass shows, one function per weather. The canvas is scaled so that the glass has a radius of 1 and the
// free middle about 0.72. `t` is time in seconds, `open` goes 0 → 1 → 0 as its chapter comes and goes.

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const FONT = '"Sometype Mono Variable", monospace';

const dot = (g: G, x: number, y: number, r: number) => {
  if (r <= 0.0005) return;
  g.moveTo(x + r, y);
  g.arc(x, y, r, 0, TAU);
};

function daylight(g: G, t: number, open: number) {
  const a = -Math.PI / 2 + (t * TAU) / 14;
  const sx = Math.cos(a) * 0.5;
  const sy = Math.sin(a) * 0.5;
  // The lines of the hours.
  g.globalAlpha = 0.55 * open;
  g.lineWidth = 0.006;
  g.beginPath();
  for (let i = 0; i < 72; i++) {
    const b = (i / 72) * TAU;
    const near = Math.max(0, Math.cos(b - a)) ** 8;
    const from = lerp(0.7, i % 6 ? 0.655 : 0.61, open) - near * 0.05;
    g.moveTo(Math.cos(b) * 0.7, Math.sin(b) * 0.7);
    g.lineTo(Math.cos(b) * from, Math.sin(b) * from);
  }
  g.stroke();
  // Two small dials: the kettle and the bins.
  for (const [x, y, speed] of [
    [-0.3, 0.02, 5],
    [0.3, 0.02, -1.4],
  ]) {
    g.globalAlpha = 0.5 * open;
    g.setLineDash([0.006, 0.022]);
    g.lineWidth = 0.022;
    g.beginPath();
    g.arc(x, y, 0.15 * open, 0, TAU);
    g.stroke();
    g.setLineDash([]);
    g.globalAlpha = open;
    g.lineWidth = 0.012;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a * speed) * 0.11 * open, y + Math.sin(a * speed) * 0.11 * open);
    dot(g, x, y, 0.014);
    g.stroke();
  }
  // The pin and its shadow, opposite the sun and longer when the sun is low.
  const long = 0.3 + 0.3 * Math.abs(Math.cos(a));
  g.globalAlpha = 0.28 * open;
  g.beginPath();
  g.moveTo(-Math.sin(a) * 0.03, Math.cos(a) * 0.03);
  g.lineTo(-Math.cos(a) * long * open, -Math.sin(a) * long * open);
  g.lineTo(Math.sin(a) * 0.03, -Math.cos(a) * 0.03);
  g.fill();
  g.globalAlpha = open;
  g.beginPath();
  dot(g, 0, 0, 0.035 * open);
  dot(g, sx, sy, 0.075 * open);
  g.fill();
  g.lineWidth = 0.012;
  g.beginPath();
  for (let i = 0; i < 12; i++) {
    const b = (i / 12) * TAU + t * 0.5;
    const far = 0.125 + 0.015 * Math.sin(t * 4 + i * 2);
    g.moveTo(sx + Math.cos(b) * 0.1, sy + Math.sin(b) * 0.1);
    g.lineTo(sx + Math.cos(b) * lerp(0.1, far, open), sy + Math.sin(b) * lerp(0.1, far, open));
  }
  g.stroke();
}

function drizzle(g: G, t: number, open: number) {
  // The last five drops that fell, each a ring that runs out over the grid.
  const beat = 0.62;
  const falls = Array.from({ length: 5 }, (_, k) => {
    const n = Math.floor(t / beat) - k;
    const b = dice(n, 3) * TAU;
    const r = Math.sqrt(dice(n, 7)) * 0.5;
    return { x: Math.cos(b) * r, y: Math.sin(b) * r, age: t - n * beat };
  });
  g.globalAlpha = 1;
  const steps = 21;
  for (const strong of [false, true]) {
    g.globalAlpha = strong ? open : 0.55 * open;
    g.beginPath();
    for (let i = 0; i < steps * steps; i++) {
      const x = ((i % steps) / (steps - 1) - 0.5) * 1.36;
      const y = (Math.floor(i / steps) / (steps - 1) - 0.5) * 1.36;
      const d = Math.hypot(x, y);
      if (d > 0.69) continue;
      let up = 0;
      for (const f of falls) {
        const off = Math.hypot(x - f.x, y - f.y) - f.age * 0.42;
        up += Math.exp(-off * off * 170) * Math.exp(-f.age * 1.1);
      }
      if (up > 0.1 !== strong) continue;
      const come = ease(d * 0.7, d * 0.7 + 0.3, open);
      const lift = 1 - up * 0.05;
      dot(g, x * lift, y * lift, (0.0065 + Math.min(1, up) * 0.017) * come);
    }
    g.fill();
  }
}

function gust(g: G, t: number, open: number) {
  g.lineWidth = 0.0065;
  const turn = t * 0.35;
  for (let i = 0; i < 17; i++) {
    const s = i / 16;
    const tilt = turn + s * Math.PI * 0.92 + Math.sin(t * 0.6 + s * 4) * 0.12;
    const come = ease(s * 0.6, s * 0.6 + 0.4, open);
    g.globalAlpha = 0.85 * open;
    g.beginPath();
    g.ellipse(0, 0, 0.64, 0.64 * Math.abs(Math.cos(tilt)), -0.7 + Math.sin(t * 0.25) * 0.5, 0, TAU * come);
    g.stroke();
  }
  // Somebody's hat.
  const a = t * 1.15;
  const x = Math.cos(a) * 0.52;
  const y = Math.sin(a * 1.31) * 0.36;
  g.save();
  g.translate(x, y);
  g.rotate(Math.sin(a * 2) * 0.7);
  g.scale(open, open);
  g.globalAlpha = 1;
  g.fillStyle = "#141311";
  g.lineWidth = 0.012;
  g.beginPath();
  g.roundRect(-0.075, -0.12, 0.15, 0.13, [0.05, 0.05, 0, 0]);
  g.roundRect(-0.14, 0.005, 0.28, 0.034, 0.017);
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(-0.075, -0.024);
  g.lineTo(0.075, -0.024);
  g.stroke();
  g.restore();
}

function cloud(g: G, t: number, open: number, made: ReturnType<typeof createPieces>) {
  made.line.seek((t % made.seconds) * 1000, true);
  g.globalAlpha = 0.3 * open;
  g.lineWidth = 0.004;
  g.beginPath();
  g.arc(0, 0, 0.68, 0, TAU);
  for (const k of [-0.51, 0.51]) {
    g.moveTo(k, -0.45);
    g.lineTo(k, 0.45);
    g.moveTo(-0.6, k * 0.8);
    g.lineTo(0.6, k * 0.8);
  }
  g.stroke();
  g.globalAlpha = open;
  // From the last piece to the first, so that the first lies in front.
  const back = [...made.pieces].reverse();
  const path = (p: (typeof back)[number]) => {
    g.beginPath();
    g.roundRect(p.x - (p.w / 2) * open, p.y - p.h / 2, p.w * open, p.h, Math.min(p.r, p.h / 2, p.w / 2));
  };
  // Where all are round they are one cloud: every line first, then every filling over the lines inside.
  const heap = clamp((made.pieces[0].r - 0.08) / 0.09);
  g.lineWidth = 0.014;
  g.fillStyle = "#141311";
  for (const p of back) {
    path(p);
    g.fill();
    g.stroke();
  }
  if (heap <= 0) return;
  g.globalAlpha = heap * open;
  for (const p of back) {
    path(p);
    g.fill();
  }
  g.globalAlpha = heap * open;
  g.beginPath();
  for (let i = 0; i < 9; i++) {
    const fall = (t * 1.4 + dice(i, 5)) % 1;
    const x = -0.36 + i * 0.09;
    g.moveTo(x - fall * 0.03, 0.36 + fall * 0.2);
    g.lineTo(x - fall * 0.03 - 0.012, 0.36 + fall * 0.2 + 0.05);
  }
  g.stroke();
}

const SAID = ["LIGHT RAIN LATER", "BRING A JUMPER", "FOG IN THE HALL", "SUN, BRIEFLY", "SNOW ON THE TOAST"];
const LETTERS = "ABCDEFGHIKLMNOPRSTUVWY";
function forecast(g: G, t: number, open: number) {
  const cols = 27;
  const lines = 15;
  g.textAlign = "center";
  g.textBaseline = "middle";
  const pace = 3.2;
  const now = Math.floor(t / pace);
  const since = t - now * pace;
  const said = SAID[now % SAID.length];
  const pad = Math.floor((cols - said.length) / 2);
  for (const main of [false, true]) {
    g.font = main ? `600 0.078px ${FONT}` : `400 0.068px ${FONT}`;
    for (let row = 0; row < lines; row++) {
      if ((row === 7) !== main) continue;
      const y = (row - 7) * 0.092;
      for (let c = 0; c < cols; c++) {
        const x = (c - (cols - 1) / 2) * 0.05;
        const d = Math.hypot(x, y);
        if (d > 0.68) continue;
        const come = ease(d * 0.6, d * 0.6 + 0.4, open);
        if (main) {
          const set = since * 13 - (c - pad);
          const char = said[c - pad] ?? " ";
          const spin = LETTERS[Math.floor(dice(c * 31 + Math.floor(t * 18), 2) * LETTERS.length)];
          g.globalAlpha = come;
          if (char !== " ") g.fillText(set > 3 ? char : set > 0 ? spin : "·", x, y);
          continue;
        }
        // The rest rains: letters let go of their line now and then and fall into the next one.
        const cell = dice(c * 57 + row * 13, 9);
        const blink = Math.floor(t * (0.7 + cell) + cell * 9);
        const phase = (t * (0.7 + cell) + cell * 9) % 1;
        const show = dice(c * 7 + row * 101 + blink * 17, 4);
        if (show < 0.34) continue;
        const char = SAID[(row + now) % SAID.length].replaceAll(" ", "")[(c + blink) % 9];
        const fall = show > 0.86 ? phase ** 3 * 0.092 : 0;
        g.globalAlpha = come * (0.18 + 0.5 * show) * (1 - fall * 6);
        g.fillText(char, x, y + fall);
      }
    }
  }
}

const N = 44;
const field = new Float32Array(N * N);
function pressure(g: G, t: number, open: number) {
  // The room seen from above; two highs and three lows that wander.
  const hills = [
    [Math.sin(t * 0.31) * 0.35, Math.cos(t * 0.27) * 0.3, 1.1, 0.34],
    [Math.cos(t * 0.23) * 0.45, Math.sin(t * 0.37 + 2) * 0.4, -0.9, 0.3],
    [Math.sin(t * 0.19 + 4) * 0.5, Math.cos(t * 0.29 + 1) * 0.45, 0.8, 0.24],
    [Math.cos(t * 0.33 + 3) * 0.3, Math.sin(t * 0.21) * 0.5, -0.8, 0.26],
  ];
  const at = (i: number) => (i / (N - 1) - 0.5) * 1.4;
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      let v = at(i) * 0.4 + at(j) * 0.25;
      for (const [x, y, h, w] of hills)
        v += h * Math.exp(-((at(i) - x) ** 2 + (at(j) - y) ** 2) / (2 * w * w));
      field[j * N + i] = v;
    }
  g.save();
  g.beginPath();
  g.arc(0, 0, 0.69 * Math.sqrt(open), 0, TAU);
  g.clip();
  g.lineWidth = 0.004;
  g.globalAlpha = 0.28 * open;
  g.beginPath();
  for (let k = -3; k <= 3; k++) {
    g.moveTo(k * 0.18, -0.7);
    g.lineTo(k * 0.18, 0.7);
    g.moveTo(-0.7, k * 0.18);
    g.lineTo(0.7, k * 0.18);
  }
  g.stroke();
  g.lineWidth = 0.007;
  g.globalAlpha = 0.85 * open;
  g.beginPath();
  for (let level = -1.1; level <= 1.2; level += 0.19)
    for (let j = 0; j < N - 1; j++)
      for (let i = 0; i < N - 1; i++) {
        // Where the line of this level crosses the four sides of the cell.
        const c = [
          field[j * N + i],
          field[j * N + i + 1],
          field[(j + 1) * N + i + 1],
          field[(j + 1) * N + i],
        ];
        let first = true;
        for (let s = 0; s < 4; s++) {
          const a = c[s];
          const b = c[(s + 1) % 4];
          if (a > level === b > level) continue;
          const f = (level - a) / (b - a);
          const x = i + [f, 1, 1 - f, 0][s];
          const y = j + [0, f, 1, 1 - f][s];
          if (first) g.moveTo(at(x), at(y));
          else g.lineTo(at(x), at(y));
          first = !first;
        }
      }
  g.stroke();
  // A cold front on its way to the hall.
  const go = (t * 0.06) % 1;
  const front = (s: number) => [-0.75 + s * 1.5, lerp(-0.62, 0.62, go) + Math.sin(s * 4 + go * 3) * 0.13];
  g.lineWidth = 0.014;
  g.globalAlpha = open * ease(0, 0.12, go) * (1 - ease(0.88, 1, go));
  g.beginPath();
  for (let i = 0; i <= 40; i++) {
    const [x, y] = front(i / 40);
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  }
  g.stroke();
  g.beginPath();
  for (let i = 1; i < 12; i++) {
    const [x0, y0] = front(i / 12 - 0.018);
    const [x1, y1] = front(i / 12 + 0.018);
    g.moveTo(x0, y0);
    g.lineTo((x0 + x1) / 2 - (y1 - y0), (y0 + y1) / 2 + 0.055);
    g.lineTo(x1, y1);
  }
  g.fill();
  g.restore();
}

const ICE = Array.from({ length: 120 }, (_, i) => {
  const b = dice(i, 1) * TAU;
  const up = dice(i, 2) * 2 - 1;
  const flat = Math.sqrt(1 - up * up);
  return { x: Math.cos(b) * flat, y: up, z: Math.sin(b) * flat, r: 0.25 + 0.75 * Math.cbrt(dice(i, 3)), a: dice(i, 4) * 6, s: 0.6 + dice(i, 5) * 0.7 }; // prettier-ignore
});
const FACES = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]; // prettier-ignore
function hail(g: G, t: number, open: number) {
  // Out of the hopper, a wait, back into it.
  const round = (t % 5) / 5;
  const burst = ease(0.05, 0.3, round) * (1 - ease(0.62, 0.95, round));
  const turn = t * 0.4;
  const cubes = ICE.map((c) => {
    const r = c.r * lerp(0.36, 0.62, burst) * open;
    const x = c.x * Math.cos(turn) + c.z * Math.sin(turn);
    const z = c.z * Math.cos(turn) - c.x * Math.sin(turn);
    return { x: x * r, y: c.y * r, z: z * r, a: c.a + t * c.s * (0.4 + burst), s: 0.036 * c.s * open };
  }).sort((a, b) => a.z - b.z);
  g.lineWidth = 0.0065;
  g.fillStyle = "#141311";
  g.lineJoin = "round";
  for (const c of cubes) {
    const [ca, sa, cb, sb] = [Math.cos(c.a), Math.sin(c.a), Math.cos(c.a * 0.7), Math.sin(c.a * 0.7)];
    const corners = Array.from({ length: 8 }, (_, i) => {
      const [x, y, z] = [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1];
      const x1 = x * ca + z * sa;
      const z1 = z * ca - x * sa;
      return [x1, y * cb - z1 * sb, z1 * cb + y * sb];
    });
    g.globalAlpha = open * lerp(0.5, 1, clamp((c.z + 0.6) / 1.2));
    g.beginPath();
    for (const f of FACES) {
      if (f.reduce((sum, k) => sum + corners[k][2], 0) < 0) continue;
      f.forEach((k, i) =>
        (i ? g.lineTo : g.moveTo).call(g, c.x + corners[k][0] * c.s, c.y + corners[k][1] * c.s),
      );
      g.closePath();
    }
    g.fill();
    g.stroke();
  }
}

function rainbow(g: G, t: number, open: number) {
  // The wall changes from low and wide to tall and thin; the bow fits it every time.
  const phase = (t % 6) / 6;
  const tall = ease(0.1, 0.35, phase) * (1 - ease(0.6, 0.85, phase));
  const w = lerp(0.56, 0.36, tall) * open;
  const h = lerp(0.36, 0.56, tall) * open;
  g.globalAlpha = 0.55 * open;
  g.lineWidth = 0.006;
  g.strokeRect(-w, -h, w * 2, h * 2);
  g.beginPath();
  for (const [x, y] of [[-w, -h], [w, -h], [w, h], [-w, h]]) dot(g, x, y, 0.016); // prettier-ignore
  g.fill();
  for (let band = 0; band < 7; band++) {
    const share = 0.9 - band * 0.1;
    g.globalAlpha = open * (1 - band * 0.11);
    g.beginPath();
    for (let i = 0; i < 25; i++) {
      const late = clamp(open * 2 - (i / 24) * 0.6 - band * 0.06);
      const b = Math.PI * (1 - i / 24);
      const wave = 1 + 0.25 * Math.sin(t * 3 - i * 0.5 - band * 0.7);
      dot(g, Math.cos(b) * w * share, h * 0.82 - Math.sin(b) * h * 1.64 * share, 0.0115 * wave * late);
    }
    g.fill();
  }
}

/** The last picture: an umbrella of beads with the rain on it. */
export function umbrella(g: G, t: number, open: number) {
  const inside = (x: number, y: number) => {
    const top =
      Math.hypot(x, y - 0.08) < 0.52 && y < 0.1 - 0.05 * Math.abs(Math.sin((x / 0.52) * Math.PI * 1.5));
    const stick = Math.abs(x) < 0.03 && y > 0 && y < 0.5;
    const hook = Math.abs(Math.hypot(x - 0.09, y - 0.45) - 0.1) < 0.036 && y > 0.43;
    return top || stick || hook;
  };
  g.fillStyle = g.strokeStyle = "#ff4b4b";
  g.globalAlpha = 0.5 * open;
  g.lineWidth = 0.008;
  g.beginPath();
  for (let i = 0; i < 46; i++) {
    const x = (dice(i, 11) - 0.5) * 1.25;
    const roof = Math.abs(x) < 0.52 ? 0.08 - Math.sqrt(0.2704 - x * x) : Math.sqrt(Math.max(0, 0.46 - x * x));
    const from = -Math.sqrt(Math.max(0, 0.48 - x * x));
    const y = lerp(from, roof - 0.05, (t * (0.9 + dice(i, 12) * 0.5) + dice(i, 13)) % 1);
    if (y < from || roof - from < 0.08) continue;
    g.moveTo(x, y);
    g.lineTo(x, y + 0.045);
  }
  g.stroke();
  g.globalAlpha = 0.92 * open;
  g.beginPath();
  for (let i = 0; i < 26 * 26; i++) {
    const x = ((i % 26) - 12.5) * 0.047;
    const y = (Math.floor(i / 26) - 12.5) * 0.047;
    if (!inside(x, y)) continue;
    const beat = 0.72 + 0.28 * Math.sin(t * 2.4 - Math.hypot(x, y + 0.4) * 7);
    dot(g, x, y, 0.0225 * beat * ease(Math.hypot(x, y) * 0.8, Math.hypot(x, y) * 0.8 + 0.3, open));
  }
  g.fill();
  g.globalAlpha = 1;
}

const DRAW = [daylight, drizzle, gust, cloud, forecast, pressure, hail, rainbow];
export function weather(g: G, i: number, t: number, open: number, made: ReturnType<typeof createPieces>) {
  g.fillStyle = g.strokeStyle = WEATHERS[i].colour;
  g.lineCap = "butt";
  DRAW[i](g, t, open, made);
  g.globalAlpha = 1;
}

/** The ring of eight colours, the scale and the light on the glass. `done` counts chapters; 8 lights everything. */
export function rim(g: G, done: number, wound: number, tint: string) {
  g.lineCap = "butt";
  for (let i = 0; i < 8; i++) {
    const from = -Math.PI / 2 + (i / 8) * TAU + 0.012;
    const wide = TAU / 8 - 0.024;
    const lit = clamp(done - i) * wide;
    const arc = (width: number, alpha: number, to: number) => {
      g.globalAlpha = alpha;
      g.lineWidth = width;
      g.beginPath();
      g.arc(0, 0, 0.978, from, from + to);
      g.stroke();
    };
    g.strokeStyle = WEATHERS[i].colour;
    const here = clamp(wound * 8 - i) * wide;
    arc(0.02, 0.24, here);
    if (lit > 0.002) {
      const now = done - i < 1 ? 1.8 : 1;
      arc(0.1, 0.07 * wound, Math.min(lit, here));
      arc(0.055, 0.14 * wound, Math.min(lit, here));
      arc(0.02 * now, 1, Math.min(lit, here));
    }
  }
  g.strokeStyle = tint;
  g.globalAlpha = 0.42 * wound;
  g.lineWidth = 0.005;
  g.beginPath();
  for (let i = 0; i < 200; i++) {
    const b = (i / 200) * TAU;
    const from = i % 25 ? 0.872 : 0.84;
    g.moveTo(Math.cos(b) * from, Math.sin(b) * from);
    g.lineTo(Math.cos(b) * 0.915, Math.sin(b) * 0.915);
  }
  g.stroke();
  g.strokeStyle = "#060605";
  g.globalAlpha = 0.9;
  g.lineWidth = 0.006;
  for (const r of [0.93, 0.815, 0.775, 0.745]) {
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.stroke();
  }
  // A window in it, up on the left, and the lamp down on the right.
  g.strokeStyle = "#3a3734";
  g.globalAlpha = 0.75 * wound;
  g.lineWidth = 0.075;
  g.beginPath();
  g.arc(0, 0, 0.755, Math.PI * 1.02, Math.PI * 1.36);
  g.stroke();
  g.strokeStyle = "#f9c9a6";
  g.lineWidth = 0.009;
  for (const [r, from, to] of [
    [0.832, 0.02, 0.3],
    [0.8, 0.06, 0.34],
    [0.765, 0.1, 0.36],
    [0.735, 0.13, 0.3],
  ]) {
    g.globalAlpha = 0.8 * wound;
    g.beginPath();
    g.arc(0, 0, r, from * Math.PI, to * Math.PI);
    g.stroke();
  }
  g.globalAlpha = 1;
}
