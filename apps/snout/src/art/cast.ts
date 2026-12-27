// The three of them. Each is a function of a few numbers, drawn round its own origin: Dot and Mrs Klopp stand on
// theirs, a head sits on its own middle, and Morris lies along whatever path he is given.
import { arch, blob, box, curve, INK, oval, PAPER, poly, tube, type Pen, type Pt } from "./pen";

export const FUR = "#8f3f63";
const FUR_DARK = "#6b2a4c";
const FUR_LIGHT = "#b9668a";
export const PINK = "#ff8b97";
const PINK_DARK = "#e8606f";
export const YELLOW = "#ffc62e";
const YELLOW_DARK = "#ee9a1b";
const MINT = "#58c7a2";
const MINT_DARK = "#35a180";
export const CORAL = "#ff7f50";
const CORAL_DARK = "#e55e33";
const SHELL = "#177a72";
const SHELL_DARK = "#0e5653";
const SHELL_LIGHT = "#48b0a0";

export type Mouth = "smile" | "grin" | "oh" | "flat" | "grit";
export type Face = {
  look?: Pt;
  mouth?: Mouth;
  /** 0 open, 1 shut. */
  lids?: number;
  /** Brows: positive raises them, negative frowns. */
  brow?: number;
  lamp?: boolean;
};

const TAU = Math.PI * 2;

/** 1 for a moment every few seconds. */
export const blink = (t: number, every = 3.7, shift = 0) => ((t + shift) % every < 0.13 ? 1 : 0);

/** The star: eleven fingers that never quite keep still. */
export function star(p: Pen, x: number, y: number, r: number, spread = 1) {
  p.at(x, y, r / 48, 0, () => {
    const rays = Array.from({ length: 11 }, (_, i) => {
      const a = (i / 11) * TAU - Math.PI / 2;
      const reach = (39 + 5 * Math.sin(p.t * 5 + i * 2.1)) * spread;
      const bend = 0.16 * Math.sin(p.t * 3.1 + i * 1.3);
      return tube(
        curve([
          [Math.cos(a) * 12, Math.sin(a) * 12],
          [Math.cos(a) * reach * 0.6, Math.sin(a) * reach * 0.6],
          [Math.cos(a + bend) * reach, Math.sin(a + bend) * reach],
        ]),
        (k) => 5.5 + 3.4 * k,
      );
    });
    for (const ray of rays) p.shape(ray, PINK, { lw: 4 });
    p.shape(oval(0, 0, 21, 20), PINK, { lw: 0, shade: { color: PINK_DARK, dx: -4, dy: -6 } });
    p.dot(-7.5, 0, 4);
    p.dot(7.5, 0, 4);
  });
}

export function eyes(p: Pen, gap: number, y: number, r: number, skin: string, face: Face) {
  const [lx, ly] = face.look ?? [0, 0];
  const lids = face.lids ?? 0;
  for (const side of [-1, 1]) {
    const x = side * gap;
    p.shape(oval(x, y, r, r * 1.25), PAPER, {
      lw: 4,
      inside: () => {
        p.dot(x + lx * r * 0.45 - side * r * 0.12, y + ly * r * 0.6, r * 0.5);
        p.dot(x + lx * r * 0.45 - side * r * 0.12 + r * 0.17, y + ly * r * 0.6 - r * 0.2, r * 0.15, PAPER);
        if (lids <= 0) return;
        const edge = y - r * 1.3 + r * 2.6 * lids;
        p.shape(box(x - r * 1.6, y - r * 2.4, r * 3.2, edge - y + r * 2.4), skin, { lw: 4 });
      },
    });
  }
}

