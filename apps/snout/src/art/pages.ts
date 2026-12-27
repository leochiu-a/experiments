// The pages of chapter one, 1000 x 1000 each. A panel is drawn from its own top left corner; what leaves its frame
// goes in `over`. Below ground the pages are printed in four inks (`lamplight`); the colour comes with the sky.
import { PAGES } from "@/lib/story";
import { dot, dotHead, klopp, kloppHead, morris, morrisHead, paw, blink, FUR } from "./cast";
import { bubble, burst, caption, noise, spark } from "./letters";
import { blob, box, curve, dice, INK, oval, PAPER, poly, tube, type Pen, type Pt } from "./pen";
import {
  button,
  GRASS,
  GRASS_DARK,
  hill,
  lost,
  moon,
  NIGHT,
  NIGHT_LIGHT,
  SOIL,
  SOIL_DARK,
  soil,
  stars,
  stone,
  tree,
  tuft,
  wisp,
} from "./places";

type Rect = [x: number, y: number, w: number, h: number];
type Art = {
  rect: Rect;
  /** Words come from the story, by number. */
  draw: (p: Pen, w: number, h: number, words: string[]) => void;
  over?: (p: Pen, w: number, h: number, words: string[]) => void;
};

const EDGE = 48;
const GAP = 30;
const FULL = 1000 - EDGE * 2;
const HALF = (FULL - GAP) / 2;
const RIGHT = EDGE + HALF + GAP;

const four: Rect[] = [
  [EDGE, EDGE, HALF, HALF],
  [RIGHT, EDGE, HALF, HALF],
  [EDGE, RIGHT, HALF, HALF],
  [RIGHT, RIGHT, HALF, HALF],
];
const wideBelow: Rect[] = [four[0], four[1], [EDGE, RIGHT, FULL, HALF]];
const wideAbove: Rect[] = [[EDGE, EDGE, FULL, HALF], four[2], four[3]];
const whole: Rect[] = [[EDGE, EDGE, FULL, FULL]];

const fill = (p: Pen, w: number, h: number, color: string) => {
  p.ctx.fillStyle = p.wash(color);
  p.ctx.fillRect(-20, -20, w + 40, h + 40);
};

/** Rays from a point to the frame. */
function rays(p: Pen, x: number, y: number, a: string, b: string, count = 13) {
  p.ctx.fillStyle = p.wash(a);
  p.ctx.fillRect(-20, -20, 1100, 1100);
  for (let i = 0; i < count; i += 1) {
    const at = (i / count) * Math.PI * 2 + p.t * 0.06;
    const wide = Math.PI / count / 1.05;
    p.shape(
      [
        [x, y],
        [x + Math.cos(at) * 1500, y + Math.sin(at) * 1500],
        [x + Math.cos(at + wide) * 1500, y + Math.sin(at + wide) * 1500],
      ],
      b,
      { lw: 0 },
    );
  }
}

const PLUM = "#5a3a78";
const AMBER = "#ffb938";

/** Any colour in one of four inks, by how light it is. */
function lamplight(color: string) {
  if (color.length > 7) return color;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255);
  const light = 0.3 * r + 0.55 * g + 0.15 * b;
  if (light > 0.74) return PAPER;
  if (light > 0.5) return AMBER;
  if (light > 0.17) return PLUM;
  return INK;
}

const talk = (p: Pen) => (Math.sin(p.t * 9) > 0 ? "smile" : "grin");

