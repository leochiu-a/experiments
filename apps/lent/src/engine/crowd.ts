import { clamp, dice, ease, lerp } from "@/lib/math";
import { shareOf, STRIDE, type Sprites } from "./sprites";

// Where every picture is. The same pictures make the ribbon of the opening, drift past the story, stand in rings
// round the people who borrowed them and end as a disc: one layout per arrangement, and a value that says how far
// the crowd has come from one to the next. Nothing is remembered between frames, so any scroll position can be drawn.

/** One picture for every four loans in the register. */
export const CROWD = 1053;
const NEAR = 22; // pictures in colour that drift past
const FIELD = 92; // those and the blank sheets behind them
const RIBBON = 64;
const FRAMES = 90; // empty outlines behind the disc
export const MOST = CROWD + FRAMES;

export type Box = { left: number; right: number; top: number; bottom: number; seen: number };
export type Frame = {
  width: number;
  height: number;
  /** Windows scrolled, for the drift. */
  far: number;
  /** 0..1, how much of the drifting field is there. */
  field: number;
  /** Seconds into the opening; from 3 on it is over. */
  opening: number;
  /** Windows into the scene of the crowd, or null outside it. */
  crowd: number | null;
  pointer: [number, number];
  /** Text that has to stay readable. */
  clear: Box[];
  hover: number;
  lift: number;
  /** Per group round the ring, how far it is dimmed. */
  dim: number[];
};

const layerOf = (i: number) => (i < 64 ? i : Math.floor(dice(i, 9) * 64));
const mod = (a: number, n: number) => ((a % n) + n) % n;
const back = (t: number) => 1 - (1 - t) ** 3;

/** Half the width of the ribbon; two words have to fit beside it (engine/story.ts). */
export const ribbonHalf = (width: number) =>
  width < 1000 ? Math.min(width * 0.23, 230) : Math.min(width * 0.23, 336);

export function ringPlace(k: number, of: number, width: number, height: number) {
  const { x, y, r } = heart(width, height);
  const a = (k / of) * Math.PI * 2 - Math.PI / 2;
  return { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, a };
}
/** The middle and radius of the ring. */
export const heart = (width: number, height: number) =>
  width < 1000
    ? { x: width / 2, y: height * 0.36, r: Math.min(width * 0.4, height * 0.26) }
    : { x: width * 0.615, y: height * 0.49, r: Math.min(height * 0.385, width * 0.235) };