export function mouth(p: Pen, kind: Mouth, x: number, y: number, w: number) {
  if (kind === "smile") {
    p.line([
      [x - w, y - w * 0.18],
      [x, y + w * 0.32],
      [x + w, y - w * 0.18],
    ]);
  } else if (kind === "flat") {
    p.line([
      [x - w * 0.8, y + 2],
      [x, y - 2],
      [x + w * 0.8, y + 3],
    ]);
  } else if (kind === "grit") {
    p.shape(box(x - w * 0.8, y - w * 0.22, w * 1.6, w * 0.44), PAPER, { lw: 4 });
    for (const k of [-0.4, 0, 0.4])
      p.line(
        [
          [x + w * k, y - w * 0.22],
          [x + w * k, y + w * 0.22],
        ],
        3,
        INK,
        0,
      );
  } else {
    const open: Pt[] =
      kind === "oh"
        ? oval(x, y + w * 0.1, w * 0.42, w * 0.5)
        : blob([
            [x - w, y - w * 0.2],
            [x, y - w * 0.02],
            [x + w, y - w * 0.2],
            [x + w * 0.62, y + w * 0.5],
            [x, y + w * 0.72],
            [x - w * 0.62, y + w * 0.5],
          ]);
    p.shape(open, "#5a1230", {
      lw: 4,
      inside: () => {
        p.shape(oval(x, y + w * 0.78, w * 0.5, w * 0.34), PINK_DARK, { lw: 0 });
        if (kind === "grin") p.shape(box(x - w * 0.2, y - w * 0.2, w * 0.4, w * 0.36), PAPER, { lw: 3 });
      },
    });
  }
}

/** Dot's head, 200 wide, round the point between her eyes and her nose. */
export function dotHead(p: Pen, face: Face = {}) {
  const [lx, ly] = face.look ?? [0, 0];
  p.shape(
    blob([
      [0, -96],
      [64, -84],
      [102, -26],
      [108, 40],
      [78, 100],
      [0, 122],
      [-78, 100],
      [-108, 40],
      [-102, -26],
      [-64, -84],
    ]),
    FUR,
    {
      shade: { color: FUR_DARK, dx: -12, dy: -10 },
      inside: () => p.shape(oval(lx * 7, 72, 70, 52), FUR_LIGHT, { lw: 0 }),
    },
  );
  for (const side of [-1, 1])
    for (const k of [0, 1])
      p.line(
        [
          [side * (92 - k * 4), 52 + k * 20],
          [side * (112 - k * 6), 58 + k * 23],
          [side * (128 - k * 9), 54 + k * 27],
        ],
        4,
      );
  mouth(p, face.mouth ?? "smile", lx * 9, 92, 28);
  eyes(p, 45, -30, 19, FUR, face);
  const brow = (face.brow ?? 0) * 9;
  for (const side of [-1, 1])
    p.line(
      [
        [side * 67 + lx * 4, -56 - brow * 0.3],
        [side * 47 + lx * 4, -64 - brow],
        [side * 26 + lx * 4, -59 - brow * 1.1],
      ],
      7,
    );
  star(p, lx * 13, 32 + ly * 9, 50);
  hat(p, face.lamp ?? true);
}

/** The hard hat, sitting on the head above. */
function hat(p: Pen, lamp: boolean) {
  p.shape(
    blob([
      [-97, -62],
      [-92, -112],
      [-52, -156],
      [0, -168],
      [52, -156],
      [92, -112],
      [97, -62],
      [50, -78],
      [0, -83],
      [-50, -78],
    ]),
    YELLOW,
    {
      shade: { color: YELLOW_DARK, dx: -14, dy: -6 },
      inside: () => {
        p.line(
          [
            [-34, -80],
            [-30, -130],
            [-14, -166],
          ],
          5,
        );
        p.line(
          [
            [34, -80],
            [30, -130],
            [14, -166],
          ],
          5,
        );
      },
    },
  );
  p.shape(
    tube(
      curve([
        [-108, -56],
        [-56, -76],
        [0, -82],
        [56, -76],
        [108, -56],
      ]),
      () => 9,
    ),
    YELLOW,
  );
  if (lamp) p.glow(0, -112, 84 + 4 * Math.sin(p.t * 9), "#fff2a8");
  p.shape(oval(0, -112, 27, 27), "#5b5470");
  p.shape(oval(0, -112, 18, 18), lamp ? "#fffbe2" : "#a99fb8", { lw: 4 });
}