const ART: Art[][] = [
  [
    {
      rect: wideBelow[0],
      draw(p, w, h, [line]) {
        rays(p, w / 2, h * 0.72, PLUM, INK);
        p.at(w / 2, h * 0.7, 1.28, Math.sin(p.t * 1.3) * 0.03, () =>
          dotHead(p, { mouth: talk(p), lids: blink(p.t), brow: 0.6 }),
        );
        bubble(p, line, w * 0.5, 62, [w * 0.5, 128], 400, 38);
      },
    },
    {
      rect: wideBelow[1],
      draw(p, w, h, [line]) {
        fill(p, w, h, AMBER);
        morris(
          p,
          [
            [w * 0.2, h + 60],
            [w * 0.36, h * 0.9],
            [w * 0.52, h * 0.72],
            [w * 0.5, h * 0.56],
          ],
          {
            width: 88,
            look: [-0.9, 0.1],
            lids: 0.5 + 0.5 * blink(p.t, 5),
            headTurn: 0,
          },
        );
        bubble(p, line, w * 0.66, 64, [w * 0.62, 150], 300, 38);
      },
    },
    {
      rect: wideBelow[2],
      draw(p, w, h, [line]) {
        soil(p, w, h, 4, SOIL_DARK);
        p.shape(
          blob([
            [80, 260],
            [130, 110],
            [330, 60],
            [620, 70],
            [800, 150],
            [840, 290],
            [760, 385],
            [450, 400],
            [160, 385],
          ]),
          AMBER,
          {
            lw: 9,
            inside: () => {
              for (const [x, y, r, turn] of [
                [196, 196, 28, 0.1],
                [288, 160, 22, -0.2],
                [492, 170, 32, 0.2],
                [592, 150, 24, 0],
              ]) {
                p.shape(
                  poly([
                    [x - r * 1.5, y - r * 1.5],
                    [x + r * 1.5, y - r * 1.7],
                    [x + r * 1.6, y + r * 1.5],
                    [x - r * 1.4, y + r * 1.6],
                  ]),
                  PAPER,
                  { lw: 4 },
                );
                p.shape(spark(x, y, r, 5, turn + Math.sin(p.t + x) * 0.1), INK, { lw: 0 });
              }
              p.shape(
                blob([
                  [60, 372],
                  [400, 360],
                  [860, 372],
                  [860, 440],
                  [60, 440],
                ]),
                PLUM,
              );
            },
          },
        );
        // The bed, and Dot in it.
        p.shape(box(520, 330, 262, 34), "#c97a3e");
        p.shape(box(772, 236, 22, 134), "#c97a3e");
        p.shape(box(508, 296, 20, 74), "#c97a3e");
        p.shape(oval(716, 300, 62, 28), PAPER);
        p.at(690, 252, 0.52, 0.18, () =>
          dotHead(p, { look: [-0.8, -0.4], lids: blink(p.t, 3.1), lamp: true }),
        );
        p.shape(
          blob([
            [522, 336],
            [530, 288],
            [600, 272],
            [676, 292],
            [690, 338],
          ]),
          "#58c7a2",
          {
            inside: () => {
              for (const x of [560, 605, 650]) p.shape(spark(x, 312, 13), PAPER, { lw: 0 });
            },
          },
        );
        paw(p, 610, 278, -0.2, 0.5);
        p.at(196, 330, 0.62, 0, () => lost.teapot(p));
        morris(
          p,
          [
            [378, -40],
            [372, 60],
            [410, 130],
            [386, 205],
            [398, 262],
          ],
          { width: 24, look: [0.9, 0.2], lids: 0.45, headTurn: 0.1 },
        );
        caption(p, line, 24, 20, 36);
      },
    },
  ],
  [
    {
      rect: four[0],
      draw(p, w, h, [line]) {
        fill(p, w, h, PLUM);
        p.at(w / 2, h * 0.52, 1, -0.05, () => {
          p.shape(
            blob([
              [-196, -150],
              [0, -128],
              [196, -150],
              [204, 150],
              [0, 172],
              [-204, 150],
            ]),
            "#c5402f",
          );
          p.shape(
            blob([
              [-180, -152],
              [-90, -166],
              [0, -136],
              [0, 150],
              [-90, 126],
              [-186, 138],
            ]),
            PAPER,
            { lw: 4 },
          );
          p.shape(
            blob([
              [180, -152],
              [90, -166],
              [0, -136],
              [0, 150],
              [90, 126],
              [186, 138],
            ]),
            PAPER,
            { lw: 4 },
          );
          p.shape(spark(-92, -56, 62, 5, Math.sin(p.t * 1.4) * 0.12), AMBER);
          for (const y of [36, 60, 84])
            p.line(
              [
                [-152, y + 6],
                [-90, y - 4],
                [-36, y + 4],
              ],
              5,
            );
          for (const [x, y, r] of [
            [56, -96, 18],
            [128, -84, 24],
            [92, -20, 15],
            [150, 0, 20],
            [48, 26, 22],
          ])
            p.shape(spark(x, y, r), INK, { lw: 0 });
          p.line(
            [
              [56, -96],
              [128, -84],
              [92, -20],
              [150, 0],
            ],
            4,
            INK,
            0,
          );
          for (const y of [74, 98])
            p.line(
              [
                [36, y + 2],
                [90, y - 6],
                [154, y + 4],
              ],
              5,
            );
        });
        paw(p, 40, h - 130, 0.7, 0.95, -1);
        paw(p, w - 40, h - 130, -0.7, 0.95);
        caption(p, line.split(". ")[0], 18, 18, 38);
        caption(p, line.split(". ")[1], 40, h - 74, 28);
      },
    },
    {
      rect: four[1],
      draw(p, w, h, [line]) {
        fill(p, w, h, AMBER);
        const hit = Math.max(0, Math.sin(p.t * 4)) ** 4;
        p.shape(
          curve([
            [-20, 74],
            [90, 96],
            [w / 2, 78 - hit * 6],
            [w - 90, 98],
            [w + 20, 70],
            [w + 20, -30],
            [-20, -30],
          ]),
          SOIL_DARK,
          {
            inside: () => {
              for (const x of [60, 170, 300, 390]) stone(p, x, 34 + (x % 7) * 3, 18, x);
            },
          },
        );
        p.at(w / 2, h * 0.74 - hit * 16, 1.2, 0, () => dotHead(p, { look: [0, -1], mouth: "oh", brow: 1.2 }));
        burst(p, w / 2, 104, 118, 168, 12, INK, 8);
        noise(p, line, w * 0.7, 126, 78, PAPER, 0.12);
        for (const [x, k] of [
          [96, 0],
          [350, 0.4],
          [70, 0.7],
        ])
          stone(p, x, 120 + ((p.t * 0.8 + k) % 1) * 330, 12, x);
      },
    },
    {
      rect: four[2],
      draw(p, w, h, [line]) {
        rays(p, w / 2, h * 0.5, INK, PLUM, 11);
        const up = Math.sin(p.t * 5) * 7;
        p.shape(
          tube(
            curve([
              [w * 0.5, h + 60],
              [w * 0.53, h * 0.9],
              [w * 0.5, h * 0.66 + up],
            ]),
            () => 62,
          ),
          FUR,
        );
        paw(p, w * 0.5, h * 0.56 + up, 0, 2);
        burst(p, w * 0.5, h * 0.5 + up, 168, 208, 9, AMBER, 9);
        bubble(p, line, w * 0.36, 66, [w * 0.12, 160], 270, 38);
      },
    },
    {
      rect: four[3],
      draw(p, w, h, [line]) {
        fill(p, w, h, PLUM);
        soil(p, w, h, 8, PLUM, 0.7);
        p.at(w * 0.5, h * 0.66 + Math.sin(p.t * 2) * 4, 3, 0, () => {
          p.shape(
            tube(
              [
                [0, 70],
                [0, 20],
              ],
              () => 31,
            ),
            "#ff7f50",
          );
          morrisHead(p, { lids: 0.92 + 0.08 * Math.sin(p.t * 2), look: [0, 0.4] });
        });
        bubble(p, line, w * 0.52, 58, [w * 0.5, 130], 380, 38);
      },
    },
  ],
  [
    {
      rect: whole[0],
      draw(p, w, h) {
        soil(p, w, h, 12, SOIL, 0.8);
        p.shape(
          tube(
            curve([
              [w * 0.36, h + 80],
              [w * 0.4, h * 0.72],
              [w * 0.5, h * 0.38],
              [w * 0.56, h * 0.2],
            ]),
            () => 205,
          ),
          AMBER,
          { lw: 12 },
        );
        for (let i = 0; i < 9; i += 1) {
          const x = w * 0.2 + ((i * 97) % 460);
          const y = ((p.t * 1300 + i * 220) % 1300) - 200;
          p.line(
            [
              [x, y],
              [x - 34, y + 130],
            ],
            8,
            INK,
            1,
          );
        }
        const kick = Math.sin(p.t * 9);
        p.at(w * 0.47, h * 0.9, 1.56, 0.2, () =>
          dot(p, {
            mouth: "grit",
            brow: -1,
            look: [0.2, -1],
            left: [-92 - kick * 26, -392 + kick * 34],
            right: [104 - kick * 26, -404 - kick * 34],
            lean: 0.05,
          }),
        );
      },
      over(p, w, h, [line]) {
        const roll = dice(5);
        for (let i = 0; i < 24; i += 1) {
          const [k0, speed, aim, r] = [roll(), 0.5 + roll() * 0.4, roll() * 2 - 1, 11 + roll() * 27];
          const k = (p.t * speed + k0) % 1;
          p.at(
            w * 0.55 + aim * w * 0.78 * k ** 0.8,
            h * 0.14 - 190 * Math.sin(k * 2.2) + 760 * k * k,
            1 - 0.3 * k,
            k * 5 + i,
            () => stone(p, 0, 0, r, i, i % 3 ? SOIL : AMBER),
          );
        }
        noise(p, line, w * 0.24, h * 0.12, 168, PAPER, -0.2);
      },
    },
  ],
  [
    {
      rect: wideAbove[0],
      draw(p, w, h, [line]) {
        soil(p, w, h, 21, SOIL_DARK, 0.7);
        for (const [y, color] of [
          [130, PLUM],
          [292, SOIL_DARK],
        ] as const)
          p.shape(
            [
              ...curve([
                [-20, y],
                [200, y + 22],
                [430, y - 16],
                [700, y + 18],
                [w + 20, y - 8],
              ]),
              [w + 20, y + 100],
              [-20, y + 100],
            ],
            color,
            { lw: 5, ink: INK },
          );
        const shaft = curve([
          [320, h + 40],
          [352, 320],
          [480, 262],
          [520, 120],
          [540, -60],
        ]);
        p.shape(
          tube(shaft, () => 62),
          AMBER,
          { lw: 8 },
        );
        morris(
          p,
          [
            [312, h + 60],
            [330, 400],
            [360, 350],
            [418, 316],
          ],
          { width: 21, look: [0.7, -0.7], headTurn: 0.4 },
        );
        p.at(528, 226, 0.42, 0.1, () =>
          dot(p, { look: [0.3, -1], left: [-70, -420], right: [110, -430], mouth: "grit" }),
        );
        const things: [keyof typeof lost, number, number, number, number][] = [
          ["boot", 136, 236, 0.4, 0.95],
          ["teapot", 690, 130, -0.3, 1],
          ["fish", 730, 330, 0.2, 1.15],
          ["key", 214, 352, -0.7, 0.8],
          ["spoon", 612, 246, 0.6, 0.8],
          ["spoon", 838, 212, -0.9, 0.85],
          ["spoon", 582, 372, -0.2, 0.75],
          ["spoon", 84, 122, 0.2, 0.7],
          ["spoon", 846, 78, 0.5, 0.7],
        ];
        for (const [name, x, y, turn, s] of things)
          p.at(x, y, s, turn + Math.sin(p.t * 1.6 + x) * 0.04, () => lost[name](p));
        caption(p, line, 24, 20, 36);
      },
    },
    {
      rect: wideAbove[1],
      draw(p, w, h, [line]) {
        rays(p, w * 0.7, h * 0.62, INK, PLUM, 10);
        p.at(w * 0.47, h * 1.24, 1.02, 0, () =>
          klopp(p, {
            lantern: true,
            right: [150, -260],
            left: [-136, -190],
            look: [-0.4, 0.3],
            lids: 0.35,
            mouth: "flat",
          }),
        );
        bubble(p, line, w * 0.8, 70, [w * 0.62, 176], 200, 48);
      },
    },
    {
      rect: wideAbove[2],
      draw(p, w, h, [line]) {
        fill(p, w, h, AMBER);
        p.at(w * 0.52, h * 0.66, 1, 0, () => {
          p.shape(
            tube(
              curve([
                [-280, 210],
                [-160, 130],
                [-40, 60],
              ]),
              () => 66,
            ),
            FUR,
          );
          paw(p, 0, 20, 0.5, 2.5);
          button(p, 14 + Math.sin(p.t * 3) * 3, 4, 58);
          burst(p, 14, 4, 78, 100, 10, PAPER, 7);
        });
        bubble(p, line, w * 0.4, 74, [-20, 190], 300, 38);
      },
    },
  ],
  [
    {
      rect: four[0],
      draw(p, w, h, [line]) {
        fill(p, w, h, INK);
        const k = (p.t * 0.7) % 1;
        for (const [x, long, bend] of [
          [90, 190, -24],
          [210, 270, 20],
          [330, 150, 34],
          [400, 210, -10],
        ])
          p.shape(
            tube(
              curve([
                [x, -30],
                [x + bend, long * 0.5],
                [x + bend * 0.3, long],
              ]),
              (t) => 17 - 14 * t,
            ),
            PLUM,
            { lw: 5, ink: PAPER },
          );
        const y = k < 0.45 ? 280 : 280 + (k - 0.45) ** 2 * 1100;
        const s = Math.min(1, k * 3);
        p.at(216, y, s, 0, () =>
          p.shape(
            blob([
              [0, -30],
              [15, 4],
              [0, 18],
              [-15, 4],
            ]),
            "#8fd8ff",
            { ink: PAPER, lw: 3 },
          ),
        );
        p.shape(oval(216, h - 38, 120 + k * 40, 16), PLUM, { ink: PAPER, lw: 4 });
        noise(p, line, w * 0.68, h * 0.66, 84, AMBER, -0.1);
      },
    },
    {
      rect: four[1],
      draw(p, w, h, [line]) {
        soil(p, w, h, 33, SOIL_DARK, 0.7);
        p.shape(
          tube(
            [
              [w * 0.36, -40],
              [w * 0.36, h + 40],
            ],
            () => 92,
          ),
          AMBER,
          { lw: 8 },
        );
        const pull = Math.sin(p.t * 2.2) * 9;
        morris(
          p,
          [
            [w * 0.36, h + 60],
            [w * 0.33, h * 0.8],
            [w * 0.4, h * 0.58],
            [w * 0.34, h * 0.42],
            [w * 0.37, h * 0.26 + pull],
          ],
          {
            width: 34,
            lids: 0.1,
            look: [0.2, -1],
            mouth: "grit",
            headTurn: 0,
          },
        );
        bubble(p, line, w * 0.73, h * 0.6, [w * 0.47, h * 0.34], 180, 38);
      },
    },
    {
      rect: four[2],
      draw(p, w, h, [line]) {
        fill(p, w, h, PLUM);
        const push = Math.abs(Math.sin(p.t * 7)) * 8;
        p.shape(
          curve([
            [-20, 150],
            [100, 132],
            [w / 2, 112 - push],
            [w - 100, 134],
            [w + 20, 150],
            [w + 20, -30],
            [-20, -30],
          ]),
          SOIL_DARK,
          { lw: 8 },
        );
        for (const side of [-1, 1]) {
          p.line(
            [
              [w / 2, 116 - push],
              [w / 2 + side * 40, 74],
              [w / 2 + side * 34, 40],
              [w / 2 + side * 92, -4],
            ],
            13,
            PAPER,
            1,
          );
          p.line(
            [
              [w / 2 + side * 10, 110 - push],
              [w / 2 + side * 112, 96],
              [w / 2 + side * 168, 62],
            ],
            9,
            PAPER,
            1,
          );
        }
        p.at(w / 2, h * 0.66 - push, 1.02, 0, () =>
          dotHead(p, { look: [0, -1], mouth: "grit", brow: -1.2, lids: 0.12 }),
        );
        for (const side of [-1, 1]) paw(p, w / 2 + side * 168, 178 - push, side * -0.1, 1.3, side);
        noise(p, line, w * 0.5, h - 36, 58, AMBER);
      },
    },
    {
      rect: four[3],
      draw(p, w, h) {
        fill(p, w, h, INK);
        const breathe = 1 + 0.06 * Math.sin(p.t * 3);
        const [x, y] = [w * 0.56, h * 0.42];
        const beam = p.ctx.createLinearGradient(x, y, w * 0.2, h);
        beam.addColorStop(0, "#fff3dccc");
        beam.addColorStop(1, "#ffb93800");
        p.shape(
          [
            [x - 30, y - 10],
            [x + 34, y + 14],
            [w * 0.5, h + 20],
            [-20, h + 20],
            [-20, h * 0.86],
          ],
          beam,
          { lw: 0 },
        );
        p.glow(x, y, 190 * breathe, "#ffb938", 0.7);
        p.shape(spark(x, y, 66 * breathe, 11, 0, 0.6), PAPER, { lw: 0 });
        stars(p, w, h, 9, 3, PLUM);
      },
    },
  ],
  [
    {
      rect: whole[0],
      draw(p, w, h) {
        const sky = p.ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#2a35b0");
        sky.addColorStop(1, "#7f6cf2");
        p.ctx.fillStyle = sky;
        p.ctx.fillRect(-20, -20, w + 40, h + 40);
        stars(p, w, h * 0.7, 60, 9);
        moon(p, w * 0.52, h * 0.36, 296);
        wisp(p, w * 0.2 + Math.sin(p.t * 0.3) * 20, h * 0.2, 420, NIGHT_LIGHT);
        wisp(p, w * 0.86 - Math.sin(p.t * 0.3) * 20, h * 0.53, 460, "#8d9bff");
        hill(
          p,
          [
            [-20, h * 0.72],
            [200, h * 0.64],
            [460, h * 0.7],
            [700, h * 0.63],
            [w + 20, h * 0.7],
          ],
          h + 30,
          GRASS_DARK,
          "#0d4a48",
        );
        for (const [x, s] of [
          [60, 90],
          [150, 62],
          [780, 96],
          [862, 66],
        ])
          tree(p, x, h * 0.71, s);
        hill(
          p,
          [
            [-20, h * 0.86],
            [240, h * 0.8],
            [460, h * 0.77],
            [700, h * 0.81],
            [w + 20, h * 0.88],
          ],
          h + 30,
          GRASS,
          GRASS_DARK,
        );
        for (const x of [70, 170, 720, 820]) tuft(p, x, h * 0.9, 26);
      },
      over(p, w, h, [line]) {
        const hop = Math.sin(p.t * 2.2) * 9;
        const flung = dice(8);
        for (let i = 0; i < 16; i += 1) {
          const [k0, aim, r] = [flung(), flung() * 2 - 1, 10 + flung() * 20];
          const k = (p.t * 0.42 + k0) % 1;
          p.at(w * 0.5 + aim * w * 0.62 * k, h * 0.8 - 900 * k + 1000 * k * k, 1, k * 6, () =>
            stone(p, 0, 0, r, i, "#a8543a"),
          );
        }
        p.at(w * 0.5, h * 0.93 + hop, 1.42, 0, () =>
          dot(p, {
            sunk: true,
            mouth: "oh",
            brow: 1.5,
            look: [0, -0.8],
            left: [-190, -318],
            right: [190, -318],
            lids: blink(p.t, 4),
          }),
        );
        p.shape(
          blob([
            [w * 0.14, h * 0.99],
            [w * 0.2, h * 0.87],
            [w * 0.34, h * 0.83],
            [w * 0.5, h * 0.865],
            [w * 0.66, h * 0.83],
            [w * 0.82, h * 0.88],
            [w * 0.88, h * 0.99],
            [w * 0.5, h * 1.03],
          ]),
          "#a8543a",
          {
            shade: { color: "#7c3528", dx: -14, dy: -18 },
            inside: () => {
              const roll = dice(2);
              for (let i = 0; i < 26; i += 1)
                p.dot(
                  w * (0.16 + roll() * 0.7),
                  h * (0.86 + roll() * 0.14),
                  4 + roll() * 7,
                  i % 2 ? "#7c3528" : "#d67a4f",
                );
            },
          },
        );
        noise(p, line, w * 0.17, h * 0.13, 190, "#ffcf4a", -0.12);
      },
    },
  ],
  [
    {
      rect: wideAbove[0],
      draw(p, w, h, [line]) {
        fill(p, w, h, NIGHT);
        stars(p, w, h * 0.7, 54, 14);
        const figure: Pt[] = [
          [610, 70],
          [700, 128],
          [812, 100],
          [842, 200],
          [724, 236],
        ];
        p.ctx.save();
        p.ctx.globalAlpha = 0.8;
        for (let i = 0; i < figure.length; i += 1)
          p.line([figure[i], figure[(i + 1) % figure.length]], 4, "#a9b4ff", 0);
        p.ctx.restore();
        figure.forEach(([x, y], i) => {
          if (i !== 1) return p.shape(spark(x, y, 24 + 3 * Math.sin(p.t * 3 + i), 5), "#ffe9a8", { lw: 4 });
          p.shape(oval(x, y, 25), NIGHT, { lw: 0 });
          for (let k = 0; k < 11; k += 1) {
            const a = (k / 11) * Math.PI * 2 + p.t * 0.3;
            p.dot(x + Math.cos(a) * 25, y + Math.sin(a) * 25, 3.4, "#ffe9a8");
          }
        });
        hill(
          p,
          [
            [-20, 330],
            [180, 270],
            [400, 300],
            [640, 340],
            [w + 20, 310],
          ],
          h + 30,
          GRASS,
          GRASS_DARK,
        );
        for (const [x, s] of [
          [560, 50],
          [610, 34],
          [860, 56],
        ])
          tree(p, x, 336, s);
        p.at(214, 366, 0.4, 0, () =>
          dot(p, { look: [1, -1], right: [150, -300], left: [-116, -90], mouth: "oh" }),
        );
        morris(
          p,
          [
            [60, 420],
            [110, 372],
            [96, 320],
            [118, 268],
          ],
          { width: 17, look: [0.9, -0.9], lids: 0.2, headTurn: 0 },
        );
        p.at(350, 372, 0.4, 0, () =>
          klopp(p, { look: [1, -1], lids: 0.1, left: [-116, -130], right: [116, -130] }),
        );
        for (const x of [440, 700, 790]) tuft(p, x, 402, 20);
        bubble(p, line, 330, 74, [236, 190], 400, 38);
      },
    },
    {
      rect: wideAbove[1],
      draw(p, w, h, [line]) {
        fill(p, w, h, "#ff8b97");
        p.at(w / 2, h * 0.68, 1.3, Math.sin(p.t * 1.7) * 0.03, () => {
          dotHead(p, { look: [Math.sin(p.t * 1.1) * 0.9, -0.1], mouth: "flat", brow: 1.4 });
          for (const side of [-1, 1]) {
            p.shape(
              tube(
                curve([
                  [side * 150, 170],
                  [side * 110, 120],
                  [side * 52, 62],
                ]),
                () => 24,
              ),
              FUR,
            );
            paw(p, side * 38, 48, side * -0.8, 0.96, side);
          }
        });
        bubble(p, line, w / 2, 58, [w / 2, 128], 400, 37);
      },
    },
    {
      rect: wideAbove[2],
      draw(p, w, h, [line]) {
        fill(p, w, h, "#58c7a2");
        p.at(w * 0.72, h * 0.74, 1.12, -0.04, () => {
          p.shape(
            blob([
              [-80, 40],
              [80, 40],
              [120, 200],
              [-120, 200],
            ]),
            "#177a72",
          );
          kloppHead(p, { look: [-1, 0], lids: 0.32, mouth: "flat" });
        });
        p.at(w * 0.24, h * 0.7, 1.75, 0.03, () => {
          p.shape(
            tube(
              [
                [0, 120],
                [0, 20],
              ],
              () => 31,
            ),
            "#ff7f50",
          );
          morrisHead(p, { look: [1, 0.05], lids: 0.4 + 0.6 * blink(p.t, 2.9) });
        });
        bubble(p, line, w * 0.42, 60, [w * 0.3, 158], 380, 37);
      },
    },
  ],
];

