import * as THREE from "three";
import { INK, PAPER, ink, mesh, painted, shared, withAo, type InkOptions } from "./ink";

// Bottles, glass, columns, stones, strokes of wind, and the lettering.

export { INK_LIST as INKS } from "./content";

export const BOTTLE: [number, number][] = [
  [0, 0],
  [0.4, 0],
  [0.45, 0.04],
  [0.455, 1.2],
  [0.445, 2.1],
  [0.42, 2.26],
  [0.33, 2.36],
  [0.24, 2.42],
  [0.22, 2.52],
  [0.225, 2.72],
  [0.28, 2.75],
  [0.28, 2.82],
  [0, 2.82],
];
export const lathe = (points: [number, number][], seg = 64) => {
  const curve = points.map(([x, y]) => new THREE.Vector2(x, y));
  // Insert points so shoulders stay crisp but shaded.
  const g = new THREE.LatheGeometry(curve, seg);
  g.computeVertexNormals();
  return withAo(g);
};

/** The story's bottle: 3.2 tall, standing on y = 0. */
export function bottle(color: number | null, o: Partial<InkOptions> = {}, fill = { value: 9 }) {
  const g = new THREE.Group();
  const paintDye = color === null ? "base = uDye;" : "";
  const body = mesh(
    lathe(BOTTLE),
    ink({
      color: color ?? PAPER,
      axis: [0, 1, 0],
      along: [1, 0, 0],
      turn: 0.1,
      feather: 0.35,
      light: [-0.6, 0.35, 0.7],
      uniforms: { uFill: fill, uTilt: { value: new THREE.Vector3(0, 1, 0) } },
      head: "uniform float uFill; uniform vec3 uTilt;",
      paint: `${paintDye}
        // Empty glass above the liquid, whose surface stays level however the bottle leans.
        float level = dot(vP - vec3(0.0, 1.2, 0.0), uTilt) - uFill;
        if (level > 0.0) { base = mix(PAPER, vec3(0.72), step(0.52, cloud(vP.xy * 0.35 + vP.z * 0.2))); }
        shade -= 0.12;`,
      // The label: a black band with a looping signature.
      finish: `float a = atan(vP.x, vP.z);
        if (vP.y > 1.02 && vP.y < 1.42) {
          col = INK;
          vec2 q = vec2(a * 3.4, (vP.y - 1.22) * 9.0);
          float s = sin(q.x * 3.1) * 0.5 + sin(q.x * 1.3) * 0.3 + sin(q.x * 6.3 + 1.0) * 0.15;
          if (abs(a) < 0.85 && abs(q.y - s) < 0.2 + 0.16 * sin(q.x * 3.1 + 1.2)) col = PAPER;
          if (abs(vP.y - 1.045) < 0.008 || abs(vP.y - 1.395) < 0.008) col = PAPER;
        }`,
      ...o,
    }),
  );
  g.add(body);
  const cap = mesh(
    lathe([
      [0, 2.78],
      [0.22, 2.78],
      [0.25, 2.9],
      [0.3, 3.0],
      [0.34, 3.14],
      [0.3, 3.3],
      [0.18, 3.4],
      [0, 3.43],
    ]),
    ink({
      color: PAPER,
      axis: [0, 1, 0],
      along: [1, 0, 0],
      turn: 0.3,
      feather: 0.5,
      light: [-0.6, 0.35, 0.7],
      finish:
        "float a = atan(vP.x, vP.z); if (abs(fract(a * 1.27 + 0.5) - 0.5) < 0.09 && vP.y > 2.98 && vP.y < 3.3) col = INK;",
      ...(o.pop ? { pop: o.pop } : {}),
    }),
  );
  cap.name = "cap";
  g.add(cap);
  g.userData = { body, cap, fill };
  return g;
}

export const GLASS: [number, number][] = [
  [0, 0],
  [0.62, 0.0],
  [0.6, 0.05],
  [0.14, 0.14],
  [0.055, 0.24],
  [0.05, 1.45],
  [0.09, 1.55],
  [1.0, 2.55],
  [0.98, 2.57],
  [0.08, 1.6],
  [0, 1.58],
];