/** A mole's hand: a spade with five claws, the fingers up. */
export function paw(p: Pen, x: number, y: number, turn: number, scale = 1, flip = 1) {
  p.at(x, y, [scale * flip, scale], turn, () => {
    const claws: [number, number, number][] = [
      [-34, -8, -0.75],
      [-20, -27, -0.36],
      [0, -34, 0],
      [20, -27, 0.36],
      [33, -7, 0.8],
    ];
    for (const [cx, cy, a] of claws)
      p.at(cx, cy, 1, a, () =>
        p.shape(
          blob([
            [-7, 2],
            [-6, -16],
            [1, -31],
            [6, -16],
            [7, 2],
          ]),
          PAPER,
          { lw: 4 },
        ),
      );
    p.shape(
      blob([
        [-22, 26],
        [-40, 4],
        [-38, -16],
        [-22, -30],
        [0, -36],
        [22, -30],
        [38, -14],
        [38, 6],
        [22, 26],
        [0, 32],
      ]),
      PINK,
      { shade: { color: PINK_DARK, dx: -6, dy: -5 } },
    );
    for (const k of [-1, 0, 1])
      p.line(
        [
          [k * 13, -28],
          [k * 11, -13],
        ],
        3.5,
      );
  });
}

export type DotPose = Face & {
  /** Where the hands are, from the ground between her feet. */
  left?: Pt;
  right?: Pt;
  lean?: number;
  /** Without legs, for a mole who stands in a hole. */
  sunk?: boolean;
};

/** Dot from top to toe, 430 high. */
export function dot(p: Pen, pose: DotPose = {}) {
  const left = pose.left ?? [-118, -96];
  const right = pose.right ?? [118, -96];
  const breath = Math.sin(p.t * 2.4) * 2.5;
  const lean = pose.lean ?? 0;
  const shoulder = -196 + breath;
  const arm = (hand: Pt, side: number) => {
    const from: Pt = [side * 62 + lean * 30, shoulder];
    const mid: Pt = [(from[0] + hand[0]) / 2 + side * 16, (from[1] + hand[1]) / 2 + 12];
    const path = curve([from, mid, hand]);
    p.shape(
      tube(path, (k) => 25 - 6 * k),
      FUR,
      { shade: { color: FUR_DARK, dx: -5, dy: -6 } },
    );
    paw(p, hand[0], hand[1], Math.atan2(hand[0] - mid[0], mid[1] - hand[1]) * 0.9, 1, side);
  };
  if (!pose.sunk)
    for (const side of [-1, 1])
      p.shape(
        blob([
          [side * 20, -22],
          [side * 48, -30],
          [side * 86, -14],
          [side * 88, 4],
          [side * 50, 6],
          [side * 18, 4],
        ]),
        PINK,
        { shade: { color: PINK_DARK, dx: 0, dy: -6 } },
      );
  const body = blob([
    [lean * 30, -232 + breath],
    [66 + lean * 26, -206 + breath],
    [98 + lean * 8, -120],
    [92, -40],
    [44, -10],
    [0, -6],
    [-44, -10],
    [-92, -40],
    [-98 + lean * 8, -120],
    [-66 + lean * 26, -206 + breath],
  ]);
  p.shape(body, FUR, {
    shade: { color: FUR_DARK, dx: -10, dy: -6 },
    inside: () => {
      p.shape(
        blob([
          [-54, -156],
          [0, -148],
          [54, -156],
          [70, -112],
          [130, -92],
          [130, 30],
          [-130, 30],
          [-130, -92],
          [-70, -112],
        ]),
        MINT,
        { shade: { color: MINT_DARK, dx: -10, dy: -8 } },
      );
      for (const side of [-1, 1])
        p.shape(
          tube(
            curve([
              [side * 44, -148],
              [side * 56, -190],
              [side * 60, -240],
            ]),
            () => 10,
          ),
          MINT,
          { lw: 4 },
        );
      p.shape(
        blob([
          [-30, -108],
          [30, -108],
          [27, -68],
          [0, -58],
          [-27, -68],
        ]),
        MINT,
        { lw: 4 },
      );
      p.dot(-44, -142, 7, YELLOW);
      p.dot(44, -142, 7, YELLOW);
    },
  });
  arm(left, -1);
  arm(right, 1);
  p.at(lean * 44, -296 + breath * 1.6, 0.86, lean * 0.22, () => dotHead(p, pose));
}

export type WormPose = Face & { width?: number; hat?: boolean; headTurn?: number };