export const rects = ART.map((page) => page.map(({ rect }) => rect));
/** Pages with nothing but lamplight on them. */
const DARK = 5;

/** A page's panel frames are a little out of true, each in its own way. */
function frame([, , w, h]: Rect, seed: number): Pt[] {
  const roll = dice(seed);
  const off = () => (roll() - 0.5) * 16;
  return poly([
    [off(), off()],
    [w + off(), off()],
    [w + off(), h + off()],
    [off(), h + off()],
  ]);
}

export type Zoom = {
  /** The panel that fills the page, and how far it has got, 0 to 1. */
  panel: number;
  amount: number;
};

/** Draws a page's panels in units of 1000 with the origin at its top left corner; the paper is not drawn here. */
export function drawPage(p: Pen, index: number, zoom: Zoom = { panel: 0, amount: 0 }) {
  const { ctx } = p;
  const art = ART[index];
  const [zx, zy, zw, zh] = art[zoom.panel].rect;
  const reach = Math.min(FULL / zw, FULL / zh);
  const k = zoom.amount;
  const s = 1 + (reach - 1) * k;
  const [cx, cy] = [zx + zw / 2, zy + zh / 2];
  p.wash = index < DARK ? lamplight : (color) => color;
  ctx.save();
  ctx.translate(cx + (500 - cx) * k, cy + (500 - cy) * k);
  ctx.scale(s, s);
  ctx.translate(-cx, -cy);
  const order = art.map((_, i) => i).filter((i) => i !== zoom.panel);
  for (const i of [...order, zoom.panel]) {
    if (i !== zoom.panel && k > 0.98) continue;
    const { rect, draw, over } = art[i];
    const words = PAGES[index][i].words ?? [];
    ctx.save();
    if (i !== zoom.panel) ctx.globalAlpha = 1 - k;
    ctx.translate(rect[0], rect[1]);
    p.shape(frame(rect, index * 7 + i), INK, { lw: 9, inside: () => draw(p, rect[2], rect[3], words) });
    over?.(p, rect[2], rect[3], words);
    ctx.restore();
  }
  ctx.restore();
}
