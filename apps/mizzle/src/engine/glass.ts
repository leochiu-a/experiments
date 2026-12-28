import { animate, createTimeline, type FunctionValue, stagger } from "animejs";
import { GLASS } from "@/lib/copy";

// The red picture on the first screen: 48 lines whose two ends make a silhouette, and a row of beads that reads
// the pressure. Both are plain objects; anime.js moves them, the canvas only draws where they are.

const ROWS = 48;
const BEADS = 30;
/** A value of its own for every target. */
const each =
  (value: (i: number) => number): FunctionValue<number> =>
  (_target, i) =>
    value(i ?? 0);
type Span = [number, number] | null;
const disc =
  (x: number, y: number, r: number) =>
  (v: number): Span => {
    const h = r * r - (v - y) ** 2;
    return h > 0 ? [x - Math.sqrt(h), x + Math.sqrt(h)] : null;
  };
const slab =
  (l: number, r: number, top: number, bottom: number) =>
  (v: number): Span =>
    v >= top && v <= bottom ? [l, r] : null;
const join =
  (...all: ((v: number) => Span)[]) =>
  (v: number): Span => {
    const hits = all.map((f) => f(v)).filter((s) => s !== null);
    return hits.length ? [Math.min(...hits.map((s) => s[0])), Math.max(...hits.map((s) => s[1]))] : null;
  };

const SHAPES: Record<(typeof GLASS)[number], (v: number) => Span> = {
  cloud: join(
    disc(-0.34, 0.12, 0.2),
    disc(-0.06, -0.08, 0.31),
    disc(0.28, 0.08, 0.24),
    slab(-0.5, 0.48, 0.12, 0.3),
  ),
  umbrella: join(
    (v) => (v < 0.02 ? disc(0, 0.02, 0.56)(v) : null),
    slab(-0.025, 0.025, 0, 0.5),
    (v) => (v > 0.42 && v < 0.54 ? [-0.025, 0.16] : null),
  ),
  drop: join(disc(0, 0.2, 0.33), (v) => {
    const t = (v + 0.56) / 0.62;
    return t > 0 && t < 1 ? [-0.31 * t ** 1.5, 0.31 * t ** 1.5] : null;
  }),
  sun: disc(0, 0, 0.42),
  kettle: join(
    slab(-0.05, 0.05, -0.42, -0.34),
    slab(-0.2, 0.2, -0.34, -0.26),
    (v) => (v > -0.26 && v < 0.4 ? [-0.24 - 0.16 * (v + 0.26), 0.24 + 0.16 * (v + 0.26)] : null),
    (v) => (v > -0.16 && v < 0.12 ? [0, 0.58 - 0.9 * (v + 0.16)] : null),
  ),
};
const TRACES: ((x: number) => number)[] = [
  (x) => 0.26 - 0.52 * x ** 3,
  (x) => 0.2 - 0.4 * (x < 0.5 ? 4 * x ** 3 : 1 - 4 * (1 - x) ** 3),
  (x) => 0.24 - 0.44 * Math.sqrt(x),
  (x) => 0.2 - 0.4 * x + 0.12 * Math.sin(x * 14),
  (x) => 0.24 - (0.48 * Math.floor(x * 5.99)) / 5,
];

export function createGlass(changed: (name: string) => void) {
  const rows = Array.from({ length: ROWS }, (_, i) => ({ v: -0.6 + (1.2 * i) / (ROWS - 1), l: 0, r: 0 }));
  const beads = Array.from({ length: BEADS }, (_, i) => ({ x: i / (BEADS - 1), y: 0 }));
  let at = -1;
  let since = 0;

  const show = (next: number) => {
    at = (next + GLASS.length) % GLASS.length;
    since = 0;
    const spans = rows.map((row) => SHAPES[GLASS[at]](row.v) ?? [0, 0]);
    const trace = TRACES[at];
    animate(rows, {
      l: each((i) => spans[i][0]),
      r: each((i) => spans[i][1]),
      delay: stagger(11, { from: "center" }),
      duration: 700,
      ease: "inOut(4)",
    });
    animate(beads, { y: each((i) => trace(i / (BEADS - 1))), delay: stagger(14), duration: 650, ease: "outBack(1.6)" }); // prettier-ignore
    changed(GLASS[at]);
  };

  return {
    next: () => show(at + 1),
    /** Goes on to the next picture by itself after a while. */
    tick(dt: number) {
      since += dt;
      if (at < 0 || since > 3.4) show(at + 1);
    },
    draw(g: CanvasRenderingContext2D, alpha: number) {
      g.lineCap = "butt";
      g.lineWidth = 0.013;
      g.strokeStyle = "#ff4b4b";
      g.globalAlpha = 0.5 * alpha;
      g.beginPath();
      for (const row of rows) {
        if (row.r - row.l < 0.004) continue;
        g.moveTo(row.l, row.v);
        g.lineTo(row.r, row.v);
      }
      g.stroke();
      g.globalAlpha = alpha;
      g.fillStyle = "#ff6a5e";
      g.beginPath();
      for (const bead of beads) {
        const x = -0.56 + bead.x * 1.12;
        g.moveTo(x + 0.014, bead.y);
        g.arc(x, bead.y, 0.014, 0, 7);
      }
      g.fill();
      g.globalAlpha = 1;
    },
  };
}

/** Seven pieces of cloud that find their places: an anime.js timeline over plain boxes, read at any time. */
export function createPieces() {
  type Box = { x: number; y: number; w: number; h: number; r: number };
  const flat = (i: number): Box => ({ x: 0, y: 0.3 - i * 0.075, w: 0.78 - i * 0.05, h: 0.2, r: 0.02 });
  const grid = (i: number): Box => ({ x: ((i % 3) - 1) * 0.34, y: (Math.floor(i / 3) - 1) * 0.3 + 0.05, w: i === 6 ? 0.98 : 0.3, h: 0.24, r: 0.03 }); // prettier-ignore
  const list = (i: number): Box => ({ x: (i % 2 ? 0.05 : -0.05), y: (i - 3) * 0.145, w: 0.72, h: 0.1, r: 0.05 }); // prettier-ignore
  const heap = [[-0.36, 0.12, 0.17], [-0.17, -0.06, 0.22], [0.1, -0.14, 0.27], [0.34, 0.02, 0.2], [0.42, 0.15, 0.14], [0.1, 0.12, 0.17], [-0.1, 0.14, 0.15]]; // prettier-ignore
  const cloud = (i: number): Box => {
    const [x, y, r] = heap[i];
    return { x, y, w: r * 2, h: r * 2, r };
  };
  const pieces = Array.from({ length: 7 }, (_, i) => flat(i));
  const line = createTimeline({ autoplay: false, defaults: { duration: 900, ease: "inOut(4)" } });
  [grid, list, cloud, flat].forEach((place, k) => {
    const to = (key: keyof Box) => each((i) => place(i)[key]);
    line.add(
      pieces,
      { x: to("x"), y: to("y"), w: to("w"), h: to("h"), r: to("r"), delay: stagger(60) },
      700 + k * 2000 + (k > 2 ? 900 : 0),
    );
  });
  return { pieces, line, seconds: 9.4 };
}
