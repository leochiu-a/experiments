// A figure is a function of time that returns shapes. The server draws it at t = 0, which is also its still
// state; the browser calls it again each frame and writes only the attributes that changed (engine/players.ts).
// So a drawing is written once, loops without a seam and never has to be put back.

export type Shape = { tag: string; attrs: Record<string, string | number>; kids?: Shape[] };
export type Drawing = (t: number) => Shape[];
export type V = readonly [number, number];

export const C = {
  ink: "#1e1a2b",
  sun: "#ffb22e",
  dusk: "#e8860c",
  tomato: "#ff5b3a",
  blue: "#2e5bff",
  sky: "#8cc8ff",
  pink: "#ffb0d6",
  mint: "#2bb98a",
  lime: "#cdeb5a",
  lilac: "#b99cff",
  cream: "#fff8ea",
  white: "#ffffff",
  brown: "#8a3f1d",
  sand: "#e9cfa8",
  ground: "#efebfb",
} as const;

const r = (n: number) => Math.round(n * 10) / 10;
/** A swing between -1 and 1 that repeats every `period` seconds. */
export const sway = (t: number, period: number, phase = 0) => Math.sin((t / period + phase) * Math.PI * 2);
/** 0 most of the time and up to 1 for a moment: a blink, a pop, a hop. */
export const pulse = (t: number, period: number, length: number, phase = 0) => {
  const at = (((t / period + phase) % 1) + 1) % 1;
  return at < length ? Math.sin((at / length) * Math.PI) : 0;
};

export const g = (transform: string, ...kids: (Shape | Shape[])[]): Shape => ({
  tag: "g",
  attrs: { transform },
  kids: kids.flat(),
});
export const at = (x: number, y: number, turn: number, scale: number | V, ...kids: (Shape | Shape[])[]) => {
  const [sx, sy] = typeof scale === "number" ? [scale, scale] : scale;
  return g(
    `translate(${r(x)} ${r(y)}) rotate(${r(turn)}) scale(${Math.round(sx * 1000) / 1000} ${Math.round(sy * 1000) / 1000})`,
    ...kids,
  );
};
export const path = (d: string, fill: string): Shape => ({ tag: "path", attrs: { d, fill } });
/** A pen line: folds, whiskers, laces. */
export const pen = (d: string, stroke: string = C.ink, width = 2.6): Shape => ({
  tag: "path",
  attrs: { d, fill: "none", stroke, strokeWidth: width, strokeLinecap: "round", strokeLinejoin: "round" },
});
export const oval = (cx: number, cy: number, rx: number, ry: number, fill: string, turn = 0): Shape => ({
  tag: "ellipse",
  attrs: {
    cx: r(cx),
    cy: r(cy),
    rx: r(rx),
    ry: r(ry),
    fill,
    ...(turn && { transform: `rotate(${r(turn)} ${r(cx)} ${r(cy)})` }),
  },
});
export const box = (x: number, y: number, w: number, h: number, rx: number, fill: string): Shape => ({
  tag: "rect",
  attrs: { x: r(x), y: r(y), width: r(w), height: r(h), rx, fill },
});

const STEPS = 10;
/** A limb: a tube from a to b that passes through `mid`, with its own width at each of the three.
    Bent this way it curves like a hose and has no joint to hide. `hem` cuts the far end off straight. */
export function tube(
  a: V,
  mid: V,
  b: V,
  widths: readonly [number, number, number],
  fill: string,
  hem = false,
): Shape {
  const c: V = [2 * mid[0] - (a[0] + b[0]) / 2, 2 * mid[1] - (a[1] + b[1]) / 2];
  const left: V[] = [];
  const right: V[] = [];
  for (let i = 0; i <= STEPS; i++) {
    const u = i / STEPS;
    const v = 1 - u;
    const x = v * v * a[0] + 2 * v * u * c[0] + u * u * b[0];
    const y = v * v * a[1] + 2 * v * u * c[1] + u * u * b[1];
    const dx = v * (c[0] - a[0]) + u * (b[0] - c[0]);
    const dy = v * (c[1] - a[1]) + u * (b[1] - c[1]);
    const long = Math.hypot(dx, dy) || 1;
    const [w0, w1, w2] = widths;
    const w = (u < 0.5 ? w0 + (w1 - w0) * u * 2 : w1 + (w2 - w1) * (u - 0.5) * 2) / 2;
    left.push([x + (dy / long) * w, y - (dx / long) * w]);
    right.push([x - (dy / long) * w, y + (dx / long) * w]);
  }
  const run = (points: V[]) => {
    let d = "";
    for (let i = 1; i < points.length - 1; i++) {
      const [x, y] = points[i];
      const [nx, ny] = points[i + 1];
      const last = i === points.length - 2;
      d += `Q${r(x)} ${r(y)} ${r(last ? nx : (x + nx) / 2)} ${r(last ? ny : (y + ny) / 2)}`;
    }
    return d;
  };
  const end = r(widths[2] / 2);
  const start = r(widths[0] / 2);
  const back = right.reverse();
  return path(
    `M${r(left[0][0])} ${r(left[0][1])}${run(left)}${hem ? "L" : `A${end} ${end} 0 0 1 `}${r(back[0][0])} ${r(back[0][1])}` +
      `${run(back)}A${start} ${start} 0 0 1 ${r(left[0][0])} ${r(left[0][1])}Z`,
    fill,
  );
}