/** A cone of a glass on a stem, 2.6 tall; `fill` runs 0..1. */
export function glass(fill: { value: number }, o: Partial<InkOptions> = {}) {
  const g = new THREE.Group();
  const outer = mesh(
    lathe(GLASS, 72),
    ink({
      color: PAPER,
      axis: [1, 0, 0],
      turn: -0.35,
      feather: 0.5,
      light: [-0.6, 0.3, 0.7],
      head: "uniform float uFull;",
      uniforms: { uFull: fill },
      paint:
        "float lv = mix(1.6, 2.42, sqrt(clamp(uFull, 0.0, 1.0))); if (vP.y > 1.58 && vP.y < lv + sin(vP.x * 6.0 + uTime * 5.0) * 0.012) base = uDye; ",
      ...o,
    }),
  );
  g.add(outer);
  return g;
}

const stoneInk = (o: Partial<InkOptions> = {}) =>
  ink({ color: PAPER, axis: [1, 0, 0.3], turn: -0.02, feather: 0.42, light: [-0.65, 0.45, 0.6], ...o });

/** A fluted column of height 1 (excluding nothing): radius is about 0.09. Built once, reused. */
export function columnGeometry(flutes = 16, rough = 0) {
  const seg = flutes * 8;
  const stops: [number, number, number][] = [
    // y, radius, flute depth
    [0, 0.128, 0],
    [0.03, 0.128, 0],
    [0.031, 0.112, 0],
    [0.05, 0.12, 0],
    [0.066, 0.108, 0],
    [0.074, 0.098, 0],
    [0.085, 0.092, 1],
    ...Array.from({ length: 22 }, (_, i): [number, number, number] => [
      0.1 + (i / 21) * 0.755,
      0.092 - (i / 21) * 0.014,
      1,
    ]),
    [0.865, 0.078, 0],
    [0.875, 0.088, 0],
    [0.888, 0.084, 0],
    [0.905, 0.094, 0],
    [0.935, 0.122, 0],
    [0.95, 0.128, 0],
  ];
  const g = new THREE.CylinderGeometry(1, 1, 1, seg, stops.length - 1, true);
  const p = g.getAttribute("position");
  for (let j = 0; j < stops.length; j++)
    for (let i = 0; i <= seg; i++) {
      const k = i + (stops.length - 1 - j) * (seg + 1);
      const a = (i / seg) * Math.PI * 2;
      const [y, r, f] = stops[j];
      const groove = f * 0.012 * Math.pow(Math.abs(Math.sin((a * flutes) / 2)), 0.6) - f * 0.012;
      const n = rough * (Math.sin(a * 5 + y * 40) * 0.5 + Math.sin(a * 11 - y * 90) * 0.5);
      const rr = r + groove + n;
      p.setXYZ(k, Math.sin(a) * rr, y, Math.cos(a) * rr);
    }
  g.computeVertexNormals();
  return withAo(g);
}
export function column(o: Partial<InkOptions> = {}, geometry = columnGeometry()) {
  const g = new THREE.Group();
  const m = stoneInk(o);
  g.add(mesh(geometry, m));
  const slab = mesh(new THREE.BoxGeometry(0.3, 0.05, 0.3), m);
  slab.position.y = 0.975;
  g.add(slab);
  const foot = mesh(new THREE.BoxGeometry(0.3, 0.035, 0.3), m);
  foot.position.y = -0.012;
  g.add(foot);
  return g;
}