/** Morris along a path; the last point is his head. */
export function morris(p: Pen, points: readonly Pt[], pose: WormPose = {}) {
  const w = pose.width ?? 30;
  const path = curve(points, false, 14);
  const half = (k: number) =>
    w * (0.45 + 0.55 * Math.min(1, k * 5)) * (1 + 0.05 * Math.sin(k * 40 - p.t * 3));
  const last = path.length - 1;
  const at = (k: number) => {
    const i = Math.max(1, Math.min(last - 1, Math.round(k * last)));
    const [ax, ay] = path[i - 1];
    const [bx, by] = path[i + 1];
    return { x: path[i][0], y: path[i][1], a: Math.atan2(by - ay, bx - ax), r: half(k) };
  };
  p.shape(tube(path, half), CORAL, {
    shade: { color: CORAL_DARK, dx: -w * 0.3, dy: -w * 0.3 },
    inside: () => {
      const from = Math.round(last * 0.5);
      const band = path.slice(from, Math.round(last * 0.64));
      p.shape(
        tube(band, () => w * 1.2),
        "#ffb48c",
        { lw: 4 },
      );
      const rings = Math.max(6, Math.round(lengthOf(path) / (w * 1.05)));
      for (let i = 1; i < rings; i += 1) {
        const k = i / rings;
        if (k > 0.94) continue;
        const { x, y, a, r } = at(k);
        const [nx, ny] = [-Math.sin(a), Math.cos(a)];
        p.line(
          [
            [x + nx * r, y + ny * r],
            [x + Math.cos(a) * r * 0.35 + nx * r * 0.55, y + Math.sin(a) * r * 0.35 + ny * r * 0.55],
            [x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42],
          ],
          3.5,
        );
      }
    },
  });
  const end = path[last];
  const neck = at(0.93);
  p.at(end[0], end[1], w / 30, pose.headTurn ?? Math.cos(neck.a) * 0.35, () => morrisHead(p, pose));
}

/** Morris's head, 80 wide, on a neck that comes up from below. */
export function morrisHead(p: Pen, pose: WormPose = {}) {
  // The tie goes on first, below the chin.
  p.shape(
    blob([
      [-3, 46],
      [-34, 30],
      [-38, 62],
    ]),
    "#3a55e0",
    { lw: 4 },
  );
  p.shape(
    blob([
      [3, 46],
      [34, 30],
      [38, 62],
    ]),
    "#3a55e0",
    { lw: 4 },
  );
  p.shape(oval(0, 46, 8, 9), "#3a55e0", { lw: 4 });
  p.shape(
    blob([
      [0, -46],
      [32, -34],
      [43, 0],
      [34, 30],
      [0, 40],
      [-34, 30],
      [-43, 0],
      [-32, -34],
    ]),
    CORAL,
    { shade: { color: CORAL_DARK, dx: -7, dy: -6 } },
  );
  eyes(p, 16, -8, 11.5, CORAL, { lids: 0.42, ...pose });
  for (const side of [-1, 1])
    p.shape(
      blob([
        [side * 1, 13],
        [side * 13, 8],
        [side * 30, 16],
        [side * 34, 11],
        [side * 26, 26],
        [side * 9, 23],
      ]),
      INK,
      { lw: 0 },
    );
  if (pose.mouth && pose.mouth !== "smile") mouth(p, pose.mouth, 0, 31, 11);
  if (pose.hat === false) return;
  p.shape(
    blob([
      [-30, -36],
      [-28, -62],
      [0, -74],
      [28, -62],
      [30, -36],
      [0, -42],
    ]),
    "#3a3350",
    { inside: () => p.shape(box(-40, -50, 80, 10), YELLOW, { lw: 3 }) },
  );
  p.shape(
    tube(
      curve([
        [-46, -34],
        [0, -42],
        [46, -34],
      ]),
      () => 5,
    ),
    "#3a3350",
  );
}

const lengthOf = (path: readonly Pt[]) =>
  path.reduce((sum, [x, y], i) => (i ? sum + Math.hypot(x - path[i - 1][0], y - path[i - 1][1]) : 0), 0);

export type KloppPose = Face & {
  /** Her upper hands. */
  left?: Pt;
  right?: Pt;
  /** Holds up a lantern in the right one. */
  lantern?: boolean;
  jaw?: number;
};

