// Soil, sky and what lies about in them, shared by the pages, the boxes and the first screen.
import { CORAL, YELLOW } from "./cast";
import { spark } from "./letters";
import { blob, box, curve, dice, INK, oval, PAPER, poly, tube, type Pen, type Pt } from "./pen";

export const NIGHT = "#2f3fc4";
export const NIGHT_LIGHT = "#5564ea";
export const SOIL = "#4a2a63";
export const SOIL_DARK = "#33194a";
export const SOIL_LIGHT = "#6a3f85";
export const GRASS = "#1f8f78";
export const GRASS_DARK = "#14695f";

/** Soil over the whole of w x h: stones, worms' lines and specks. */
export function soil(p: Pen, w: number, h: number, seed: number, color = SOIL, specks = 1) {
  const roll = dice(seed);
  p.ctx.fillStyle = p.wash(color);
  p.ctx.fillRect(-20, -20, w + 40, h + 40);
  const count = Math.round(((w * h) / 11000) * specks);
  for (let i = 0; i < count; i += 1) {
    const [x, y, k] = [roll() * w, roll() * h, roll()];
    if (k < 0.5) p.dot(x, y, 2 + roll() * 4, k < 0.25 ? SOIL_DARK : SOIL_LIGHT);
    else if (k < 0.8)
      p.line(
        [
          [x, y],
          [x + 14, y + 5 * roll()],
          [x + 30, y - 4],
        ],
        4,
        k < 0.65 ? SOIL_DARK : SOIL_LIGHT,
      );
    else stone(p, x, y, 9 + roll() * 17, i);
  }
}

export function stone(p: Pen, x: number, y: number, r: number, seed: number, fill = SOIL_LIGHT) {
  const roll = dice(seed + 3);
  const turn = roll() * 6;
  p.shape(
    blob(
      Array.from({ length: 6 }, (_, i): Pt => {
        const a = turn + (i / 6) * Math.PI * 2;
        const reach = r * (0.8 + roll() * 0.4);
        return [x + Math.cos(a) * reach * 1.15, y + Math.sin(a) * reach * 0.85];
      }),
    ),
    fill,
    { lw: 4, shade: { color: SOIL_DARK, dx: -r * 0.25, dy: -r * 0.25 } },
  );
}

/** Stars that take turns to be bright. */
export function stars(p: Pen, w: number, h: number, count: number, seed: number, color = "#ffe9a8") {
  const roll = dice(seed);
  for (let i = 0; i < count; i += 1) {
    const [x, y, r] = [roll() * w, roll() * h, 2 + roll() * 5];
    const bright = 0.75 + 0.25 * Math.sin(p.t * (1 + roll() * 2) + i);
    if (r > 5.2) p.shape(spark(x, y, r * 2.6 * bright, 4, 0, 0.32), color, { lw: 0 });
    else p.dot(x, y, r * 0.6 * bright, color);
  }
}

export function moon(p: Pen, x: number, y: number, r: number) {
  p.glow(x, y, r * 1.7, "#fff0b8", 0.5);
  p.shape(oval(x, y, r, r), "#fff0b8", {
    shade: { color: "#f3cf7e", dx: -r * 0.12, dy: -r * 0.1 },
    inside: () => {
      const craters: [number, number, number][] = [
        [-0.5, -0.35, 0.17],
        [0.42, -0.55, 0.1],
        [0.6, 0.05, 0.2],
        [-0.12, -0.68, 0.08],
        [-0.72, 0.22, 0.12],
        [0.2, 0.5, 0.15],
      ];
      for (const [cx, cy, cr] of craters)
        p.shape(oval(x + cx * r, y + cy * r, cr * r, cr * r * 0.86), "#f3cf7e", {
          lw: 0,
          shade: { color: "#dcae5c", dx: r * 0.03, dy: r * 0.03 },
        });
    },
  });
}

/** Long flat clouds. */
export function wisp(p: Pen, x: number, y: number, w: number, fill: string, lw = 0) {
  const h = w * 0.13;
  p.shape(
    blob([
      [x - w * 0.5, y + h * 0.3],
      [x - w * 0.3, y - h * 0.4],
      [x - w * 0.08, y - h * 0.1],
      [x + w * 0.14, y - h * 0.9],
      [x + w * 0.36, y - h * 0.3],
      [x + w * 0.5, y + h * 0.1],
      [x + w * 0.3, y + h * 0.55],
      [x, y + h * 0.4],
      [x - w * 0.25, y + h * 0.75],
    ]),
    fill,
    { lw },
  );
}

export function tree(p: Pen, x: number, y: number, s: number, fill = GRASS_DARK) {
  p.shape(
    tube(
      [
        [x, y + 6],
        [x + s * 0.05, y - s],
      ],
      () => s * 0.07,
    ),
    SOIL_DARK,
    { lw: 3 },
  );
  const lean = Math.sin(p.t * 0.9 + x) * s * 0.02;
  p.shape(
    blob([
      [x - s * 0.34, y - s * 0.6],
      [x - s * 0.24 + lean, y - s * 1.2],
      [x + lean * 2, y - s * 1.6],
      [x + s * 0.27 + lean, y - s * 1.15],
      [x + s * 0.34, y - s * 0.6],
      [x, y - s * 0.46],
    ]),
    fill,
    { lw: 4, shade: { color: "#0d4a48", dx: -s * 0.1, dy: -s * 0.04 } },
  );
}