/** Box with softened, slightly worn edges. */
export function wornBox(w: number, h: number, d: number, wear = 0.06, seed = 0) {
  const n = 14;
  const g = new THREE.BoxGeometry(1, 1, 1, Math.min(60, Math.ceil(n * Math.max(1, w / 3))), n, n);
  const p = g.getAttribute("position");
  const v = new THREE.Vector3();
  const r = Math.min(h, d, w) * 0.28;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    v.set(v.x * w, v.y * h, v.z * d);
    const c = new THREE.Vector3(
      Math.max(-w / 2 + r, Math.min(w / 2 - r, v.x)),
      Math.max(-h / 2 + r, Math.min(h / 2 - r, v.y)),
      Math.max(-d / 2 + r, Math.min(d / 2 - r, v.z)),
    );
    const o = v.clone().sub(c);
    const l = o.length();
    if (l > 0.0001) v.copy(c).addScaledVector(o, r / l);
    const wob =
      Math.sin(v.x * 2.1 + seed) * Math.sin(v.y * 3.3 + seed * 2) +
      0.5 * Math.sin(v.x * 5.7 + v.z * 4 + seed);
    v.addScaledVector(o.normalize(), wob * wear * r);
    v.y += Math.sin(v.x * 1.1 + seed * 3) * wear * 0.5 * h;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return withAo(g);
}

/** Short strokes that fly along a direction: wind, rays, chips of stone. */
export function strokes(
  count: number,
  o: {
    box: [number, number, number];
    dir: [number, number];
    length?: [number, number];
    width?: number;
    speed?: number;
    color?: number;
    pop?: number;
    /** Strokes radiate from the centre instead of following dir. */
    radial?: boolean;
    /** Strokes orbit the y axis. */
    swirl?: boolean;
    amount?: { value: number };
  },
) {
  const g = new THREE.InstancedBufferGeometry();
  const strip = new THREE.PlaneGeometry(1, 1, 14, 1);
  g.index = strip.index;
  g.setAttribute("position", strip.getAttribute("position"));
  g.setAttribute("normal", strip.getAttribute("normal"));
  g.setAttribute("uv", strip.getAttribute("uv"));
  withAo(g);
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < seeds.length; i++) seeds[i] = (Math.sin(i * 91.7 + count) * 43758.5453) % 1;
  g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds.map(Math.abs), 4));
  g.instanceCount = count;
  const [l0, l1] = o.length ?? [0.4, 1.4];
  const m = painted(
    `col = uColor; if (cloud(vec2(vUv.x * 0.5 + vP.x * 0.03, vP.y * 0.05)) > 0.62 || vUv.x > uAmount * 4.0) discard;`,
    {
      color: o.color ?? INK,
      pop: o.pop ?? 1,
      head: "uniform float uAmount;\n#ifdef VERTEX_STAGE\nin vec4 aSeed; uniform float uFlow;\n#endif",
      uniforms: { uAmount: o.amount ?? { value: 1 }, uFlow: { value: 0 } },
      vertex: `
      vec3 box = vec3(${o.box.map((v) => v.toFixed(3)).join(",")});
      float life = fract(aSeed.w + uFlow * (0.6 + aSeed.x * 0.8));
      float len = mix(${l0.toFixed(3)}, ${l1.toFixed(3)}, aSeed.z) * sin(life * 3.14159);
      float thin = ${(o.width ?? 0.03).toFixed(4)} * (0.5 + aSeed.y) * sin((uv.x) * 3.14159);
      vec3 c = (aSeed.xyz - 0.5) * box;
      vec2 dir = normalize(vec2(${o.dir[0].toFixed(3)}, ${o.dir[1].toFixed(3)}) + (aSeed.yz - 0.5) * 0.25);
      ${
        o.radial
          ? "float ang = aSeed.x * 6.2832; dir = vec2(cos(ang), sin(ang)); c = vec3(dir * (0.45 + life * 0.55) * box.xy * 0.5, c.z);"
          : o.swirl
            ? ""
            : "c.xy += dir * (life - 0.5) * box.x * 0.7;"
      }
      vec2 side = vec2(-dir.y, dir.x);
      ${
        o.swirl
          ? `float a0 = aSeed.x * 6.2832 + uFlow * 6.2832 * (0.5 + aSeed.y); float aa = a0 + (uv.x) * len / (box.x * 0.5);
             float rad = box.x * 0.5 * (0.45 + 0.6 * aSeed.z); pos = vec3(cos(aa) * rad, (aSeed.w - 0.5) * box.y + sin(aa + aSeed.y * 6.0) * 0.35 + (uv.y - 0.5) * thin, sin(aa) * rad * 0.8);`
          : `pos = c + vec3(dir * (uv.x - 0.5) * len + side * ((uv.y - 0.5) * thin + sin(uv.x * 3.0 + aSeed.x * 6.0) * len * 0.03), 0.0);`
      }`,
    },
  );
  const out = new THREE.Mesh(g, m);
  out.frustumCulled = false;
  const speed = o.speed ?? 0.2;
  let flow = 0;
  out.userData.update = (dt: number, k = 1) => (m.uniforms.uFlow.value = flow += dt * speed * k);
  return out;
}

