import * as THREE from "three";
import { Cloth, profile, type Point } from "./cloth";
import { INK, PAPER, TAN, ink, setScale, shared, type InkOptions } from "./ink";
import { model, type ModelName } from "./models";

// The pilgrim, 1.78 tall, feet at the origin, facing +z. Head, hair, hands and feet are the sculpted
// meshes; everything worn is cloth, moved each frame.

type Look = {
  hair: "calm" | "wind" | "rise" | "hood";
  /** robe: plain floor-length robe. poncho: a short mantle over it. */
  wear?: "robe" | "poncho";
  walk?: number;
  /** A long train dragged behind (0..1 of its length). */
  train?: number;
  cape?: boolean;
  color?: number;
  light?: [number, number, number];
  axis?: [number, number, number];
  turn?: number;
  feather?: number;
  period?: number;
  /** Dyed from the hem up to this height (metres). */
  dye?: { value: number };
  skin?: number;
  shadow?: boolean;
  arms?: "none" | "side" | "drink";
};

const TRIM = /* glsl */ `
float ring(vec2 p, float r, float w) { return smoothstep(w, w * 0.6, abs(length(p) - r)); }
// A row of rings between two rules, along a hem.
float trim(vec2 q) {
  float inBand = step(abs(q.y), 0.5);
  float rules = step(0.38, abs(q.y)) * inBand;
  vec2 c = vec2(fract(q.x) - 0.5, q.y);
  return max(rules, ring(c, 0.24, 0.12) * inBand);
}`;

export function skinMaterial(o: Partial<InkOptions> = {}) {
  return ink({ color: PAPER, axis: [0.15, 1, 0.2], turn: 0.16, feather: 0.34, occlusion: 1.0, pop: 1, ...o });
}
/** The face: the sculpted head says where the light falls; the features are pen strokes on it. */
export function faceMaterial(o: Partial<InkOptions> = {}) {
  return skinMaterial({
    axis: [1, 0.06, 0.45],
    turn: 0.1,
    feather: 0.42,
    occlusion: 0.75,
    paint: `float e = abs(vP.x);
      // Hollow cheeks, and the shadow the brow drops into the sockets.
      shade += 0.75 * smoothstep(0.022, 0.0, abs(e - 0.047 + (vP.y + 0.05) * 0.35)) * smoothstep(-0.095, -0.05, vP.y) * smoothstep(-0.01, -0.035, vP.y) * step(0.0, vP.z);
      shade += 0.5 * smoothstep(0.026, 0.008, length((vec2(e, vP.y) - vec2(0.027, 0.01)) * vec2(0.8, 1.0))) * step(0.03, vP.z);`,
    finish: `if (vP.z > 0.03) {
      float e = abs(vP.x), y = vP.y, px = unit / uLinePeriod * 0.7;
      // Brows, pulled down towards the nose.
      float brow = 0.0205 + (e - 0.012) * 0.24 - 90.0 * pow(max(0.0, e - 0.045), 2.0);
      if (e > 0.009 && e < 0.06 && abs(y - brow) < max(px, 0.0052 * smoothstep(0.062, 0.03, e))) col = INK;
      vec2 q = vec2(e - 0.031, y - 0.0055);
      float span = clamp(1.0 - pow(abs(q.x) / 0.0165, 2.0), 0.0, 1.0);
      float up = 0.0058 * sqrt(span) - q.x * 0.08, low = -0.0048 * span;
      if (abs(q.x) < 0.0165 && q.y < up && q.y > low) {
        col = PAPER;
        float iris = length(vec2(vP.x - sign(vP.x) * 0.031, q.y - 0.0008));
        if (iris < 0.0055) col = iris < 0.0028 ? INK : mix(uDye * 0.4 + vec3(0.25, 0.2, 0.14), INK, step(0.0044, iris));
      }
      if (abs(q.x) < 0.019 && abs(q.y - up) < max(px, 0.0017)) col = INK;
      if (abs(q.x) < 0.015 && abs(q.y - low) < px * 0.7) col = INK;
      if (abs(q.y + 0.0125 - 12.0 * q.x * q.x) < px * 0.7 && abs(q.x) < 0.012) col = INK;
      // Nose: one side of the bridge and the wings.
      if (abs(vP.x - 0.0095 - (0.004 - y) * 0.12) < px && y < 0.004 && y > -0.03) col = INK;
      if (abs(length(vec2(e - 0.0105, y + 0.036) * vec2(1.0, 1.4)) - 0.0065) < px && e > 0.008) col = INK;
      if (length(vec2(e - 0.0062, (y + 0.0405) * 1.8)) < 0.0042) col = INK;
      // Mouth, the shade under the lip, furrows.
      if (abs(y + 0.0585 + e * e * 5.0) < max(px, 0.0016) && e < 0.026) col = INK;
      if (abs(y + 0.0715) < px && e < 0.011) col = INK;
      if (abs(e - 0.0225 + (y + 0.043) * 0.55) < px * 0.7 && y < -0.036 && y > -0.055) col = INK;
      if (e < 0.03 && y > 0.05 && (abs(y - 0.058 - sin(vP.x * 90.0) * 0.0012) < px * 0.6 || abs(y - 0.0685 - sin(vP.x * 70.0 + 1.0) * 0.0015) < px * 0.6)) col = INK;
      if (abs(e - 0.0065) < px * 0.6 && y > 0.018 && y < 0.031) col = INK;
    }`,
    ...o,
  });
}
export function hairMaterial(o: Partial<InkOptions> = {}) {
  return ink({
    color: PAPER,
    axis: [1, 0.1, 0.5],
    turn: 0.93,
    feather: 0.16,
    occlusion: 0.3,
    pop: 1,
    light: [-0.7, 0.6, 0.1],
    ...o,
  });
}