export function createCrowd(sprites: Sprites) {
  const { data } = sprites;
  /** Boxes of the pictures in colour, for the pointer. */
  const boxes: Box[] = Array.from({ length: NEAR }, () => ({
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    seen: 0,
  }));
  let n = 0;
  const put = (
    x: number,
    y: number,
    high: number,
    layer: number,
    alpha: number,
    pale: number,
    outline = 0,
  ) => {
    const share = shareOf(layer);
    // `high` is the size of a square of the same area, so wide and tall pictures weigh the same.
    const k = high / Math.sqrt(share[0] * share[1]);
    const o = n++ * STRIDE;
    data[o] = x;
    data[o + 1] = y;
    data[o + 2] = share[0] * k;
    data[o + 3] = share[1] * k;
    data[o + 4] = layer;
    data[o + 5] = alpha;
    data[o + 6] = pale;
    data[o + 7] = outline;
    data[o + 8] = share[0];
    data[o + 9] = share[1];
    return o;
  };
  /** 1 far from any text, 0 on it. */
  const free = (x: number, y: number, w: number, h: number, clear: Box[], soft: number) => {
    let out = 1;
    for (const box of clear) {
      const dx = Math.max(box.left - x - w / 2, x - w / 2 - box.right, 0);
      const dy = Math.max(box.top - y - h / 2, y - h / 2 - box.bottom, 0);
      out = Math.min(out, 1 - box.seen * (1 - ease(0, soft, Math.hypot(dx, dy))));
    }
    return out;
  };

  /** Picture i while it drifts: x, y, size, and how blank it is. */
  const drift = (i: number, f: Frame): [number, number, number, number] => {
    const { width: W, height: H, far, pointer } = f;
    const small = W < 1000;
    if (i < NEAR) {
      const left = i % 2 === 0;
      const size = (small ? 0.115 : 0.175) * H * (0.85 + dice(i, 1) * 0.35);
      const x = small
        ? (left ? 0 : W) + (dice(i, 2) - 0.5) * 24
        : W * (left ? 0.075 + dice(i, 2) * 0.115 : 0.81 + dice(i, 2) * 0.115);
      const long = NEAR * 0.38;
      const y = (mod(i * 0.38 + dice(i, 3) * 0.16 + (small ? 0.79 : 0.42) - far * 0.58, long) - 0.45) * H;
      const deep = 14 + dice(i, 4) * 26;
      return [x - pointer[0] * deep, y - pointer[1] * deep, size, 0];
    }
    const size = (0.09 + dice(i, 1) * 0.09) * H * (small ? 0.75 : 1);
    const deep = 3 + dice(i, 4) * 7;
    const y = (mod(dice(i, 3) * 4.4 - far * (0.16 + dice(i, 5) * 0.14), 4.4) - 0.3) * H;
    return [dice(i, 2) * W - pointer[0] * deep, y - pointer[1] * deep, size, 1];
  };

  const ribbon = (i: number, f: Frame) => {
    const { width: W, height: H, opening } = f;
    const grow = back(clamp((opening - 0.1) / 1.25));
    const half = ribbonHalf(W) * grow;
    const q = i / (RIBBON - 1);
    const wave = Math.sin(q * Math.PI * 2 - 0.25 + (1 - grow) * 1.6);
    return [
      W / 2 + (q * 2 - 1) * half,
      H / 2 - wave * H * (W < 1000 ? 0.1 : 0.19) * grow,
      H * (W < 1000 ? 0.05 : 0.075) * (0.35 + 0.65 * grow) * (0.85 + dice(i, 6) * 0.3),
    ];
  };

  function field(f: Frame) {
    const leave = clamp((f.opening - 1.75) / 1.25);
    // Blank sheets first: they lie behind.
    for (let step = 0; step < FIELD; step++) {
      const i = step < FIELD - NEAR ? step + NEAR : step - (FIELD - NEAR);
      let [x, y, size, pale] = drift(i, f);
      let alpha = pale ? 0.62 : 1;
      if (leave < 1) {
        if (i < RIBBON) {
          const t = ease(0, 1, clamp(leave * 1.45 - dice(i, 7) * 0.45));
          const [rx, ry, rs] = ribbon(i, f);
          x = lerp(rx, x, t);
          y = lerp(ry, y, t) + Math.sin(t * Math.PI) * 60;
          size = lerp(rs, size, t);
          pale *= ease(0.55, 1, t);
          alpha = lerp(1, alpha, t) * ease(0, 0.12, f.opening - i * 0.004);
        } else alpha *= ease(0.6, 1, leave);
      }
      const share = shareOf(layerOf(i));
      const k = size / Math.sqrt(share[0] * share[1]);
      const w = share[0] * k;
      const h = share[1] * k;
      alpha *= lerp(1, free(x, y, w, h, f.clear, pale ? 20 : 34), ease(0.15, 0.6, leave)) * f.field;
      const grown = i === f.hover ? 1 + 0.09 * f.lift : 1;
      if (i < NEAR)
        boxes[i] = {
          left: x - w / 2,
          right: x + w / 2,
          top: y - h / 2,
          bottom: y + h / 2,
          seen: leave < 1 ? 0 : alpha,
        };
      if (alpha > 0.004 && y + h > 0 && y - h < f.height) put(x, y, size * grown, layerOf(i), alpha, pale);
    }
  }

  function crowd(f: Frame, u: number) {
    const { width: W, height: H, pointer } = f;
    const small = W < 1000;
    const { x: hx, y: hy, r } = heart(W, H);
    const gather = clamp(u / 1.3);
    const five = clamp((u - 5.5) / 1.2);
    const disc = clamp((u - 8.4) / 1.1);
    const places = ease(9.5, 10, u) * (1 - ease(11.6, 12, u));
    const shrink = ease(12.9, 13.7, u);
    const home = ease(13.7, 14.1, u) * (1 - ease(15.1, 15.5, u));
    const leave = clamp((u - 18.4) / 1.3);
    const cy = lerp(hy, small ? H * 0.38 : H / 2, shrink);
    const one = r * 0.056 * (small ? 1.15 : 1);

    for (let i = 0; i < FRAMES; i++) {
      const size = (0.03 + dice(i, 21) * 0.05) * H;
      const deep = 4 + dice(i, 24) * 10;
      const x = dice(i, 22) * W - pointer[0] * deep;
      const y = (mod(dice(i, 23) * 1.2 - (u - 12) * 0.03 * (1 + dice(i, 25)), 1.2) - 0.1) * H;
      const alpha = shrink * (1 - ease(0, 0.5, leave)) * (0.25 + dice(i, 26) * 0.5);
      if (alpha > 0.01)
        put(x, y - pointer[1] * deep, size, layerOf(i), alpha * free(x, y, size, size, f.clear, 20), 0, 1);
    }

    /** Pictures round `of` people: most stand with their person, the rest are on the way there. */
    const round = (i: number, of: number, many: number): [number, number, number] => {
      if (i >= many) return [(dice(i, 30) - 0.5) * r * 0.2, (dice(i, 31) - 0.5) * r * 0.2, 0];
      const kind = dice(i, 32);
      const wide = (Math.PI * 2) / of;
      const spread = (dice(i, 33) + dice(i, 34) - 1) * wide;
      let a = ((i % of) / of) * Math.PI * 2 - Math.PI / 2;
      let far: number;
      if (kind < 0.66) {
        a += spread * (of === 5 ? 0.42 : 0.36);
        far = 0.8 + dice(i, 35) * 0.2;
      } else if (kind < 0.86) {
        a += spread * 0.16;
        far = 0.3 + dice(i, 35) * 0.48;
      } else {
        a = dice(i, 36) * Math.PI * 2;
        far = Math.sqrt(dice(i, 35)) * (of === 5 ? 0.19 : 0.13);
      }
      return [Math.cos(a) * r * far, Math.sin(a) * r * far, 1];
    };

    for (let i = 0; i < CROWD; i++) {
      const late = dice(i, 40);
      const stagger = (t: number) => ease(0, 1, clamp(t * 1.6 - late * 0.6));
      let [x, y, alpha] = round(i, 10, 526);
      const g = stagger(gather);
      const turn = (1 - g) * 1.4;
      [x, y] = [(x * Math.cos(turn) - y * Math.sin(turn)) * g, (x * Math.sin(turn) + y * Math.cos(turn)) * g];
      alpha *= ease(0, 0.25, g);
      let size = one * (0.75 + dice(i, 41) * 0.5);
      let group = i < 526 ? i % 10 : -1;
      if (five > 0) {
        const t = stagger(five);
        const [bx, by, seen] = round(i, 5, 702);
        x = lerp(x, bx, t);
        y = lerp(y, by, t);
        alpha = lerp(alpha, seen, t);
        if (five > 0.5) group = i < 702 ? i % 5 : -1;
      }
      if (disc > 0) {
        const t = stagger(disc);
        // The first 421, four in ten, lie innermost, so that they can be shown as one part.
        const far = Math.sqrt((i + 0.5) / CROWD) * r * 0.74 * (1 - places * (i < 421 ? 0.22 : 0));
        const a = i * 2.39996;
        x = lerp(x, Math.cos(a) * far + (dice(i, 42) - 0.5) * one, t);
        y = lerp(y, Math.sin(a) * far + (dice(i, 43) - 0.5) * one, t);
        alpha = lerp(alpha, 1, t);
        if (i >= 421) alpha *= 1 - places * 0.86;
        // Eleven of these thousand: one loan in a hundred.
        const back = i % 96 === 40;
        alpha *= 1 - home * (back ? 0 : 0.84);
        size *= back ? 1 + home * 1.5 : 1;
        group = -1;
      }
      const k = lerp(1, small ? 0.95 : 0.84, shrink);
      x *= k;
      y *= k;
      if (group >= 0) alpha *= 1 - 0.88 * f.dim[group];
      const deep = 3 + dice(i, 44) * 9;
      x += hx - pointer[0] * deep;
      y += cy - pointer[1] * deep;
      let pale = 0;
      if (leave > 0) {
        const t = stagger(leave);
        if (i < FIELD) {
          const to = drift(i, f);
          x = lerp(x, to[0], t);
          y = lerp(y, to[1], t);
          size = lerp(size, to[2], t);
          pale = to[3] * t;
          alpha = lerp(alpha, pale ? 0.62 : 1, t);
        } else {
          x += (x - hx) * t * 2.2;
          y += (y - cy) * t * 2.2;
          alpha *= 1 - ease(0, 0.6, t);
        }
      }
      if (alpha < 0.01) continue;
      put(x, y, size, layerOf(i), alpha * lerp(0.1, 1, free(x, y, size, size, f.clear, 60)), pale);
    }
  }

  return {
    boxes,
    draw(f: Frame) {
      n = 0;
      if (f.crowd !== null) crowd(f, f.crowd);
      else if (f.field > 0 || f.opening < 3) field(f);
      sprites.draw(n);
    },
  };
}