// --- lettering --------------------------------------------------------------------------------

/** Repeated box blurs of a canvas's alpha: a cheap distance field, so letters can thin to nothing. */
function field(ctx: CanvasRenderingContext2D, w: number, h: number, radius: number) {
  const src = ctx.getImageData(0, 0, w, h).data;
  let a = new Float32Array(w * h);
  for (let i = 0; i < a.length; i++) a[i] = src[i * 4 + 3] / 255;
  const sharp = a.slice();
  let b = new Float32Array(w * h);
  for (let pass = 0; pass < 3; pass++) {
    for (const [stride, line, count, step] of [
      [1, w, h, w],
      [w, h, w, 1],
    ]) {
      for (let j = 0; j < count; j++) {
        let sum = 0;
        for (let i = -radius; i < line; i++) {
          if (i + radius < line) sum += a[j * step + (i + radius) * stride];
          if (i - radius - 1 >= 0) sum -= a[j * step + (i - radius - 1) * stride];
          if (i >= 0) b[j * step + i * stride] = sum / (radius * 2 + 1);
        }
      }
      [a, b] = [b, a];
    }
  }
  const data = new Uint8Array(w * h * 4);
  for (let i = 0; i < a.length; i++) data.set([sharp[i] * 255, a[i] * 255, 0, 255], i * 4);
  const map = new THREE.DataTexture(data, w, h);
  map.flipY = false;
  map.minFilter = map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  return map;
}

/** Lines of the display face on a plane; `reveal` 0..1 lets the strokes swell from slivers. */
export function lettering(
  lines: { text: string; size: number }[],
  width: number,
  color: number,
  reveal: { value: number },
) {
  const w = 1536;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const heights = lines.map((l) => l.size * 0.93);
  const h = Math.ceil(heights.reduce((a, b) => a + b, 0) * 1.08);
  canvas.width = w;
  canvas.height = h;
  ctx.textAlign = "center";
  let y = 0;
  lines.forEach((l, i) => {
    ctx.font = `${l.size}px "Colourless Display"`;
    y += heights[i];
    ctx.fillText(l.text, w / 2, y - l.size * 0.12, w - 20);
  });
  const map = field(ctx, w, h, 7);
  const m = painted(
    `vec2 q = vec2(vUv.x, 1.0 - vUv.y); vec4 s = texture(tText, q + (vec2(cloud(vUv * 3.0 + hash1(uStep)), cloud(vUv.yx * 3.0)) - 0.5) * 0.0014);
     // Thick parts of the letters appear first, in patches across the line.
     float order = cloud(vUv * vec2(0.55, 0.35) + 0.2);
     float k = clamp(uReveal * 1.7 - order * 0.7, 0.0, 1.0);
     float a = smoothstep(0.42, 0.58, s.r) * step(mix(0.96, -0.06, k), s.g + k * 0.05);
     if (a < 0.5) discard; col = uColor;`,
    {
      color,
      head: "uniform sampler2D tText; uniform float uReveal;",
      uniforms: { tText: { value: map }, uReveal: reveal },
    },
  );
  const out = mesh(new THREE.PlaneGeometry(width, (width * h) / w), m);
  out.userData.aspect = h / w;
  return out;
}
export { shared, stoneInk };