export class Pilgrim extends THREE.Group {
  head = new THREE.Group();
  feet: THREE.Mesh[] = [];
  hand: THREE.Group | null = null;
  glass: THREE.Group | null = null;
  private cloths: Cloth[] = [];
  private look: Look;
  /** Where the raised hand is, 0 at the chest, 1 at the mouth. */
  lift = 0;
  wind = 1;

  constructor(look: Look) {
    super();
    this.look = look;
    const { light = [-0.7, 0.35, 0.6], axis = [0.35, 1, 0.1], color = TAN, period = 1 } = look;
    const cloth = (o: Partial<InkOptions> = {}, bands = "") =>
      ink({
        color,
        axis,
        light,
        turn: look.turn ?? 0.05,
        feather: look.feather ?? 0.4,
        period,
        pop: 1,
        back: INK,
        head: TRIM + "uniform float uDyed;",
        paint: `base = mix(base, back ? INK : uDye, smoothstep(-0.05, 0.05, uDyed - vP.y + (cloud(vP.xz * 0.9 + vP.y * 0.4) - 0.5) * 0.5));`,
        finish: bands,
        uniforms: { uDyed: look.dye ?? { value: -1 } },
        ...o,
      });
    const add = (
      m: THREE.Material,
      at: Point,
      o?: { nu?: number; nv?: number; closed?: boolean; flip?: boolean },
    ) => {
      const c = new Cloth(m, at, o);
      this.cloths.push(c);
      this.add(c);
      return c;
    };
    const stride = (t: number) => Math.sin(t * 2.6) * (look.walk ?? 0);

    // --- the robe
    const rx = profile([
      [1.5, 0.05],
      [1.44, 0.13],
      [1.36, 0.2],
      [1.2, 0.215],
      [1.0, 0.19],
      [0.6, 0.235],
      [0.06, 0.31],
    ]);
    const rz = profile([
      [1.5, 0.05],
      [1.44, 0.085],
      [1.36, 0.12],
      [1.2, 0.15],
      [1.0, 0.145],
      [0.6, 0.2],
      [0.06, 0.27],
    ]);
    add(
      cloth(
        {},
        "if (!back) { if (abs(vUv.y - 0.955) < 0.03) col = mix(col, INK, trim(vec2(vUv.x * 44.0, (vUv.y - 0.955) / 0.05))); }",
      ),
      (u, v, t, out) => {
        const y = 1.5 - v * 1.42;
        const a = u * Math.PI * 2;
        const low = Math.max(0, v - 0.25) / 0.75;
        const fold = 1 + low * (0.06 * Math.sin(a * 7 + 0.6 + v) + 0.045 * Math.sin(a * 12 + 2 + v * 2));
        const step = stride(t) * low * low * 0.2 * Math.cos(a);
        out.set(
          Math.sin(a) * rx(y) * fold + Math.sin(t * 1.7 + v * 3) * 0.012 * low * this.wind,
          y + low * low * 0.03 * Math.cos(a * 2 + stride(t)),
          Math.cos(a) * rz(y) * fold + step + Math.sin(t * 1.3 + v * 2.4) * 0.014 * low * this.wind,
        );
      },
      { nu: 96, nv: 40, closed: true },
    );

    // --- the mantle
    if (look.wear === "poncho") {
      const px = profile([
        [1.52, 0.07],
        [1.46, 0.15],
        [1.4, 0.21],
        [1.24, 0.285],
        [1.0, 0.345],
        [0.78, 0.385],
      ]);
      const pz = profile([
        [1.52, 0.065],
        [1.46, 0.1],
        [1.4, 0.135],
        [1.24, 0.19],
        [1.0, 0.21],
        [0.78, 0.235],
      ]);
      add(
        cloth(
          {},
          "if (!back) { float s = vUv.y; if ((s > 0.8 && s < 0.835) || (s > 0.865 && s < 0.915)) col = INK; }",
        ),
        (u, v, t, out) => {
          const a = u * Math.PI * 2;
          // Longer at the front and back than over the arms.
          const y = 1.52 - v * (0.62 + 0.12 * Math.cos(a * 2));
          const fold = 1 + v * v * (0.05 * Math.sin(a * 5 + 1) + 0.05 * Math.sin(a * 9 + v * 2));
          const gust = Math.sin(t * 1.9 + a * 2 + v * 2) * 0.012 * v * this.wind;
          out.set(Math.sin(a) * px(y) * fold + gust, y, Math.cos(a) * pz(y) * fold + gust);
        },
        { nu: 88, nv: 30, closed: true },
      );
    }

    // --- the train
    if (look.train) {
      add(
        cloth({ axis: [1, 0.2, 0.2], turn: 0.1 }),
        (u, v, t, out) => {
          const side = (u - 0.5) * 2;
          const len = 1.75 * look.train!;
          const drop = Math.exp(-v * 5.5);
          const w = 0.16 + v * 0.2;
          const wave = Math.sin(v * 7 - t * 2.2 + side) * 0.02 * v;
          out.set(
            side * w,
            1.2 * drop + 0.012 + Math.max(0, wave) + 0.045 * Math.sin(side * 5 + v * 4) * drop,
            -0.12 - v * len - (1 - drop) * 0.05,
          );
        },
        { nu: 26, nv: 40, flip: true },
      );
    }

    // --- the cape: caught at the waist and thrown out by the wind, to -x (screen right from behind)
    if (look.cape) {
      add(
        cloth(
          { axis: look.axis ?? [0.9, 0.4, 0.2], turn: (look.turn ?? 0.05) + 0.3, feather: 0.6 },
          "if (!back && (abs(vUv.y - 0.93) < 0.012)) col = INK;",
        ),
        (u, v, t, out) => {
          // u runs down the free edge, v away from the body.
          const g = this.wind;
          const wave =
            Math.sin(v * 5.2 - t * 2.4 + u * 1.7) * 0.11 * v + Math.sin(v * 9 - t * 3.3 + u * 3) * 0.035 * v;
          const crease = (Math.sin(u * 13 + v * 5) + 0.6 * Math.sin(u * 23 - v * 7 + 1)) * 0.022 * (0.3 + v);
          const root = u * 0.88;
          const a = -0.9 + u * 0.5;
          out.set(
            Math.cos(a) * 0.2 - v * (0.82 + 0.28 * u) * (0.8 + 0.2 * g) - 0.1 * Math.sin(u * 3.1) * v,
            1.02 - root - v * (0.13 + 0.12 * (1 - u)) + wave * 0.75 + v * v * 0.12 * (1 - u),
            -0.2 - 0.12 * Math.sin(u * Math.PI) - v * 0.32 * (1 - u * 0.4) + wave + crease,
          );
        },
        { nu: 30, nv: 48, flip: true },
      );
      // The sleeve on the wind's side, lifted with it.
      add(
        cloth(
          { axis: [0.9, 0.5, 0] },
          "if (!back && ((vUv.y > 0.8 && vUv.y < 0.86) || (vUv.y > 0.9 && vUv.y < 0.95))) col = INK;",
        ),
        (u, v, t, out) => {
          const a = u * Math.PI * 2;
          const r = 0.09 + v * 0.1;
          const lift = Math.sin(t * 2.1) * 0.02;
          out.set(
            -0.14 - v * 0.38 + Math.cos(a) * r * 0.55,
            1.33 - v * (0.3 - lift) + Math.sin(a) * r * (0.7 + 0.12 * Math.sin(a * 3 + t * 2)),
            -0.02 + Math.cos(a) * r * 0.6,
          );
        },
        { nu: 30, nv: 14, closed: true },
      );
    }

    // --- sleeves
    if (look.arms === "side" || look.arms === "drink") {
      for (const s of look.arms === "drink" ? [1] : [1, -1]) {
        add(
          cloth({}, "if (!back && vUv.y > 0.84 && vUv.y < 0.92) col = INK;"),
          (u, v, _t, out) => {
            const a = u * Math.PI * 2;
            const r = 0.05 + v * 0.075;
            out.set(
              s * (0.16 + v * 0.13) + Math.cos(a) * r * 0.8,
              1.36 - v * 0.56,
              0.02 + v * 0.05 + Math.sin(a) * r,
            );
          },
          { nu: 24, nv: 12, closed: true },
        );
        // Cut at the cuff: the rest of the forearm would show through the sleeve.
        const hand = model("handReach", skinMaterial({ light, finish: "if (vP.x > 0.06) discard;" }));
        hand.scale.setScalar(0.92);
        hand.rotation.set(0, s > 0 ? Math.PI : 0, Math.PI / 2);
        hand.position.set(s * 0.3, 0.82, 0.08);
        this.add(hand);
      }
    }

    // --- the head
    this.head.position.set(0, 1.62, 0.02);
    this.add(this.head);
    const face = model("head", faceMaterial({ light, color: look.skin ?? PAPER }));
    this.head.add(face);
    if (look.hair === "hood") {
      const hood = model(
        "hood",
        ink({
          color,
          axis: [0.3, 1, 0.5],
          light,
          turn: 0.0,
          feather: 0.3,
          occlusion: 0.5,
          pop: 1,
          head: TRIM,
          // The woven border round the opening.
          finish: `vec3 e = (vP - vec3(0.0, -0.012, 0.135)) / vec3(0.08, 0.125, 0.15); float rim = length(e);
            if (rim < 1.03) col = INK;
            else if (rim < 1.34) { float a = atan(e.y, e.x) * 3.2; col = mix(col, INK, trim(vec2(a, (rim - 1.185) / 0.31))); }`,
        }),
      );
      this.head.add(hood);
    } else {
      const names = { calm: "hairCalm", wind: "hairWind", rise: "hairRise" } as const satisfies Record<
        string,
        ModelName
      >;
      const hair = model(
        names[look.hair],
        hairMaterial({ light: look.hair === "calm" ? light : [-0.7, 0.6, 0.1] }),
      );
      if (look.hair === "wind") hair.scale.x = -1;
      this.head.add(hair);
    }

    // --- the feet
    for (const s of [1, -1]) {
      const f = model("foot", skinMaterial({ light, occlusion: 0.8 }));
      f.scale.x = s;
      f.position.set(s * 0.1, 0, 0.03);
      this.feet.push(f);
      this.add(f);
    }
  }

  /** Call after placing the figure, so lines are cut for its size. */
  size(scale: number) {
    this.scale.setScalar(scale);
    setScale(this);
    return this;
  }
  update(t: number) {
    for (const c of this.cloths) c.update(t);
    const w = this.look.walk ?? 0;
    this.feet.forEach((f, i) => {
      const a = t * 2.6 + (i ? Math.PI : 0);
      f.position.z = 0.03 + Math.sin(a) * 0.2 * w;
      f.position.y = Math.max(0, Math.cos(a)) * 0.07 * w;
      f.rotation.x = Math.max(0, Math.cos(a)) * 0.45 * w;
    });
    this.head.position.y = 1.62 + Math.abs(Math.sin(t * 2.6)) * 0.012 * w;
  }
}
export { shared };