/** Mrs Klopp's head with its antlers, 190 wide. */
export function kloppHead(p: Pen, pose: KloppPose = {}) {
  const jaw = pose.jaw ?? 0.06 * Math.sin(p.t * 2.2);
  for (const side of [-1, 1])
    p.at(side * 34, -34, [side, 1], side * jaw, () =>
      p.shape(
        blob([
          [-12, 12],
          [14, -24],
          [40, -62],
          [44, -104],
          [22, -142],
          [34, -152],
          [62, -118],
          [70, -78],
          [92, -84],
          [84, -60],
          [62, -48],
          [40, -4],
          [18, 18],
        ]),
        "#c5402f",
        { shade: { color: "#8f2422", dx: -8, dy: 4 } },
      ),
    );
  p.shape(
    blob([
      [0, -50],
      [56, -42],
      [84, -4],
      [74, 38],
      [34, 58],
      [0, 60],
      [-34, 58],
      [-74, 38],
      [-84, -4],
      [-56, -42],
    ]),
    SHELL,
    { shade: { color: SHELL_DARK, dx: -10, dy: -8 } },
  );
  eyes(p, 42, 0, 23, SHELL_LIGHT, { lids: 0.3, ...pose });
  mouth(p, pose.mouth ?? "flat", 0, 38, 20);
}

/** Mrs Klopp, who collects the toll. 420 high to the tips of her jaws. */
export function klopp(p: Pen, pose: KloppPose = {}) {
  const left = pose.left ?? [-130, -150];
  const right = pose.right ?? [134, -190];
  const limb = (points: Pt[], hand = true) => {
    const path = curve(points);
    p.shape(
      tube(path, (k) => 11 - 3 * k),
      "#2c5f63",
      { lw: 4 },
    );
    if (hand) p.shape(oval(points.at(-1)![0], points.at(-1)![1], 15, 14), PAPER, { lw: 4 });
  };
  for (const side of [-1, 1]) {
    limb(
      [
        [side * 34, -40],
        [side * 46, -18],
        [side * 44, -2],
      ],
      false,
    );
    p.shape(
      blob([
        [side * 30, -14],
        [side * 62, -14],
        [side * 80, 2],
        [side * 30, 4],
      ]),
      "#c5402f",
    );
    limb([
      [side * 74, -118],
      [side * 122, -92],
      [side * 92, -62],
    ]);
  }
  p.shape(
    blob([
      [0, -236],
      [64, -214],
      [98, -140],
      [84, -62],
      [38, -26],
      [0, -20],
      [-38, -26],
      [-84, -62],
      [-98, -140],
      [-64, -214],
    ]),
    SHELL,
    {
      shade: { color: SHELL_DARK, dx: -12, dy: -8 },
      inside: () => {
        p.shape(oval(0, -112, 60, 92), "#f0d8a8", { lw: 4 });
        for (const y of [-160, -126, -92, -58])
          p.line(
            [
              [-62, y - 6],
              [0, y + 6],
              [62, y - 6],
            ],
            4,
          );
      },
    },
  );
  limb([[-70, -190], [(left[0] - 70) / 2 - 22, (left[1] - 190) / 2 + 26], left]);
  const swing = Math.sin(p.t * 1.9) * 0.12;
  if (pose.lantern)
    p.at(right[0], right[1], 1, swing, () => {
      p.glow(0, 62, 130 + 6 * Math.sin(p.t * 11), "#ffe788");
      p.line(arch(0, 18, 20, 22), 5, INK, 0);
      p.shape(
        poly([
          [-20, 26],
          [20, 26],
          [28, 38],
          [-28, 38],
        ]),
        "#c5402f",
      );
      p.shape(box(-23, 38, 46, 52), "#ffe788", {
        inside: () =>
          p.shape(
            blob([
              [0, 50 + 3 * Math.sin(p.t * 13)],
              [9, 70],
              [0, 82],
              [-9, 70],
            ]),
            CORAL,
            { lw: 0 },
          ),
      });
      p.shape(box(-28, 90, 56, 10), "#c5402f");
    });
  limb([[70, -190], [(right[0] + 70) / 2 + 22, (right[1] - 190) / 2 + 30], right]);
  p.at(0, -248 + Math.sin(p.t * 2) * 2, 0.92, 0, () => kloppHead(p, pose));
}