/** Where a joint goes when a limb of two equal bones reaches from a to b; `side` picks the way it bends. */
export function joint(a: V, b: V, length: number, side: 1 | -1): V {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const far = Math.hypot(dx, dy) || 1;
  const out = Math.sqrt(Math.max(0, (length / 2) ** 2 - (far / 2) ** 2)) * side;
  return [(a[0] + b[0]) / 2 - (dy / far) * out, (a[1] + b[1]) / 2 + (dx / far) * out];
}

/** A shoe from the side, its ankle at the origin, its toe to the right. */
export const shoe = (upper: string, sole: string, sock: string = C.white): Shape[] => [
  box(-15, -26, 30, 34, 6, sock),
  pen("M-13 -14h26M-13 -6h26", C.ink, 2),
  path("M-23 -2C-28 16 -27 28 -25 34L66 34C70 18 54 10 40 6C28 2 22 -6 18 -10C8 -3 -12 -4 -23 -8Z", upper),
  path("M50 34C46 22 52 14 58 14C68 18 70 26 68 34Z", sole),
  path("M-28 30H70C78 30 78 46 68 46H-22C-32 46 -34 30 -28 30Z", sole),
  pen("M24 -2l-9 9M33 3l-9 9M42 8l-8 8", C.ink, 2.4),
];

/** The same shoe stepping over the reader: mostly sole. The heel is at the origin, the toe up. */
export const stomp = (upper: string, sole: string, tread: string): Shape[] => [
  path(
    "M-46 8C-60 -40 -34 -76 -44 -128C-50 -176 -6 -206 38 -186C86 -164 84 -110 66 -66C56 -40 62 -8 42 16C16 44 -34 40 -46 8Z",
    upper,
  ),
  path(
    "M-26 14C-40 -34 -12 -76 -22 -124C-26 -164 8 -186 44 -170C84 -150 80 -106 62 -64C50 -36 58 -6 38 16C16 36 -14 36 -26 14Z",
    sole,
  ),
  pen(
    "M-2 -132q26 -16 58 2M-2 -108q28 -14 56 2M0 -84q24 -12 46 2M-6 -14q22 -10 44 2M-6 8q20 -8 38 2",
    tread,
    5,
  ),
];

export type Hold = "open" | "fist" | "point" | "flat";
/** A paw, its wrist at the origin, reaching to the right. */
export const paw = (fill: string, hold: Hold = "fist", ink: string = C.ink): Shape[] => {
  if (hold === "open")
    return [
      tube([14, 10], [18, 26], [30, 34], [16, 15, 13], fill),
      tube([26, 2], [46, 8], [62, 16], [17, 16, 14], fill),
      tube([26, -4], [50, -6], [70, -6], [17, 16, 14], fill),
      tube([22, -8], [42, -20], [58, -28], [17, 16, 14], fill),
      oval(18, 0, 24, 21, fill),
      pen("M34 5l10 3M35 -6l11 -1", ink),
    ];
  if (hold === "flat")
    return [
      tube([4, 0], [40, -2], [74, 2], [30, 34, 20], fill),
      tube([14, -6], [24, -22], [36, -28], [14, 14, 11], fill),
      pen("M44 -6l28 2M46 4l26 2", ink),
    ];
  return [
    ...(hold === "point" ? [tube([30, -10], [62, -14], [96, -14], [22, 21, 18], fill)] : []),
    path("M-8 -14C6 -30 44 -32 52 -16C60 2 54 26 34 28C14 30 -2 22 -10 12Z", fill),
    pen("M50 -4q-12 -4 -20 1M50 8q-12 -5 -20 0M44 19q-9 -5 -16 -1", ink),
    tube([10, -10], [22, -8], [32, -2], [16, 16, 14], fill),
    pen("M14 -1q10 0 18 5", ink),
  ];
};

/** Eyes shut with pleasure, or open. `shut` runs 0 to 1. */
export const eye = (x: number, y: number, size: number, shut = 0): Shape =>
  oval(x, y, size, Math.max(1.3, size * 1.15 * (1 - shut)), C.ink);
export const smile = (x: number, y: number, w: number): Shape =>
  pen(`M${x - w} ${y}q${w} ${w * 0.9} ${w * 2} 0`);
/** A mouth wide open: `open` runs 0 to 1. */
export const laugh = (x: number, y: number, w: number, open: number): Shape[] => {
  const h = w * (0.35 + 0.9 * open);
  return [
    path(
      `M${r(x - w)} ${r(y)}Q${r(x)} ${r(y + w * 0.22)} ${r(x + w)} ${r(y)}Q${r(x + w * 0.9)} ${r(y + h)} ${r(x)} ${r(y + h)}Q${r(x - w * 0.9)} ${r(y + h)} ${r(x - w)} ${r(y)}Z`,
      C.ink,
    ),
    oval(x, y + h * 0.78, w * 0.5, h * 0.2, C.tomato),
  ];
};