/** Rolling ground from x0 to x1, filled down to `floor`. */
export function hill(p: Pen, tops: Pt[], floor: number, fill: string, shade: string) {
  const line = curve(tops);
  p.shape([...line, [tops.at(-1)![0], floor], [tops[0][0], floor]], fill, {
    shade: { color: shade, dx: 0, dy: -18 },
  });
}

export function tuft(p: Pen, x: number, y: number, s: number, color = INK) {
  for (const k of [-1, 0, 1])
    p.line(
      [
        [x + k * s * 0.3, y],
        [x + k * s * 0.7, y - s * (1.2 - Math.abs(k) * 0.4)],
      ],
      s * 0.28,
      color,
    );
}

export function ladder(p: Pen, from: Pt, to: Pt, wide: number, rungs: number, fill = "#d98a4e") {
  const a = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const [nx, ny] = [-Math.sin(a) * wide, Math.cos(a) * wide];
  for (let i = 1; i < rungs; i += 1) {
    const [x, y] = [from[0] + ((to[0] - from[0]) * i) / rungs, from[1] + ((to[1] - from[1]) * i) / rungs];
    p.shape(
      tube(
        [
          [x - nx, y - ny],
          [x + nx, y + ny],
        ],
        () => 5,
      ),
      fill,
      { lw: 3.5 },
    );
  }
  for (const side of [-1, 1])
    p.shape(
      tube(
        [
          [from[0] + nx * side, from[1] + ny * side],
          [to[0] + nx * side, to[1] + ny * side],
        ],
        () => 7,
      ),
      fill,
      { lw: 4 },
    );
}

/** Things people lose, each about 100 across. */
export const lost = {
  teapot(p: Pen) {
    p.shape(
      tube(
        curve([
          [-34, -6],
          [-66, -20],
          [-62, 22],
          [-30, 24],
        ]),
        () => 7,
      ),
      "#8fd8ff",
    );
    p.shape(
      tube(
        curve([
          [34, 14],
          [58, 0],
          [72, -26],
        ]),
        (k) => 12 - 6 * k,
      ),
      "#8fd8ff",
    );
    p.shape(oval(0, 8, 44, 38), "#8fd8ff", { shade: { color: "#5a9fe0", dx: -8, dy: -7 } });
    p.shape(oval(0, -28, 26, 9), "#8fd8ff");
    p.dot(0, -42, 9);
  },
  boot(p: Pen) {
    p.shape(
      blob([
        [-30, -52],
        [16, -54],
        [18, -4],
        [56, 12],
        [60, 38],
        [-30, 40],
      ]),
      CORAL,
      { shade: { color: "#c94f2c", dx: -8, dy: -7 } },
    );
    p.shape(box(-34, 34, 98, 12), INK, { lw: 0 });
    for (const y of [-34, -18, -2])
      p.line(
        [
          [-4, y],
          [18, y + 4],
        ],
        5,
        PAPER,
      );
  },
  fish(p: Pen) {
    p.line(
      [
        [-30, 0],
        [10, -4],
        [56, 0],
      ],
      8,
      PAPER,
      0.3,
    );
    for (const x of [-12, 4, 20, 36])
      p.line(
        [
          [x, -22 + x * 0.2],
          [x + 7, 0],
          [x, 22 - x * 0.2],
        ],
        6,
        PAPER,
      );
    p.shape(
      blob([
        [-28, -20],
        [-62, 0],
        [-28, 20],
        [-20, 0],
      ]),
      PAPER,
      { lw: 4 },
    );
    p.dot(-42, -4, 5);
    p.shape(
      poly([
        [52, 0],
        [76, -20],
        [70, 0],
        [76, 20],
      ]),
      PAPER,
      { lw: 4 },
    );
  },
  spoon(p: Pen) {
    p.shape(
      tube(
        [
          [-46, 0],
          [30, 0],
        ],
        (k) => 7 - 2 * k,
      ),
      "#d5cfe2",
      { lw: 4 },
    );
    p.shape(oval(48, 0, 23, 15), "#d5cfe2", { lw: 4, shade: { color: "#a59cbd", dx: 5, dy: 5 } });
  },
  key(p: Pen) {
    p.shape(
      tube(
        [
          [-14, 0],
          [54, 0],
        ],
        () => 6,
      ),
      YELLOW,
      { lw: 4 },
    );
    p.shape(box(34, 2, 8, 18), YELLOW, { lw: 4 });
    p.shape(box(48, 2, 8, 14), YELLOW, { lw: 4 });
    p.shape(oval(-30, 0, 22, 22), YELLOW, { lw: 4 });
    p.dot(-30, 0, 9);
  },
};

/** A button with four holes. */
export function button(p: Pen, x: number, y: number, r: number) {
  p.shape(oval(x, y, r, r), YELLOW, { shade: { color: "#ee9a1b", dx: -r * 0.15, dy: -r * 0.15 } });
  p.shape(oval(x, y, r * 0.68, r * 0.68), YELLOW, { lw: 3 });
  for (const [ax, ay] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    p.dot(x + ax * r * 0.24, y + ay * r * 0.24, r * 0.12);
}
