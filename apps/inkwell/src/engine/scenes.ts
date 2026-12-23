import * as THREE from "three";
import { CREAM, INK, NIGHT, PAPER, RED, TAN, WINE, ink, mesh, painted, setScale, shared } from "./ink";
import { bottle, column, columnGeometry, glass, lettering, stoneInk, strokes, wornBox, INKS } from "./props";
import { Pilgrim, faceMaterial, hairMaterial, skinMaterial } from "./pilgrim";
import { Cloth } from "./cloth";
import { model } from "./models";
import { DISTANCE, H, quad, type Frame, type Panel, type View } from "./stage";
import type { SectionName } from "./content";

export type Section = {
  views: View[];
  update: (f: Frame) => void;
  /** Bottle under the pointer, if the section has any. */
  pick?: (f: Frame) => number;
};
/** What the reader has done so far; scenes read it and write to it. */
export type Story = {
  chosen: number;
  hovered: number;
  /** How full the glass is, 0..1. */
  poured: number;
  /** Eased 0..1 while the pointer is held in a section that asks for it. */
  hold: number;
  title: [{ value: number }, { value: number }];
  /** 0..1 after the gate: the sky fills with strokes and the clouds come up. */
  risen: { value: number };
};

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const TITLE = [
  { text: "THE", size: 105 },
  { text: "COLOURLESS", size: 268 },
  { text: "PILGRIMAGE", size: 268 },
];

/** A painted sheet that fills the view. In the body: s = position on screen, q = position on the
 *  page (world units, z = 0), u0 = one pixel in those units. */
function backdrop(body: string, uniforms: Record<string, THREE.IUniform> = {}, head = "") {
  const y = { value: 0 };
  const depth = 90;
  const k = (DISTANCE + depth) / DISTANCE;
  const m = painted(
    `vec2 s = vP.xy / ${k.toFixed(5)}; vec2 q = s + vec2(0.0, uY); float u0 = uPixel * ${DISTANCE.toFixed(4)}; ${body}`,
    {
      head: `uniform float uY; ${head}`,
      uniforms: { uY: y, ...uniforms },
    },
  );
  const out = mesh(new THREE.PlaneGeometry(44 * k, H * k * 1.1), m);
  out.position.z = -depth;
  out.renderOrder = -1;
  out.userData.follow = (f: Frame) => {
    y.value = f.y;
    out.position.y = f.y;
  };
  return out;
}

/** Ground seen in perspective: broken paving lines and the shadow thrown by a figure. */
function ground(o: {
  color?: number;
  tile?: [number, number];
  shadow?: [number, number, number, number];
  size?: [number, number];
  lines?: number;
  pop?: number;
  extra?: string;
}) {
  const [sx, sz, rx, rz] = o.shadow ?? [0, 0, 0.001, 0.001];
  const [tx, tz] = o.tile ?? [3.2, 2.6];
  const shadow = { value: new THREE.Vector4(sx, sz, rx, rz) };
  const m = painted(
    `col = uColor; vec2 g = vP.xz; vec2 c = g / vec2(${tx.toFixed(2)}, ${tz.toFixed(2)});
     vec2 e = abs(fract(c) - 0.5); vec2 w = fwidth(c) * 0.9;
     float gap = smoothstep(${(0.62 - (o.lines ?? 0) * 0.3).toFixed(3)}, 0.6, cloud(g * 0.035 + floor(c) * 0.13));
     float rule = max(step(0.5 - w.x, e.x), step(0.5 - w.y, e.y));
     col = mix(col, INK, rule * gap);
     vec2 d = (g - uShadow.xy) / uShadow.zw; float fall = 1.0 - length(d);
     float across0 = hatch(vec2(g.x * 0.4 + g.y, g.x * 0.25), uPixel * vDepth * 1.3);
     col = mix(col, INK, aastep(0.0, fall * 1.5 - 0.25 + across0 * 0.55 + (cloud(g * 0.2) - 0.5) * 0.8) * step(0.001, uShadow.z));
     ${o.extra ?? ""}`,
    {
      color: o.color ?? PAPER,
      pop: o.pop ?? 0,
      head: "uniform vec4 uShadow;",
      uniforms: { uShadow: shadow },
    },
  );
  const [w, d] = o.size ?? [90, 70];
  const g = new THREE.PlaneGeometry(w, d);
  g.rotateX(-Math.PI / 2);
  g.translate(0, 0, -d / 2 + 9);
  const out = mesh(g, m);
  out.userData.shadow = shadow.value;
  return out;
}

/** Clouds as one flat shape: discs along a line, so the edge is all bumps. */
const CLOUDS = /* glsl */ `
float bank(vec2 s, float line, float peak, float at, float wide, float t) {
  float d = s.y - line - (peak - line) * exp(-pow((s.x - at) / wide, 2.0));
  float edge = 1e3;
  for (int i = 0; i < 34; i++) {
    float fi = float(i);
    float x = (hash1(fi + 3.0) - 0.5) * 22.0;
    if (i > 16) x = at + (hash1(fi) - 0.5) * wide * 3.4;
    float y = line + (peak - line) * exp(-pow((x - at) / wide, 2.0));
    float r = 0.28 + 0.62 * pow(hash1(fi * 1.7), 2.0);
    y += sin(t * 0.35 + fi * 2.1) * 0.14 + hash1(fi * 5.1) * 0.25;
    edge = min(edge, length(s - vec2(x, y)) - r);
  }
  for (int i = 0; i < 9; i++) {
    float fi = float(i) + 50.0;
    float life = fract(hash1(fi) + t * 0.035);
    vec2 c = vec2(at + (hash1(fi * 2.0) - 0.5) * wide * 2.6, 0.0);
    c.y = line + (peak - line) * exp(-pow((c.x - at) / wide, 2.0)) + 0.4 + life * 1.3;
    edge = min(edge, length(s - c) - (0.05 + 0.26 * hash1(fi * 3.0)) * sin(life * 3.14159));
  }
  return min(d, edge) + (cloud(s * 0.16 + t * 0.004) - 0.5) * 0.34;
}`;

// --- 1. the walk ------------------------------------------------------------------------------
function wander(story: Story): Section {
  const scene = new THREE.Scene();
  const c = { value: 0 };
  const sky = backdrop(
    `vec2 w = vec2(s.x * 0.022 - uTime * 0.006, q.y * 0.11 + sin(s.x * 0.35 + q.y * 0.2) * 0.09 + cloud(s * 0.02) * 0.12);
     float streak = cloud(w) + (cloud(vec2(s.x * 0.05 - uTime * 0.012, q.y * 0.9 + sin(s.x * 0.4) * 0.25)) - 0.5) * 0.35;
     float low = smoothstep(2.0, -4.0, s.y + uC * 3.0);
     col = mix(vec3(0.114), vec3(0.168, 0.168, 0.18), aastep(0.66 - low * 0.4 + (1.0 - uRisen) * 0.4, streak));
     float line = -5.3 + uC * 3.5 - (1.0 - uRisen) * 2.6; float peak = -3.4 + uC * 4.4 - (1.0 - uRisen) * 2.6;
     col = mix(PAPER, col, aastep(0.0, bank(s, line, peak, 0.3, 2.0 + uC * 1.2, uTime)));`,
    { uC: c, uRisen: story.risen },
    `uniform float uC, uRisen; ${CLOUDS}`,
  );
  scene.add(sky);
  const floor = ground({ tile: [8, 5], lines: 0.25, size: [90, 24], shadow: [1.7, -0.35, 2.6, 0.8] });
  floor.position.y = -23.4;
  scene.add(floor);
  const title = lettering(TITLE, 9, PAPER, story.title[0]);
  title.position.set(0, -4.95, 0);
  scene.add(title);
  const walker = new Pilgrim({
    hair: "hood",
    wear: "poncho",
    walk: 1,
    train: 1,
    arms: "side",
    light: [-0.55, 0.45, 0.75],
    axis: [0.5, 1, 0.35],
    turn: -0.02,
  }).size(3.3);
  walker.rotation.set(0, -Math.PI / 2 + 0.12, 0.09, "ZYX");
  walker.position.set(-0.15, -23.4, 0);
  walker.head.rotation.x = 0.35;
  scene.add(walker);
  const wind = strokes(34, {
    box: [16, 9, 2],
    dir: [1, -0.12],
    length: [0.5, 2.6],
    width: 0.022,
    speed: 0.12,
    pop: 0,
  });
  wind.position.set(0, -19, 0.6);
  scene.add(wind);
  const near = closeHood(-0.95, 0.12);
  const far = closeHood(-0.75, 0.05, true);
  const page = quad(0, 0, 0, 0);
  return {
    views: [
      { scene, panel: () => ({ corners: page, popAbove: -30 }), paper: PAPER },
      {
        ...near,
        panel: () => null,
        paper: null,
        inset: () =>
          narrow
            ? { x: -W * 0.24, y: -13.6, w: W * 0.6, h: W * 0.35 }
            : { x: -W * 0.35, y: -18.1, w: W * 0.172, h: W * 0.1 },
      },
      {
        ...far,
        panel: () => null,
        paper: null,
        inset: () =>
          narrow
            ? { x: W * 0.22, y: -19.9, w: W * 0.56, h: W * 0.4 }
            : { x: W * 0.325, y: -20.25, w: W * 0.305, h: W * 0.155 },
      },
    ],
    update(f) {
      ({ W, narrow } = f);
      c.value = clamp(-(f.y + 5) / 10, 0, 2);
      sky.userData.follow(f);
      const open = 1 - ease(c.value * 2.2);
      const x = W * (0.41 + open * 0.16);
      quad(-x, x + W * 0.005, -0.75 + open * 1.6, narrow ? -24.1 : -24.5).forEach((v, i) => page[i].copy(v));
      page[1].x -= 0.1;
      title.scale.setScalar(narrow ? (W * 0.9) / 9 : 1);
      walker.position.x = narrow ? 0.1 : -0.15;
      walker.update(f.time);
      wind.userData.update(f.dt);
      near.tick(f);
      far.tick(f);
    },
  };
}
let W = 16;
let narrow = false;

/** The hooded face from the side, for the small panels. */
function closeHood(turn: number, nod: number, hands = false) {
  const scene = new THREE.Scene();
  scene.add(backdrop(`col = vec3(0.17, 0.17, 0.18);`));
  const head = new Pilgrim({
    hair: "hood",
    wear: "poncho",
    light: [-0.5, 0.2, 0.8],
    axis: [0.5, 1, 0.4],
    turn: -0.15,
    period: 1.2,
  }).size(10);
  head.rotation.y = turn;
  head.head.rotation.x = nod + 0.25;
  const camera = new THREE.PerspectiveCamera(20, 1, 0.1, 200);
  camera.position.set(-0.4, 15.9, 11.5);
  scene.add(head);
  const palms: THREE.Mesh[] = [];
  if (hands)
    for (const s of [1, -1]) {
      const m = model("handReach", skinMaterial({ light: [-0.4, 0.5, 0.7], turn: 0.2 }));
      // Fingertips up, at the hem of the hood on either side of the face.
      m.scale.setScalar(7);
      m.rotation.set(0.2, s > 0 ? 0.5 : 2.6, s > 0 ? -1.35 : 1.35, "ZYX");
      m.position.set(s > 0 ? 0.35 : -2.05, 14.5, 2.6);
      scene.add(m);
      palms.push(m);
    }
  if (hands) camera.position.set(-0.2, 15.7, 13);
  setScale(scene);
  return {
    scene,
    camera,
    tick(f: Frame) {
      head.head.rotation.y = Math.sin(f.time * 0.8) * 0.05;
      head.head.rotation.z = Math.sin(f.time * 1.1) * 0.02;
      palms.forEach((m, i) => (m.position.y = 14.5 + Math.sin(f.time * 1.3 + i) * 0.08));
    },
  };
}

// --- 2. the profile ---------------------------------------------------------------------------
function bust(o: {
  color?: number;
  dye?: boolean;
  light?: [number, number, number];
  scale: number;
  hair?: "calm" | "wind";
}) {
  const g = new THREE.Group();
  const light = o.light ?? [-0.86, 0.22, 0.42];
  const base = o.color ?? TAN;
  const face = model("head", faceMaterial({ light }));
  g.add(
    face,
    model(o.hair === "wind" ? "hairWind" : "hairCalm", hairMaterial({ light, turn: 0.9, feather: 0.2 })),
  );
  const cloth = ink({
    color: base,
    axis: [0.5, 1, 0.8],
    light,
    turn: 0.06,
    feather: 0.5,
    pop: 1,
    back: INK,
    paint: o.dye ? "base = uDye;" : "",
    finish: "if (!back && vUv.y > 0.93 && (vUv.y < 0.945 || vUv.y > 0.965) && vUv.y < 0.985) col = INK;",
  });
  // A high collar over sloping shoulders.
  const body = new Cloth(
    cloth,
    (u, v, _t, out) => {
      const a = u * Math.PI * 2;
      const y = -0.15 - v * 0.95;
      const grow = 1 - Math.exp(-v * 7);
      const fold = 1 + 0.03 * Math.sin(a * 6 + v * 4) * v + 0.03 * Math.sin(a * 3 + v * 9) * grow;
      out.set(
        Math.sin(a) * (0.076 + 0.13 * grow + 0.05 * v) * fold,
        y + 0.03 * Math.cos(a) * (1 - grow),
        -0.03 + Math.cos(a) * (0.08 + 0.04 * grow + 0.055 * v) * fold,
      );
    },
    { nu: 90, nv: 60, closed: true },
  );
  const sleeve = new Cloth(
    cloth,
    (u, v, _t, out) => {
      const a = u * Math.PI * 2;
      const r = 0.085 + 0.03 * v + 0.012 * Math.sin(a * 4 + v * 6);
      out.set(
        -0.175 - 0.055 * v + Math.cos(a) * r * 0.75,
        -0.24 - v * 0.75,
        0.0 + v * 0.09 + Math.sin(a) * r * 1.1,
      );
    },
    { nu: 40, nv: 24, closed: true },
  );
  g.add(body, sleeve);
  g.scale.setScalar(o.scale);
  setScale(g);
  return g;
}
function profile(): Section {
  const scene = new THREE.Scene();
  const back = backdrop(
    `col = mix(vec3(0.915, 0.905, 0.87), PAPER, aastep(0.0, bank(s, -7.0, 2.5, 2.4, 1.3, uTime)) < 0.5 ? 1.0 : 0.0);`,
    {},
    CLOUDS,
  );
  scene.add(back);
  const he = bust({ scale: 10.4 });
  he.rotation.y = -Math.PI / 2 + 0.04;
  scene.add(he);
  const rays = strokes(46, {
    box: [15, 11, 1],
    dir: [1, 0],
    radial: true,
    length: [0.3, 1.3],
    width: 0.03,
    speed: 0.16,
  });
  rays.position.set(0, -5.4, -1.5);
  scene.add(rays);
  const page = quad(0, 0, 0, 0);
  return {
    views: [{ scene, panel: () => ({ corners: page, popAbove: -10.42, line: 1.3 }), paper: PAPER }],
    update(f) {
      back.userData.follow(f);
      const x = f.narrow ? f.W * 0.36 : 1.95;
      quad(-x, x, -3.7, -10.5).forEach((v, i) => page[i].copy(v));
      page[0].x += 0.35;
      page[1].x += 0.2;
      he.position.set(f.narrow ? 0.05 : 0.02, -3.15, 0);
      he.rotation.y = -Math.PI / 2 + 0.06 + Math.sin(f.time * 0.5) * 0.02 + f.pointer.x * 0.006;
      rays.userData.update(f.dt);
    },
  };
}

// --- 3. the slab in the distance ---------------------------------------------------------------
const DISC = /* glsl */ `
// Concentric dry-brush arcs that turn slowly; "beat" makes them swell.
vec3 disc(vec2 p, vec3 base, float beat) {
  float r = length(p); float a = atan(p.y, p.x);
  float t = a / 6.28318;
  float ring = cloud(vec2(t + uTime * 0.006, r * 0.55 - uTime * 0.012));
  float fine = cloud(vec2(t * 1.0 - uTime * 0.012, r * 5.5 + 0.3));
  float chip = cloud(vec2(t * 6.0, r * 2.4));
  float arcs = aastep(0.80 - 0.05 * beat, ring * 0.5 + fine * 0.55 + (chip - 0.5) * 0.25);
  return mix(base, INK, arcs);
}`;
function slab(scale: number) {
  const g = new THREE.Group();
  const stone = stoneInk({
    color: CREAM,
    axis: [1, 0.05, 0],
    turn: 0.18,
    feather: 0.9,
    light: [-0.35, 0.4, 0.75],
    period: 0.9,
  });
  const left = mesh(wornBox(4.05, 13, 2, 0.05, 1), stone);
  left.position.set(-2.06, 6.4, -1);
  const right = mesh(wornBox(4.05, 13.4, 2.3, 0.05, 5), stone);
  right.position.set(2.1, 6.6, -1.1);
  const beat = { value: 0 };
  const portal = painted(
    `float r = length(vP.xy) / 3.3; float a = atan(vP.y, vP.x);
     float bristle = cloud(vec2(a * 2.2, 0.3)) * 0.13 + cloud(vec2(a * 6.0, 0.7)) * 0.07;
     if (r > 1.0 + bristle * smoothstep(-0.5, 0.6, sin(a)) + 0.012) discard;
     col = r > 0.985 ? INK : disc(vP.xy / 3.3, uColor, uBeat);`,
    { color: WINE, head: `uniform float uBeat; ${DISC}`, uniforms: { uBeat: beat } },
  );
  portal.uniforms.uId.value = 7;
  const plate = mesh(new THREE.PlaneGeometry(9, 9), portal);
  plate.position.set(0, 3.35, 0.22);
  // The dark of the joint above the disc.
  const joint = mesh(
    new THREE.PlaneGeometry(0.34, 7),
    painted(`if (abs(vP.x) > 0.06 + cloud(vec2(vP.y * 0.3, 0.2)) * 0.11) discard; col = INK;`),
  );
  joint.position.set(0.02, 9.6, 0.26);
  g.add(left, right, plate, joint);
  g.scale.setScalar(scale);
  setScale(g);
  g.userData.beat = beat;
  return g;
}

function approach(): Section {
  const scene = new THREE.Scene();
  const sky = backdrop(
    `vec2 r = vec2(s.x * 0.94 + s.y * 0.35, s.y); float d = -(r.x - uEdge) ;
     float edge = 1e3; for (int i = 0; i < 26; i++) { float fi = float(i); vec2 c = vec2(0.0, 6.0 - fi * 0.5); c.x = uEdge + 0.35 * sin(fi * 1.9) + 2.0 * smoothstep(1.5, -4.0, c.y) ; float rad = 0.25 + 0.5 * hash1(fi); c.x += sin(uTime * 0.3 + fi) * 0.08; edge = min(edge, length(r - c) - rad); }
     float sky = min(edge, r.x - uEdge - 2.0 * smoothstep(1.5, -4.0, r.y)) + (cloud(s * 0.15) - 0.5) * 0.25;
     col = mix(PAPER, vec3(0.2), aastep(0.0, sky));`,
    { uEdge: { value: 2.6 } },
    "uniform float uEdge;",
  );
  scene.add(sky);
  const land = new THREE.Group();
  // Three rounds of dunes.
  const sand = stoneInk({
    color: CREAM,
    axis: [0.25, 0.4, 1],
    turn: 0.42,
    feather: 0.6,
    light: [-0.3, 0.75, 0.55],
    burn: 3,
  });
  const dunes = new THREE.PlaneGeometry(120, 90, 90, 70);
  dunes.rotateX(-Math.PI / 2);
  const p = dunes.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const [x, z] = [p.getX(i), p.getZ(i)];
    const away = clamp((Math.abs(x - pathX(z)) - 5) / 9);
    p.setY(
      i,
      pathY(z) -
        0.5 +
        away * (Math.sin(x * 0.21 + z * 0.13) * 1.1 + Math.sin(x * 0.07 - z * 0.2) * 1.3 + 0.6),
    );
  }
  dunes.computeVertexNormals();
  land.add(mesh(dunes, sand));
  const step = stoneInk({
    color: CREAM,
    axis: [1, 0.12, 0],
    turn: 0.42,
    feather: 0.55,
    light: [-0.12, 0.93, 0.3],
    period: 1.05,
  });
  for (let i = 0; i < 26; i++) {
    const z = 5.4 - i * 1.75;
    const b = mesh(wornBox(8.4 - i * 0.06, 0.95, 1.5, 0.07, i * 1.7), step);
    b.position.set(pathX(z), pathY(z), z);
    b.rotation.y = -0.09 + Math.sin(i) * 0.02;
    land.add(b);
  }
  const far = slab(1.3);
  far.position.set(pathX(-38) + 1.6, pathY(-38) - 0.3, -40);
  land.add(far);
  scene.add(land);
  const he = new Pilgrim({
    hair: "wind",
    cape: true,
    light: [-0.75, 0.4, 0.5],
    axis: [0.7, 0.75, 0.2],
    turn: 0.02,
  }).size(3.5);
  he.rotation.y = Math.PI - 0.25;
  scene.add(he);
  const shade = mesh(
    new THREE.PlaneGeometry(9, 4.4),
    painted(
      `float e = 1.0 - length(vP.xy / vec2(3.7, 1.35)); if (e * 1.3 + hatch(vec2(vP.x, vP.y * 0.3), uPixel * vDepth) * 0.5 - 0.3 < 0.0) discard; col = INK;`,
    ),
  );
  shade.rotation.x = -Math.PI / 2 + 0.16;
  scene.add(shade);
  const moon = mesh(
    new THREE.SphereGeometry(2.25, 64, 48),
    ink({
      color: PAPER,
      axis: [0.75, 0.66, 0],
      turn: 0.02,
      feather: 0.6,
      light: [-0.62, 0.35, 0.62],
      pop: 1,
      finish: `float pit = 9.0; for (int i = 0; i < 9; i++) { vec3 c = normalize(vec3(hash1(float(i)) - 0.5, hash1(float(i) + 9.0) - 0.5, 0.55)) * 2.25; float r = 0.06 + 0.13 * hash1(float(i) + 20.0); float k = abs(length(vP - c) - r); if (vP.x + vP.y < c.x + c.y + 0.05) pit = min(pit, k); } if (pit < 0.014) col = INK;`,
    }),
  );
  scene.add(moon);
  const wind = strokes(30, {
    box: [15, 9, 1],
    dir: [1, -0.25],
    length: [0.4, 1.8],
    width: 0.024,
    speed: 0.22,
    pop: 0,
  });
  scene.add(wind);
  const foot = closeFoot(CREAM, "sand");
  const page = quad(0, 0, 0, 0);
  return {
    views: [
      { scene, panel: () => ({ corners: page, popAbove: -4.4 }), paper: PAPER },
      {
        ...foot,
        panel: () => null,
        paper: null,
        inset: () =>
          narrow
            ? { x: W * 0.17, y: -15.2, w: W * 0.6, h: W * 0.36 }
            : { x: W * 0.237, y: -17, w: W * 0.4, h: W * 0.14 },
      },
    ],
    update(f) {
      ({ W, narrow } = f);
      sky.userData.follow(f);
      const x = f.W * 0.41;
      quad(-x, x + f.W * 0.01, -2.1, narrow ? -15.6 : -17.5).forEach((v, i) => page[i].copy(v));
      const floorY = narrow ? -13.4 : -14.0;
      // The land holds back a little as the page moves, so the slab stays in sight.
      land.position.set(narrow ? -4.2 : 0, floorY + 0.35, 0);
      sky.material.uniforms.uEdge.value = narrow ? 0.1 : 2.6;
      he.position.set(narrow ? -0.3 : -1.25, floorY + 0.55 + Math.sin(f.time * 1.4) * 0.04, 0.4);
      shade.position.set(he.position.x + 0.7, floorY + 0.62, 0.4);
      he.update(f.time);
      moon.position.set(narrow ? -f.W * 0.42 : f.W * 0.15, narrow ? -1.2 : -1.75, 1);
      moon.rotation.y = f.time * 0.02;
      wind.position.set(0, floorY + 3.5, 1);
      wind.userData.update(f.dt);
      foot.tick(f);
    },
  };
}
const pathX = (z: number) => 6.6 * (1 - Math.exp((z - 4) * 0.055));
const pathY = (z: number) => (z > 0 ? z * -0.42 : z * -0.045);

/** A bare foot stepping, over sand or over the hall's red floor. */
function closeFoot(color: number, kind: "sand" | "hall") {
  const scene = new THREE.Scene();
  const base = new THREE.Color(color);
  const back = backdrop(
    `vec2 g = vec2(s.x + s.y * 0.55, s.y); float l = hatch(g.yx * vec2(1.6, 0.35), u0 * 1.3);
     float d = 0.62 - smoothstep(0.0, 3.4, length(s * vec2(0.55, 1.0) - vec2(0.3, -1.2)));
     col = mix(uFloor, INK, aastep(0.42, d * 0.75 + l * 0.42 ${kind === "hall" ? "+ smoothstep(0.0, 4.5, s.y) * 0.4" : ""}));`,
    { uFloor: { value: base } },
    "uniform vec3 uFloor;",
  );
  scene.add(back);
  const light: [number, number, number] = [0.5, 0.45, 0.7];
  const leg = model("foot", skinMaterial({ light, turn: 0.2, feather: 0.6 }));
  leg.scale.setScalar(9);
  const hem = new Cloth(
    ink({
      color: TAN,
      axis: [1, 0.2, 0.3],
      light,
      turn: 0.12,
      feather: 0.5,
      pop: 1,
      back: INK,
      head: "float ring(vec2 p, float r, float w) { return smoothstep(w, w * 0.6, abs(length(p) - r)); }",
      finish:
        "if (!back && vUv.y > 0.82) { vec2 c = vec2(fract(vUv.x * 22.0) - 0.5, (vUv.y - 0.9) / 0.13); if (abs(c.y) > 0.36 && abs(c.y) < 0.5) col = INK; if (abs(c.y) < 0.36) col = mix(col, INK, ring(c, 0.22, 0.1)); }",
    }),
    (u, v, t, out) => {
      const a = u * Math.PI * 2;
      const r = 1.35 + v * 0.5 + 0.12 * Math.sin(a * 5 + t);
      out.set(
        Math.cos(a) * r,
        4.2 - v * 3 + 0.25 * Math.sin(a + 0.6) + 0.1 * Math.sin(a * 3 + t * 1.4),
        Math.sin(a) * r,
      );
    },
    { nu: 60, nv: 16, closed: true },
  );
  scene.add(leg, hem);
  setScale(leg);
  const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 200);
  camera.position.set(0, 2.6, 11);
  camera.lookAt(0, kind === "hall" ? 0.75 : 1.15, 0);
  return {
    scene,
    camera,
    tick(f: Frame) {
      const a = f.time * 1.5;
      const up = Math.max(0, Math.sin(a));
      leg.position.set(0.1 + Math.cos(a) * 0.7, up * 0.55, 0);
      leg.rotation.set(up * 0.28, 0.75, 0);
      hem.position.set(leg.position.x * 0.8, up * 0.2, 0);
      hem.update(f.time);
      // The backdrop hangs in front of this camera, not the page's.
      back.position.set(0, 1.4, -90);
      back.material.uniforms.uY.value = 0;
    },
  };
}

// --- 4. before the portal ----------------------------------------------------------------------
function portal(): Section {
  const scene = new THREE.Scene();
  const sky = backdrop(
    `col = mix(PAPER, vec3(0.2), aastep(0.0, bank(vec2(s.x, s.y + 1.8), 0.0, 0.6, -6.0, 3.0, uTime)));`,
    {},
    CLOUDS,
  );
  scene.add(sky);
  const world = new THREE.Group();
  const stone = slab(1.62);
  world.add(stone);
  const floor = ground({
    color: CREAM,
    tile: [7, 5],
    shadow: [1.3, 3.0, 2.2, 0.75],
    extra: `float rad = length(g - vec2(0.0, -1.0)); float a = atan(g.x, g.y + 1.0);
      float l = hatch(vec2(a * 9.0, rad * 0.3), uPixel * vDepth * 0.9);
      col = mix(col, INK, aastep(0.45, l * 0.75 + smoothstep(5.0, 17.0, rad) * 0.55 + (cloud(g * 0.05) - 0.5) * 1.1));
      col = mix(col, INK, aastep(0.5, l * 0.5 + 1.0 - smoothstep(0.0, 0.9, g.y + 0.6)));`,
  });
  world.add(floor);
  const he = new Pilgrim({
    hair: "wind",
    cape: true,
    color: 0x55482c,
    light: [-0.75, 0.4, 0.4],
    axis: [0.9, 0.4, 0.2],
    turn: 0.1,
    feather: 0.5,
  }).size(1.75);
  he.rotation.y = Math.PI - 0.15;
  he.position.set(0.15, 0, 3);
  world.add(he);
  scene.add(world);
  const wind = strokes(60, {
    box: [11, 9, 3],
    dir: [0.2, 1],
    radial: true,
    length: [0.5, 2],
    width: 0.03,
    speed: 0.3,
    pop: 0,
    color: INK,
  });
  wind.position.set(0, 5.4, 1.2);
  world.add(wind);
  const page = quad(0, 0, 0, 0);
  return {
    views: [{ scene, panel: () => ({ corners: page, popAbove: 100 }), paper: PAPER }],
    update(f) {
      sky.userData.follow(f);
      const [top, bottom] = f.narrow ? [-2, -16.6] : [-3, -25.2];
      const x = f.W * 0.43;
      quad(-x, x, top, bottom, f.narrow ? 5 : 13).forEach((v, i) => page[i].copy(v));
      const k = clamp((top - f.y) / (top - bottom));
      // The world is far behind the frame: it only follows the page part of the way.
      world.position.set(
        0,
        f.y - (f.narrow ? 4.4 : 4.1) + 1.4 * (k - 0.5) - (1 - ease(k * 2.4)) * 3.2,
        -5 + 4 * k,
      );
      world.scale.setScalar(f.narrow ? 0.8 : 1);
      world.rotation.x = 0.02;
      stone.userData.beat.value = 0.5 + 0.5 * Math.sin(f.time * 2.2);
      he.update(f.time);
      wind.userData.update(f.dt);
    },
  };
}

// --- 5. the hand --------------------------------------------------------------------------------
const GRAIN = /* glsl */ `
uniform vec3 uTouch;
vec3 wall(vec2 p, float zoom) {
  vec2 d = p - uTouch.xy; float r = length(d);
  float wave = sin(r * 5.0 - uTime * 7.0) * exp(-r * 0.55) * uTouch.z;
  p += normalize(d + 1e-4) * wave * 0.42;
  p.x += p.y * -0.24;
  p *= zoom;
  vec2 w = vec2(p.x * 0.055 + (cloud(vec2(p.x * 0.03, p.y * 0.022)) - 0.5) * 0.16, p.y * 0.006);
  float a = texture(tLines, w + vec2(0.0, floor(uTime * 8.0) * 0.0006)).r;
  float gap = cloud(vec2(p.x * 0.35, p.y * 0.075 + 0.3));
  float weight = 0.06 + 0.16 * pow(cloud(vec2(floor(p.x * 0.88) * 0.13, 0.4)), 2.0);
  float l = aastep(1.0 - weight - 0.06, a - smoothstep(0.5, 0.7, gap) * 0.14);
  return mix(uColor, INK, max(l, aastep(0.72, abs(wave) * 1.4 + cloud(p * 0.3) * 0.35)));
}`;
function hand(story: Story): Section {
  const scene = new THREE.Scene();
  const touch = { value: new THREE.Vector3(0, 0, 0) };
  const wall = backdrop(`col = wall(s, 1.0);`, { uTouch: touch }, GRAIN);
  wall.material.uniforms.uColor.value.set(WINE);
  scene.add(wall);
  const m = model(
    "handReach",
    skinMaterial({
      color: 0x8d8078,
      axis: [1, 0.35, 0.3],
      light: [-0.35, 0.75, 0.55],
      turn: 0.22,
      feather: 0.55,
      burn: 3,
    }),
  );
  scene.add(m);
  const close = new THREE.Scene();
  const detail = backdrop(`col = wall(s * vec2(1.0, 0.75) - vec2(3.0, 0.0), 1.7);`, { uTouch: touch }, GRAIN);
  detail.material.uniforms.uColor.value.set(WINE);
  close.add(detail);
  const lens = new THREE.PerspectiveCamera(32, 1, 0.1, 400);
  lens.position.z = DISTANCE;
  const at = new THREE.Vector2(5, 0);
  const page = quad(0, 0, 0, 0);
  return {
    views: [
      { scene, panel: () => ({ corners: page, popAbove: 100 }), paper: PAPER },
      {
        scene: close,
        camera: lens,
        panel: () => null,
        paper: null,
        visible: () => !narrow,
        inset: () => ({ x: -W * 0.32, y: -8.75, w: W * 0.305, h: 2.9 }),
      },
    ],
    update(f) {
      ({ W, narrow } = f);
      wall.userData.follow(f);
      const x = f.W * 0.56;
      quad(-x, x, -0.4, -14.6).forEach((v, i) => page[i].copy(v));
      page[1].y += 0.1;
      // At rest the hand waits by the right edge; held, it follows the pointer onto the wall.
      const rest = f.narrow ? [f.W * 0.02, 0.4] : [f.W * 0.17, -0.2];
      const go = story.hold;
      const [px, py] = [f.pointer.x + 0.2, f.pointer.y - f.y];
      const k = 1 - Math.exp(-f.dt * 5);
      at.x += (rest[0] + (px - rest[0]) * go - at.x) * k;
      at.y += (rest[1] + (py - rest[1]) * go - at.y) * k;
      const size = f.narrow ? 13 : 19;
      m.scale.setScalar(size);
      m.material.uniforms.uScale.value = size;
      m.position.set(at.x + size * 0.17, f.y + at.y + Math.sin(f.time * 1.2) * 0.08, 1);
      m.rotation.set(0.55 + at.y * 0.03, 0.12, -0.22 + at.y * 0.05 + Math.sin(f.time * 0.9) * 0.02);
      touch.value.set(at.x - 0.1, at.y - 0.3, 0.12 + go * 0.9);
    },
  };
}

// --- 6. stepping through ------------------------------------------------------------------------
function hallColumns(
  o: Parameters<typeof column>[0],
  rows: number,
  gap: number,
  height: number,
  half: number,
) {
  const g = new THREE.Group();
  const geometry = columnGeometry(16);
  for (let i = 0; i < rows; i++)
    for (const s of [-1, 1])
      for (const wide of [0, 1]) {
        const c = column(o, geometry);
        c.scale.setScalar(height);
        c.position.set(s * (half + wide * half * 0.85), 0, 2 - i * gap);
        g.add(c);
      }
  setScale(g);
  return g;
}
function gate(): Section {
  const temple = new THREE.Scene();
  const back = backdrop(
    `float l = hatch(s, u0); col = mix(PAPER, INK, aastep(0.35, l * 0.7 + smoothstep(2.4, 0.0, abs(s.x)) * 1.2 - 0.25));`,
  );
  temple.add(back);
  const cols = hallColumns({ turn: 0.22, feather: 0.85, light: [-0.5, 0.2, 0.8] }, 4, 6.5, 14.5, 4.6);
  temple.add(cols);
  const floor = ground({ tile: [2.4, 2.4], lines: 0.9 });
  temple.add(floor);
  const inside = new THREE.Scene();
  const red = backdrop(`col = disc(s / 4.0, uColor, 0.4);`, {}, DISC);
  red.material.uniforms.uColor.value.set(RED);
  inside.add(red);
  const he = new Pilgrim({ hair: "wind", cape: true, color: INK, light: [0, 1, 0], turn: 5 }).size(4.6);
  he.rotation.y = Math.PI;
  inside.add(he);
  const cells = quad(0, 0, 0, 0);
  const ring = quad(0, 0, 0, 0);
  const circle = { x: 0, y: -8.1, r: 4, keep: true };
  const hole = { x: 0, y: -8.1, r: 4.65, keep: false };
  const cross = { value: 0.55 };
  return {
    views: [
      {
        scene: temple,
        panel: () => ({ corners: cells, circle: hole, cross: cross.value, popAbove: 100 }),
        paper: PAPER,
      },
      { scene: inside, panel: () => ({ corners: ring, circle, popAbove: 100, line: 1.5 }), paper: null },
    ],
    update(f) {
      back.userData.follow(f);
      red.userData.follow(f);
      const cy = f.narrow ? -4.2 : -8.1;
      const r = f.narrow ? f.W * 0.36 : 4;
      circle.y = hole.y = cy;
      circle.r = r;
      hole.r = r * 1.16;
      cross.value = f.narrow ? 0.26 : 0.55;
      const [x, y] = f.narrow ? [f.W * 0.45, f.W * 0.46] : [f.W * 0.36, 5.8];
      quad(-x, x, cy + y, cy - y).forEach((v, i) => cells[i].copy(v));
      quad(-r * 1.2, r * 1.2, cy + r * 1.2, cy - r * 1.2).forEach((v, i) => ring[i].copy(v));
      const s = f.narrow ? 0.46 : 1;
      cols.scale.setScalar(s);
      cols.position.y = floor.position.y = cy - (f.narrow ? 2 : 4.9) + (f.y - cy) * 0.12;
      he.position.set(0, cy - (f.narrow ? 6.2 : 8.6) + (f.y - cy) * 0.1, 0);
      const h = f.narrow ? 4 : 5.6;
      if (he.scale.x !== h) he.size(h);
      he.update(f.time);
    },
  };
}

// --- 7. the dark --------------------------------------------------------------------------------
function dark(): Section {
  const scene = new THREE.Scene();
  const tall = { value: 19 };
  const sheet = backdrop(
    `float d = clamp((-q.y) / uTall, 0.0, 1.2);
     float l = hatch(vec2(s.x, q.y), u0 * 1.1);
     float mass = (cloud(vec2(s.x * 0.05, q.y * 0.045)) - 0.5) * 1.5 + (cloud(vec2(s.x * 0.17, q.y * 0.05 + 0.4)) - 0.5) * 0.8;
     float v = d * 3.1 - 1.15 + mass;
     col = mix(PAPER, INK, max(aastep(0.0, v + l * 0.85 - 0.3), aastep(1.05, v)));`,
    { uTall: tall },
    "uniform float uTall;",
  );
  scene.add(sheet);
  return {
    views: [{ scene, panel: () => null, paper: PAPER }],
    update(f) {
      tall.value = f.narrow ? 14 : 18;
      sheet.userData.follow(f);
    },
  };
}

// --- 8. the hall --------------------------------------------------------------------------------
/** Wide eyes, painted flat. uWide opens them, uLook moves the irises, uTint dyes them. */
const EYES = /* glsl */ `
uniform float uWide, uTint, uHair, uAspect; uniform vec2 uLook;
float eye(vec2 p, float m, inout vec3 col, inout float dark) {
  p.x *= m;
  float hu = 0.17 + 0.09 * uWide, hl = 0.1 + 0.06 * uWide, w = 0.42;
  float k = clamp(1.0 - pow(abs(p.x) / w, 2.0), 0.0, 1.0);
  float slant = p.x * 0.1;
  float up = hu * pow(k, 0.62) + slant, lo = -hl * pow(k, 0.8) + slant;
  float wob = (cloud(p * 0.9 + hash1(uStep)) - 0.5) * 0.03;
  float open = min(up - p.y, p.y - lo);
  if (abs(p.x) < w && open + wob * 0.4 > 0.0) {
    vec2 g = p - vec2(uLook.x * m, uLook.y) * vec2(0.13, 0.06) - vec2(0.0, 0.015);
    float r = length(g); float ir = 0.165;
    col = PAPER;
    if (r < ir) {
      vec3 iris = mix(vec3(0.5, 0.43, 0.32), uDye, uTint);
      float ray = cloud(vec2(atan(g.y, g.x) * 1.2, r * 1.2));
      col = r > ir - 0.018 ? INK : mix(iris, INK, step(0.6, ray + smoothstep(0.09, ir, r) * 0.12));
    }
    if (r < 0.072) col = INK;
    if (length(g - vec2(-0.05 * m, 0.055)) < 0.028 + 0.015 * uWide) col = PAPER;
    if (p.y > up - 0.055 && r > 0.03) col = mix(col, INK, step(0.47, cloud(vec2(p.x * 2.4, p.y * 0.4)) + (p.y - up) * 5.0 + 0.2));
    dark = -1.0;
  }
  // Lashes, the fold above, bags below.
  float lid = abs(p.y - up); if (lid < 0.034 + wob + 0.018 * k && abs(p.x) < w + 0.03) col = INK;
  if (abs(p.y - lo) < 0.011 + wob * 0.5 && abs(p.x) < w) col = INK;
  float fold = abs(p.y - up - 0.085 - 0.03 * uWide + p.x * p.x * 0.25); if (fold < 0.012 + wob && p.x > -0.34 && p.x < 0.4) col = INK;
  for (int i = 0; i < 3; i++) { float fi = float(i); float b = p.y - lo + 0.075 + fi * 0.055 - p.x * p.x * 0.3; if (abs(b) < 0.0065 + wob * 0.4 && abs(p.x + 0.05 * fi) < 0.33 - fi * 0.05 && cloud(vec2(p.x * 2.0, fi * 0.3)) > 0.46) col = INK; }
  // Brow.
  float by = 0.36 + 0.07 * uWide - 0.16 * pow(p.x - 0.1, 2.0) + 0.06 * p.x;
  float bt = 0.075 * smoothstep(0.6, 0.1, abs(p.x + 0.02)) + (cloud(vec2(p.x * 5.0, p.y * 1.2)) - 0.5) * 0.09;
  if (abs(p.y - by) < bt && abs(p.x) < 0.56) col = INK;
  return smoothstep(0.95, 0.1, length((p - vec2(0.0, 0.05)) * vec2(1.0, 1.35)));
}
vec3 face(vec2 p, float unit) {
  float dark = 0.0; vec3 col = PAPER; vec3 none = vec3(-1.0);
  float l = hatch(vec2(p.x + p.y * 0.04, p.y), unit);
  float a = 0.0, b = 0.0;
  float shade = 0.62 * smoothstep(0.1, 0.75, abs(p.x) - 0.0) * smoothstep(0.7, 0.15, abs(p.x));
  vec3 eyesCol = none; float d1 = 0.0;
  shade = 0.0;
  vec3 c1 = none; a = eye(p - vec2(-0.8, 0.0), -1.0, c1, d1);
  vec3 c2 = none; b = eye(p - vec2(0.8, 0.0), 1.0, c2, d1);
  shade = max(a, b) * 0.5 + smoothstep(0.35, 1.0, p.y) * 0.4 + smoothstep(1.0, 1.75, p.x) * 0.55 + smoothstep(-1.15, -1.75, p.x) * 0.55;
  shade += smoothstep(0.24, 0.06, abs(p.x - 0.2 + p.y * 0.05)) * 0.36 * smoothstep(0.5, -0.4, p.y);
  float dots = cloud(p * 1.7) - 0.5;
  col = mix(PAPER, INK, aastep(0.42, shade * 0.72 + l * 0.36 + dots * 0.45));
  // The bridge of the nose and the frown.
  float n = min(abs(p.x + 0.13 + 0.05 * sin(p.y * 5.0)), abs(p.x - 0.13 - 0.04 * sin(p.y * 4.0 + 1.0)));
  if (n < 0.022 * step(0.55, cloud(vec2(p.x * 0.4 + 0.3, p.y * 0.7)))) col = INK;
  if (c1.x >= 0.0) col = c1; if (c2.x >= 0.0) col = c2;
  float side = abs(p.x) + sin(p.y * 2.5 + sign(p.x)) * 0.06;
  if (uHair > 0.5 && side > 1.62) { col = mix(INK, PAPER, step(0.965, sin(side * 60.0 + p.y * 7.0) * 0.5 + 0.5) * step(0.5, cloud(vec2(side * 3.0, p.y * 0.4)))); }
  return col;
}`;
function eyes(o: { tint: { value: number }; wide: { value: number }; hair: boolean }) {
  const scene = new THREE.Scene();
  const look = { value: new THREE.Vector2() };
  const scale = { value: 0.3 };
  const sheet = backdrop(
    `col = face(s * uZoom + vec2(0.0, 0.08), u0 * uZoom * 1.1);`,
    {
      uTint: o.tint,
      uWide: o.wide,
      uHair: { value: o.hair ? 1 : 0 },
      uLook: look,
      uZoom: scale,
      uAspect: { value: 1 },
    },
    `uniform float uZoom; ${EYES}`,
  );
  scene.add(sheet);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 400);
  camera.position.z = DISTANCE;
  return {
    scene,
    camera,
    /** aspect of the panel; half = how much of the face shows across, in face units. */
    tick(f: Frame, aspect: number, half: number) {
      scale.value = half / ((H / 2) * aspect);
      const drift = Math.sin(f.time * 0.7) > 0.75 ? 0.4 : 0;
      look.value.x += (clamp((f.pointer.x / f.W) * 2, -1, 1) + drift - look.value.x) * 0.08;
      look.value.y += (clamp((f.pointer.y - f.y) / 5, -1, 1) - look.value.y) * 0.08;
    },
  };
}

function hall(): Section {
  const scene = new THREE.Scene();
  const inkRed = {
    color: RED,
    turn: 0.28,
    feather: 0.8,
    light: [0.05, 0.25, 0.9] as [number, number, number],
    burn: 9,
  };
  // Everything sinks into black near the top and at the sides.
  const fade = { value: new THREE.Vector2(0, 1) };
  const back = backdrop(
    `float l = hatch(vec2(s.x, q.y), u0);
     float up = smoothstep(uFade.x - 6.5, uFade.x, q.y);
     float glow = length((s - vec2(0.0, uFade.y)) * vec2(1.0, 0.5));
     col = mix(uColor, INK, aastep(0.5, up * 1.5 - 0.1 + smoothstep(1.6, 5.4, glow) * 1.1 + l * 0.42 + (cloud(vec2(s.x * 0.12, q.y * 0.03)) - 0.5) * 0.6));`,
    { uFade: fade },
    "uniform vec2 uFade;",
  );
  back.material.uniforms.uColor.value.set(RED);
  scene.add(back);
  const world = new THREE.Group();
  const cols = hallColumns(
    {
      ...inkRed,
      head: "uniform vec2 uFade;",
      uniforms: { uFade: fade },
      paint: "shade += smoothstep(uFade.x - 6.0, uFade.x + 0.5, vW.y) * 1.6;",
    },
    5,
    7,
    17,
    4.5,
  );
  world.add(cols);
  const floor = ground({
    color: RED,
    tile: [2.3, 2.5],
    lines: 1,
    size: [60, 60],
    extra: `float far = hatch(vec2(g.x * 0.6 + g.y, g.x * 0.3), uPixel * vDepth);
      col = mix(col, INK, aastep(0.5, far * 0.5 + smoothstep(3.5, 9.0, abs(g.x)) * 1.1 + smoothstep(1.5, 8.0, g.y) * 1.5 + (cloud(g * 0.09) - 0.5) * 0.9));`,
  });
  world.add(floor);
  const table = new THREE.Group();
  [0, 1].forEach((i) => {
    const b = mesh(wornBox(3.4 - i * 0.7, 0.28, 1.6, 0.04, i), stoneInk(inkRed));
    b.position.y = 0.2 + i * 0.36;
    table.add(b);
  });
  INKS.forEach((k, i) => {
    const b = bottle(k.hex, { turn: 0.0 });
    b.scale.setScalar(0.42);
    setScale(b);
    b.position.set((i - 1) * 0.62, 0.72, 0);
    table.add(b);
  });
  table.position.set(1.2, 0, -26);
  world.add(table);
  scene.add(world);
  const he = new Pilgrim({
    hair: "calm",
    wear: "poncho",
    arms: "side",
    light: [0.2, 0.3, 0.8],
    axis: [1, 0.05, 0],
    turn: 0.2,
    feather: 0.55,
    period: 1.1,
  }).size(6);
  he.rotation.y = Math.PI;
  scene.add(he);
  const wide = { value: 0.1 };
  const look = eyes({ tint: { value: 0 }, wide, hair: false });
  const foot = closeFoot(RED, "hall");
  const page = quad(0, 0, 0, 0);
  return {
    views: [
      { scene, panel: () => ({ corners: page, popAbove: 100 }), paper: PAPER },
      {
        ...look,
        panel: () => null,
        paper: null,
        inset: () =>
          narrow
            ? { x: 0, y: -15.2, w: W * 0.84, h: W * 0.34 }
            : { x: W * 0.02, y: -15.1, w: W * 0.605, h: 3.55 },
      },
      {
        ...foot,
        panel: () => null,
        paper: null,
        inset: () =>
          narrow
            ? { x: W * 0.12, y: -26.4, w: W * 0.6, h: W * 0.44 }
            : { x: W * 0.045, y: -31.9, w: W * 0.37, h: 2.3 },
      },
    ],
    update(f) {
      ({ W, narrow } = f);
      const [end, start] = f.narrow ? [-26.6, -6] : [-31.2, -6];
      const x = f.W * 0.6;
      quad(-x, x, 3, end).forEach((v, i) => page[i].copy(v));
      page[2].y -= 0.25;
      back.userData.follow(f);
      const k = clamp((start - f.y) / (start - end));
      // Held in place while the page moves; the camera sinks from the capitals to the floor.
      const floorY = f.y - 12.5 + ease(k * 1.15) * 9.6;
      world.position.set(-0.9, floorY, -9 + k * 2);
      world.scale.setScalar(f.narrow ? 0.78 : 1);
      fade.value.set(Math.min(-2.5, f.y + 6.5 - (1 - k) * 2 + k * 3), floorY - f.y + 6);
      he.position.set(f.narrow ? -f.W * 0.24 : -f.W * 0.19, end - 5.6, 1.5);
      he.update(f.time * 0.6);
      wide.value = 0.1 + 0.1 * Math.sin(f.time);
      look.tick(f, f.narrow ? 0.84 / 0.34 : (f.W * 0.605) / 3.55, f.narrow ? 1.35 : 1.42);
      foot.tick(f);
    },
  };
}

// --- 9. three bottles ---------------------------------------------------------------------------
function choice(story: Story): Section {
  const scene = new THREE.Scene();
  const split = { value: -15.6 };
  const back = backdrop(
    `float l = hatch(vec2(s.x + (cloud(vec2(s.x * 0.03, q.y * 0.03)) - 0.5) * 0.7, q.y), u0 * 1.15);
     col = uColor;
     if (q.y < uSplit) {
       float d = (uSplit - q.y);
       float side = abs(s.x) / uHalf;
       float v = smoothstep(0.0, 1.4, d) * 0.55 + smoothstep(4.0, 10.0, d) * 0.5 + smoothstep(0.35, 1.0, side) * 0.5;
       col = mix(PAPER, INK, aastep(0.3, v * 0.9 + l * 0.6 - 0.25 + (cloud(vec2(s.x * 0.1, q.y * 0.03)) - 0.5) * 0.5));
       if (d < 0.5) col = mix(PAPER, INK, step(0.35, abs(fract(d * 6.0) - 0.5)) * step(0.4, fract(s.x * 7.0 + floor(d * 6.0) * 0.37)));
     }`,
    { uSplit: split, uHalf: { value: 8 } },
    "uniform float uSplit, uHalf;",
  );
  back.material.uniforms.uColor.value.set(RED);
  scene.add(back);
  // The dune they stand on spills out past the frame.
  const dune = new THREE.PlaneGeometry(46, 16, 110, 34);
  dune.rotateX(-Math.PI / 2);
  const p = dune.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const [x, z] = [p.getX(i), p.getZ(i)];
    const out = clamp((Math.abs(x) - 2.6) / 5);
    p.setY(
      i,
      out *
        (0.9 + Math.sin(x * 0.9 + z * 0.4) * 0.45 + Math.sin(x * 0.45 - z * 0.7) * 0.5) *
        clamp((2 - z) / 5) +
        (z > 2 ? -(z - 2) * 0.5 : 0),
    );
  }
  dune.computeVertexNormals();
  const sand = mesh(
    dune,
    stoneInk({ axis: [0.12, 1, 0.55], turn: 0.5, feather: 0.55, light: [0.1, 0.92, 0.35], pop: 1 }),
  );
  scene.add(sand);
  const he = new Pilgrim({
    hair: "calm",
    wear: "poncho",
    arms: "side",
    train: 0.35,
    light: [-0.35, 0.3, 0.85],
    axis: [1, 0.25, 0.2],
    turn: 0.32,
    feather: 0.6,
  }).size(3.15);
  scene.add(he);
  const plinth = new THREE.Group();
  const drum = columnGeometry(18);
  const stone = stoneInk({ axis: [0, 1, 0], turn: 0.1, feather: 0.6, pop: 1, light: [-0.75, 0.3, 0.55] });
  const shaft = mesh(new THREE.CylinderGeometry(0.72, 0.78, 2.1, 48, 8), stone);
  shaft.position.y = 1.05;
  const top = mesh(wornBox(3.0, 0.38, 1.7, 0.05, 2), stone);
  top.position.y = 2.25;
  const rim = mesh(new THREE.CylinderGeometry(1.0, 0.76, 0.24, 48), stone);
  rim.position.y = 1.98;
  plinth.add(shaft, top, rim);
  drum.dispose();
  const small = INKS.map((k, i) => {
    const b = bottle(k.hex, { pop: 1 });
    b.scale.setScalar(0.42);
    setScale(b);
    b.position.set((i - 1) * 0.55, 2.42, 0.1);
    plinth.add(b);
    return b;
  });
  scene.add(plinth);
  // The same three, close.
  const shelf = mesh(
    wornBox(1, 0.5, 4, 0.02, 3),
    stoneInk({ axis: [0.05, 1, 0], turn: 0.42, feather: 0.5, light: [0, 0.9, 0.42] }),
  );
  scene.add(shelf);
  const big = INKS.map((k) => {
    const b = bottle(k.hex, { turn: 0.02, feather: 0.4 });
    scene.add(b);
    return b;
  });
  const lift = [0, 0, 0];
  const page = quad(0, 0, 0, 0);
  let at: number[] = [];
  let size = 1.55;
  let floorY = -25.2;
  return {
    views: [{ scene, panel: () => ({ corners: page }), paper: PAPER }],
    pick(f) {
      if (f.pointer.y > floorY + 5.6 || f.pointer.y < floorY - 0.6) return -1;
      const i = at.findIndex((x) => Math.abs(f.pointer.x - x) < size * 0.72);
      return i;
    },
    update(f) {
      const n = f.narrow;
      const wideFrame = f.W * 0.41;
      split.value = n ? -13.6 : -15.4;
      back.material.uniforms.uHalf.value = f.W / 2;
      back.userData.follow(f);
      // One tall panel: its upper half is framed, below the shelf's wall runs off the page.
      const open = ease(clamp((split.value + 6 - f.y) / 5));
      const x = wideFrame + open * f.W * 0.14;
      quad(-x, x, n ? -3.4 : -5.3, -40).forEach((v, i) => page[i].copy(v));
      const y0 = n ? -11.8 : -14.0;
      sand.position.y = y0;
      sand.position.z = 0;
      he.position.set(n ? -1.2 : -1.35, y0, 0);
      he.rotation.y = 0.12 + Math.sin(f.time * 0.4) * 0.03;
      plinth.position.set(n ? 1.0 : 1.15, y0, 0.6);
      he.update(f.time * 0.5);
      small.forEach((b, i) => (b.position.y = 2.42 + Math.max(0, Math.sin(f.time * 2 + i * 1.3)) * 0.02));
      size = n ? 1.22 : 1.62;
      // Held back against the page, so they linger.
      const base = n ? -22.4 : -24.6;
      floorY = base + (f.y - (base + 3.5)) * 0.32;
      const gap = n ? f.W * 0.29 : f.W * 0.165;
      const shift = n ? 0 : -f.W * 0.02;
      shelf.scale.set(f.W * (n ? 1.1 : 0.94), 1, 1);
      shelf.position.set(shift, floorY - 0.3, 0);
      at = [shift - gap, shift, shift + gap];
      big.forEach((b, i) => {
        const on = story.hovered === i || (story.hovered < 0 && story.chosen === i);
        lift[i] += ((on ? 1 : 0) - lift[i]) * (1 - Math.exp(-f.dt * 6));
        b.position.set(at[i], floorY + lift[i] * (0.55 + Math.sin(f.time * 2.2) * 0.08), 0.7);
        b.rotation.set(0, f.time * 0.5 * lift[i] + 0.2, lift[i] * Math.sin(f.time * 1.4) * 0.06);
        if (b.scale.x !== size) {
          b.scale.setScalar(size);
          setScale(b);
        }
      });
    },
  };
}

// --- 10. the pour -------------------------------------------------------------------------------
function pour(story: Story): Section {
  const scene = new THREE.Scene();
  const red = backdrop(`col = uColor;`);
  red.material.uniforms.uColor.value.set(RED);
  scene.add(red);
  const level = { value: 0.5 };
  const b = bottle(null, { period: 1 }, level);
  const holder = new THREE.Group();
  holder.add(b);
  b.scale.setScalar(1.75);
  b.userData.cap.visible = false;
  const grip = model("handGrip", skinMaterial({ light: [-0.4, 0.7, 0.55], turn: 0.12, axis: [0.3, 1, 0.3] }));
  grip.scale.setScalar(19);
  grip.rotation.set(-1.75, 0.15, 2.95);
  grip.position.set(-1.55, 2.9, 0.85);
  // The wrist gives a little, so the arm comes in from the side.
  const wrist = new THREE.Group();
  wrist.position.copy(grip.position);
  wrist.rotation.z = 0.5;
  grip.position.set(0, 0, 0);
  wrist.add(grip);
  holder.add(wrist);
  scene.add(holder);
  const full = { value: 0 };
  const cup = glass(full);
  cup.scale.setScalar(2.05);
  setScale(cup);
  scene.add(cup);
  const flow = { value: 0 };
  const stream = mesh(
    new THREE.PlaneGeometry(1, 1, 1, 24),
    painted(
      `float w = 0.5 - 0.16 * sin(vUv.y * 9.0 + uTime * 14.0) - (1.0 - vUv.y) * 0.12; float x = abs(vUv.x - 0.5);
       if (x > w * 0.5 || vUv.y < 1.0 - uFlow * 1.05) discard;
       col = x > w * 0.5 - 0.09 ? INK : uDye; if (abs(vUv.x - 0.42) < 0.05 && cloud(vec2(0.2, vUv.y * 0.7 + uTime)) > 0.5) col = PAPER;`,
      { head: "uniform float uFlow;", uniforms: { uFlow: flow } },
    ),
  );
  scene.add(stream);
  // One enormous column, seen from its lip down.
  const pillar = new THREE.Group();
  const cut = stoneInk({ axis: [1, 0, 0.4], turn: 0.02, feather: 0.6, light: [-0.7, 0.32, 0.6] });
  const tier = (r: number, h: number, y: number, r2 = r) => {
    const m = mesh(new THREE.CylinderGeometry(r, r2, h, 120, 6), cut);
    m.position.y = y - h / 2;
    pillar.add(m);
  };
  tier(8.6, 1.5, 0);
  tier(8.2, 3.6, -1.7, 6.4);
  tier(6.2, 1.5, -5.4);
  tier(5.7, 0.8, -7.0, 5.5);
  const flutes = columnGeometry(20);
  const shaft = mesh(
    flutes,
    stoneInk({
      axis: [1, 0, 0.4],
      turn: 0.12,
      feather: 0.9,
      occlusion: 0.35,
      light: [-0.35, 0.3, 0.9],
      finish: "if (vP.y > 0.857) discard;",
    }),
  );
  shaft.scale.set(58, 26, 58);
  shaft.position.y = -30.1;
  setScale(shaft);
  pillar.add(shaft);
  scene.add(pillar);
  const dye = { value: 0 };
  const he = new Pilgrim({
    hair: "calm",
    wear: "poncho",
    arms: "drink",
    dye,
    light: [-0.55, 0.4, 0.75],
    axis: [1, 0.06, 0.1],
    turn: 0.18,
    feather: 0.55,
  }).size(6.1);
  scene.add(he);
  // The arm that lifts the glass.
  const arm = new THREE.Group();
  const fist = model("handGrip", skinMaterial({ light: [-0.5, 0.5, 0.7], axis: [0.2, 1, 0.3] }));
  // The forearm drops back under the mantle.
  fist.rotation.set(0, 2.35, 0.45, "ZYX");
  arm.add(fist);
  // A sleeve over the end of the forearm: it widens until it is lost in the mantle.
  const sleeve = mesh(
    new THREE.CylinderGeometry(0.05, 0.1, 0.24, 32, 8, true).rotateZ(Math.PI / 2).translate(0.27, -0.005, 0),
    ink({
      color: TAN,
      axis: [0.2, 1, 0.3],
      turn: 0.2,
      feather: 0.5,
      light: [-0.55, 0.4, 0.75],
      head: "uniform float uDyed;",
      // The arm is lifted, so the sleeve takes the colour by its length, from the mantle to the cuff.
      paint:
        "base = mix(base, uDye, smoothstep(-0.05, 0.05, uDyed - 1.1 - vUv.y * 0.3 + (cloud(vP.xy * 2.0) - 0.5) * 0.3));",
      finish: "if (abs(vUv.y - 0.86) < 0.045) col = INK;",
      uniforms: { uDyed: dye },
    }),
  );
  (sleeve.material as THREE.Material).side = THREE.DoubleSide;
  fist.add(sleeve);
  const mini = glass({ value: 0.75 });
  mini.scale.setScalar(0.07);
  mini.position.y = -0.075;
  arm.add(mini);
  hold(fist, mini.position, 0.98);
  he.add(arm);
  setScale(he);
  const ledge = mesh(
    wornBox(40, 1.6, 6, 0.01, 1),
    stoneInk({ axis: [1, 0, 0], turn: 0.5, feather: 0.8, light: [0, 0.75, 0.6], pop: 0 }),
  );
  scene.add(ledge);
  // The same sip from the side.
  const sideScene = new THREE.Scene();
  const sideBack = backdrop(
    `float l = hatch(s, u0); col = mix(uColor, INK, aastep(0.62, l * 0.5 + smoothstep(2.0, -5.5, s.y) * 1.0));`,
  );
  sideBack.material.uniforms.uColor.value.set(RED);
  sideScene.add(sideBack);
  const side = bust({ scale: 9, light: [0.5, 0.35, 0.75] });
  side.rotation.y = Math.PI / 2;
  sideScene.add(side);
  const sideArm = new THREE.Group();
  const sideFist = model("handGrip", skinMaterial({ light: [0.4, 0.5, 0.7] }));
  sideFist.rotation.set(0, Math.PI, 0.6, "ZYX");
  const sideCup = glass({ value: 0.8 });
  sideCup.scale.setScalar(0.6);
  sideCup.position.y = -0.65;
  hold(sideFist, sideCup.position, 9);
  sideArm.add(sideFist, sideCup);
  sideScene.add(sideArm);
  setScale(sideArm);
  const sideCam = new THREE.PerspectiveCamera(22, 1, 0.1, 300);
  sideCam.position.set(0.9, 0, 15);
  const drops = droplets(70);
  scene.add(drops.mesh);
  const page = quad(0, 0, 0, 0);
  let tip = 0;
  return {
    views: [
      { scene, panel: () => ({ corners: page, popAbove: 100 }), paper: INK },
      {
        scene: sideScene,
        camera: sideCam,
        panel: () => null,
        paper: null,
        inset: () =>
          narrow
            ? { x: W * 0.2, y: -25.4, w: W * 0.56, h: W * 0.34 }
            : { x: W * 0.285, y: -30.3, w: W * 0.31, h: 2.6 },
      },
    ],
    update(f) {
      ({ W, narrow } = f);
      const n = f.narrow;
      red.userData.follow(f);
      sideBack.position.set(0, 0, -90);
      sideBack.material.uniforms.uY.value = 0;
      const x = f.W * (n ? 0.45 : 0.405);
      quad(-x, x, n ? -2.4 : -3, n ? -39.6 : -40.6).forEach((v, i) => page[i].copy(v));
      page[1].x += 0.1;
      // Pouring: hold to tip the bottle; what has been poured stays poured.
      const near = clamp(1 - Math.abs(f.y - (n ? -9 : -11)) / 9);
      tip += (story.hold * near - tip) * (1 - Math.exp(-f.dt * 4));
      flow.value = clamp((tip - 0.35) * 2.2);
      if (flow.value > 0.6) story.poured = clamp(story.poured + f.dt * 0.35);
      full.value = Math.max(0.12, story.poured, ease(clamp((-f.y - (n ? 12 : 14)) / 4)) * 0.75);
      const glassX = n ? 0.2 : f.W * 0.03;
      const glassY = n ? -14.6 : -15.9;
      const lean = -0.98 - tip * 0.75;
      holder.rotation.z = lean;
      const mouth = 2.82 * 1.75;
      const mx = glassX - 0.2 - (1 - tip) * 0.5;
      const my = glassY + 6.2 + (1 - tip) * 1.5 + Math.sin(f.time * 1.3) * 0.05;
      holder.position.set(mx + Math.sin(lean) * mouth, my - Math.cos(lean) * mouth, 0);
      if (n) holder.position.x += 0.5;
      b.userData.body.material.uniforms.uTilt.value.set(Math.sin(lean), Math.cos(lean), 0);
      level.value = 0.25 - story.poured * 0.35 - tip * 0.25;
      if (holder.userData.sized !== 1) {
        setScale(holder);
        holder.userData.sized = 1;
      }
      cup.position.set(glassX, glassY, 0);
      const surface = glassY + 2.05 * (1.6 + 0.8 * Math.sqrt(full.value));
      stream.scale.set(0.42, Math.max(0.1, my - surface + 0.2), 1);
      stream.position.set(glassX - 0.05, (my + surface) / 2 + 0.05, 0.3);
      stream.visible = flow.value > 0.01;
      pillar.position.set(n ? -2.6 : -f.W * 0.24, glassY - 0.02, -8.7);
      pillar.scale.setScalar(n ? 0.95 : 1);
      ledge.position.set(0, n ? -38.8 : -40.3, 0);
      // The sip follows the page.
      const heY = n ? -32.6 : -33.4;
      const sip = ease(clamp((heY + 7 - f.y) / 3.4)) * (1 - ease(clamp((heY + 1.8 - f.y) / 2.4)));
      const footY = n ? -40.6 : -42.6;
      he.position.set(n ? 0.1 : f.W * 0.015, footY, 0);
      const heScale = n ? 5.4 : 6.1;
      if (he.scale.x !== heScale) he.size(heScale);
      he.update(f.time * 0.4);
      he.head.rotation.x = -0.32 * sip + 0.06;
      arm.position.set(-0.02 + sip * 0.02, 1.2 + sip * 0.235, 0.36 - sip * 0.15);
      arm.rotation.set(-0.75 * sip, 0, 0);
      dye.value = -0.3 + 2.1 * ease(clamp((heY + 2.4 - f.y) / 8.5));
      side.position.set(-1.5, -0.1, 0);
      side.rotation.x = -0.2 * sip;
      sideArm.position.set(1.25 - sip * 0.55, -1.7 + sip * 1.05, 1.2);
      sideArm.rotation.z = sip * 0.7;
      drops.update(f, story.hold > 0.5 && near < 0.2, f.pointer.x, f.pointer.y);
    },
  };
}

/** Closes a gripping hand of this size round a glass standing at `foot`. */
function hold(hand: THREE.Object3D, foot: THREE.Vector3, size: number) {
  hand.scale.setScalar(size);
  hand.position
    .set(0.075 * size, 0, 0)
    .applyQuaternion(hand.quaternion)
    .add(foot);
  hand.position.y += 0.07 * size;
}
/** Splashes thrown from the pointer: ink on the page, black and dyed. */
function droplets(count: number) {
  const g = new THREE.SphereGeometry(1, 8, 6);
  const m = painted("col = vP.z > 0.3 && mod(uId, 2.0) < 3.0 ? uDye : uDye;", { pop: 0 });
  m.uniforms.uId.value = 505;
  const mesh2 = new THREE.InstancedMesh(g, m, count);
  g.setAttribute("aAo", new THREE.BufferAttribute(new Float32Array(g.getAttribute("position").count * 4), 4));
  mesh2.frustumCulled = false;
  const live = Array.from({ length: count }, () => ({
    p: new THREE.Vector3(0, 999, 0),
    v: new THREE.Vector3(),
    life: 0,
    s: 0,
  }));
  const o = new THREE.Object3D();
  let next = 0;
  let owed = 0;
  return {
    mesh: mesh2,
    update(f: Frame, on: boolean, x: number, y: number) {
      if (on) owed += f.dt * 40;
      for (; owed > 1; owed--) {
        const d = live[next++ % count];
        const a = Math.random() * Math.PI * 2;
        d.p.set(x, y, 0.5);
        d.v.set(Math.cos(a) * (1 + Math.random() * 3), 2 + Math.sin(a) * 2 + Math.random() * 3, 0);
        d.life = 1;
        d.s = 0.04 + Math.random() * 0.07;
      }
      live.forEach((d, i) => {
        d.life = Math.max(0, d.life - f.dt * 0.7);
        d.v.y -= f.dt * 5;
        d.p.addScaledVector(d.v, f.dt);
        o.position.copy(d.p);
        o.rotation.z = Math.atan2(d.v.y, d.v.x);
        const k = d.s * Math.min(1, d.life * 3);
        o.scale.set(k * 2.4, k, k);
        o.updateMatrix();
        mesh2.setMatrixAt(i, o.matrix);
      });
      mesh2.instanceMatrix.needsUpdate = true;
    },
  };
}

// --- 11. adrift ---------------------------------------------------------------------------------
function drift(story: Story): Section {
  const scene = new THREE.Scene();
  const run = { value: 0 };
  const beam = backdrop(
    `float side = sign(s.x + 0.2); float x = abs(s.x + 0.2 + sin(q.y * 0.35 + uTime * 0.2) * 0.35);
     float dir = q.y * 5.0 + side * s.x * 1.6 + uRun * 9.0;
     float bristle = cloud(vec2(x * 0.035 + side * 0.31, dir * 0.055)) * 1.0 + cloud(vec2(x * 0.09, dir * 0.16 + side * 0.2)) * 0.75;
     float w = uWidth * (1.0 + 0.45 * smoothstep(0.0, 4.0, abs(s.y - 0.5)) );
     float v = w - x + (bristle - 0.85) * uWidth * 1.15 * smoothstep(0.0, uWidth * 0.5, x);
     float top = smoothstep(-3.7, -4.7, q.y + (cloud(vec2(s.x * 0.3, 0.2)) - 0.5) * 0.8);
     float floorD = smoothstep(uEnd, uEnd + 0.9, q.y + (cloud(vec2(s.x * 0.45, 0.6)) - 0.5) * 1.1);
     col = mix(INK, PAPER, aastep(0.0, v) * step(0.5, top) * step(0.5, floorD));
     if (v > 0.1 && cloud(vec2(x * 0.03, dir * 0.3)) > 0.78 + 0.3 * smoothstep(uWidth, uWidth * 0.3, x)) col = INK;`,
    { uRun: run, uWidth: { value: 3 }, uEnd: { value: -18.6 } },
    "uniform float uRun, uWidth, uEnd;",
  );
  scene.add(beam);
  const he = floating();
  scene.add(he.group);
  const white = strokes(36, {
    box: [14, 13, 8],
    dir: [1, 0],
    swirl: true,
    length: [0.8, 3.4],
    width: 0.05,
    speed: 0.14,
    color: PAPER,
    pop: 0,
  });
  const black = strokes(16, {
    box: [6, 10, 6],
    dir: [1, 0],
    swirl: true,
    length: [0.8, 2.2],
    width: 0.05,
    speed: 0.2,
    pop: 0,
  });
  scene.add(white, black);
  const drops = droplets(80);
  scene.add(drops.mesh);
  const chips = [0, 1, 2, 3, 4, 5].map((i) => {
    const m = model((["stone0", "stone1", "stone2"] as const)[i % 3], stoneInk({ turn: 0.15 }));
    m.scale.setScalar(2 + (i % 3));
    setScale(m);
    scene.add(m);
    return m;
  });
  const tint = { value: 0 };
  const wide = { value: 0.3 };
  const look = eyes({ tint, wide, hair: true });
  let spin = 0;
  return {
    views: [
      { scene, panel: () => null, paper: INK },
      {
        ...look,
        panel: () => null,
        paper: null,
        inset: () => ({
          x: narrow ? 0 : W * 0.01,
          y: narrow ? -1.7 : -2.05,
          w: W * (narrow ? 0.94 : 0.82),
          h: narrow ? 3.0 : 4.1,
        }),
      },
    ],
    update(f) {
      ({ W, narrow } = f);
      const k = story.hold;
      const speed = 1 + k * 3.5;
      run.value += f.dt * 0.16 * speed;
      spin += f.dt * speed;
      beam.userData.follow(f);
      beam.material.uniforms.uWidth.value = f.narrow ? 1.35 : 3.1;
      beam.material.uniforms.uEnd.value = f.narrow ? -17 : -18.6;
      const y = f.narrow ? -10.6 : -11.6;
      const hold = (f.y - y) * 0.3;
      he.group.position.set(f.narrow ? -0.3 : -0.7, y + hold + Math.sin(spin * 0.9) * 0.18 + k * 1.1, 0);
      he.group.rotation.set(0, -Math.PI / 2 + 0.25 + Math.sin(spin * 0.35) * 0.25 + k * 0.4, 0);
      he.group.scale.setScalar(f.narrow ? 2.7 : 3.1);
      he.update(spin * 0.8, k);
      white.position.y = black.position.y = y + hold;
      white.scale.x = black.scale.x = f.narrow ? 0.5 : 1;
      white.userData.update(f.dt, speed);
      black.userData.update(f.dt, speed);
      chips.forEach((m, i) => {
        const a = spin * 0.25 + i * 1.7;
        const r = f.W * 0.27 + (i % 2) * 0.8;
        m.position.set(
          Math.cos(a) * r,
          y + hold + ((((i * 2.3 + spin * 0.5) % 12) + 12) % 12) - 6,
          Math.sin(a) * 3,
        );
        m.rotation.set(spin * 0.5 + i, spin * 0.3, 0);
        m.visible = k > 0.03;
        const s = (1.6 + (i % 3)) * k;
        m.scale.setScalar(Math.max(0.001, s));
      });
      tint.value = ease(clamp((1.5 - f.y) / 3.2));
      wide.value = 0.15 + tint.value * 0.85;
      look.tick(f, f.narrow ? (f.W * 0.94) / 3 : (f.W * 0.82) / 4.1, f.narrow ? 1.5 : 1.95);
      drops.update(f, k > 0.5, f.pointer.x, f.pointer.y);
    },
  };
}
/** Curled up, knees drawn in, hair and cape streaming. Faces +z, centred on the origin. */
function floating() {
  const group = new THREE.Group();
  const light: [number, number, number] = [-0.6, 0.6, 0.5];
  const cloths: Cloth[] = [];
  const dyed = (o = {}) =>
    ink({
      axis: [0.5, 1, 0.3],
      light,
      turn: 0.1,
      feather: 0.4,
      pop: 1,
      back: INK,
      paint: "if (!back) base = uDye;",
      ...o,
    });
  const tube = (pts: [number, number, number, number, number][], m: THREE.Material, sway = 0) => {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    const radius = (v: number, k: 3 | 4) => {
      const f = v * (pts.length - 1);
      const i = Math.min(pts.length - 2, Math.floor(f));
      const t = f - i;
      return pts[i][k] + (pts[i + 1][k] - pts[i][k]) * t * t * (3 - 2 * t);
    };
    const p = new THREE.Vector3();
    const tan = new THREE.Vector3();
    const x = new THREE.Vector3(1, 0, 0);
    const n = new THREE.Vector3();
    const cloth = new Cloth(
      m,
      (u, v, t, out) => {
        c.getPoint(v, p);
        c.getTangent(v, tan);
        n.crossVectors(tan, x).normalize();
        const a = u * Math.PI * 2;
        const fold = 1 + 0.07 * Math.sin(a * 5 + v * 5) * v + 0.04 * Math.sin(a * 9 - v * 4) * v;
        out
          .copy(p)
          .addScaledVector(x, Math.cos(a) * radius(v, 3) * fold)
          .addScaledVector(n, Math.sin(a) * radius(v, 4) * fold);
        out.z += Math.sin(t * 1.6 + v * 3) * sway * v;
        out.y += Math.cos(t * 1.3 + v * 4) * sway * v * 0.6;
      },
      { nu: 44, nv: 30, closed: true },
    );
    cloths.push(cloth);
    group.add(cloth);
  };
  // Back and thighs are one bent tube; the shins hang below.
  tube(
    [
      [0, 0.52, 0.12, 0.07, 0.06],
      [0, 0.42, 0.03, 0.2, 0.13],
      [0, 0.2, -0.1, 0.21, 0.17],
      [0, -0.05, -0.1, 0.22, 0.2],
      [0, -0.17, 0.12, 0.21, 0.17],
      [0, -0.16, 0.3, 0.19, 0.15],
      [0, -0.34, 0.36, 0.2, 0.15],
      [0, -0.6, 0.22, 0.24, 0.16],
    ],
    dyed({
      finish: "if (!back && ((vUv.y > 0.9 && vUv.y < 0.92) || (vUv.y > 0.935 && vUv.y < 0.965))) col = INK;",
    }),
    0.02,
  );
  // Arms round the knees.
  for (const s of [1, -1]) {
    tube(
      [
        [s * 0.17, 0.4, 0.05, 0.08, 0.08],
        [s * 0.26, 0.22, 0.16, 0.09, 0.09],
        [s * 0.2, 0.06, 0.32, 0.12, 0.12],
      ],
      dyed({ turn: 0.35, finish: "if (!back && vUv.y > 0.8 && vUv.y < 0.9) col = INK;" }),
    );
    const h = model("handReach", skinMaterial({ light }));
    h.rotation.set(0.4, -1.4 * s + (s > 0 ? 0.1 : Math.PI - 0.1), 0.35 * s);
    h.position.set(s * 0.19, 0.06, 0.34);
    group.add(h);
    const f = model("foot", skinMaterial({ light }));
    f.scale.x = s;
    f.position.set(s * 0.08, -0.86 + (s > 0 ? 0.07 : 0), 0.17);
    f.rotation.x = 0.95 + s * 0.12;
    group.add(f);
  }
  const head = new THREE.Group();
  head.add(
    model("head", faceMaterial({ light })),
    model("hairRise", hairMaterial({ light, turn: 0.62, feather: 0.3, paint: "base = uDye;" })),
  );
  head.position.set(0, 0.68, 0.2);
  head.rotation.x = 0.6;
  group.add(head);
  const cape = new Cloth(
    dyed({
      axis: [1, 0.2, 0],
      turn: 0.05,
      paint: "base = uDye; shade -= 0.95;",
      finish: "if (vUv.y > 0.93 && vUv.y < 0.95) col = INK;",
    }),
    (u, v, t, out) => {
      const w = 0.1 + v * 0.24;
      const wave = Math.sin(v * 6 - t * 2.2) * 0.12 * v + Math.sin(v * 11 - t * 3 + u * 2) * 0.03 * v;
      out.set(
        (u - 0.5) * 2 * w + Math.sin(v * 4 - t) * 0.12 * v,
        0.36 - 0.42 * v + 0.62 * v * v + wave + (u - 0.5) * 0.45 * v,
        -0.06 - v * 1.55,
      );
    },
    { nu: 20, nv: 56 },
  );
  cloths.push(cape);
  group.add(cape);
  group.scale.setScalar(3.1);
  setScale(group);
  return {
    group,
    update(t: number, k: number) {
      for (const c of cloths) c.update(t);
      head.rotation.x = 0.6 - k * 0.45;
      head.rotation.z = Math.sin(t * 0.7) * 0.05;
    },
  };
}

// --- 12. coming apart ---------------------------------------------------------------------------
/** Black fissures that open across a surface, in the object's own space. */
const CRACKS = /* glsl */ `
float crack(vec3 p, float size) {
  vec2 q = vec2(atan(p.x, p.z) * 1.6, p.y * size); vec2 c = floor(q); float a = 9.0, b = 9.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 o = c + vec2(float(i), float(j)); vec2 r = o + vec2(hash1(o.x * 3.1 + o.y * 7.7), hash1(o.x * 9.2 - o.y * 5.3)) - q; float d = dot(r, r); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
  return sqrt(b) - sqrt(a);
}`;
function crack(): Section {
  const scene = new THREE.Scene();
  const red = backdrop(`col = uColor;`);
  red.material.uniforms.uColor.value.set(RED);
  scene.add(red);
  const open = { value: 0 };
  const geometry = columnGeometry(14, 0.0015);
  const pillars = [-1, 1].map((s) => {
    const m = stoneInk({
      axis: [0, 1, 0],
      along: [1, 0, 0],
      turn: -0.05,
      feather: 0.55,
      light: [-0.85, 0.15, 0.5],
      occlusion: 0,
      head: `uniform float uOpen; ${CRACKS}`,
      uniforms: { uOpen: open },
      vertex:
        "float cr = cloud(vec2(floor(pos.y * 26.0) * 0.37, floor(atan(pos.x, pos.z) * 1.6) * 0.21)); pos.xz *= 1.0 + (cr - 0.5) * 0.1 * uOpen; pos.x += (cloud(vec2(floor(pos.y * 14.0) * 0.17, 0.3)) - 0.5) * 0.02 * uOpen;",
      finish:
        "float k = crack(vP, 24.0); if (k < (0.02 + 0.16 * uOpen) * smoothstep(0.42, 0.7, cloud(vP.xy * vec2(1.5, 2.2)))) col = INK; if (abs(fract(vP.y * 9.0 + 0.3) - 0.5) < 0.012) col = INK;",
    });
    const c = mesh(geometry, m);
    c.scale.set(12.5, 24, 12.5);
    m.uniforms.uScale.value = 13;
    c.rotation.z = 0.2 + (s > 0 ? 0.03 : 0);
    c.userData.s = s;
    scene.add(c);
    return c;
  });
  const chips = rubble(16, scene, 0);
  const dust = strokes(70, {
    box: [16, 13, 2],
    dir: [0.75, 1],
    length: [0.15, 0.9],
    width: 0.055,
    speed: 0.12,
    pop: 0,
  });
  const flecks = strokes(50, {
    box: [16, 13, 2],
    dir: [0.75, 1],
    length: [0.15, 0.7],
    width: 0.05,
    speed: 0.12,
    pop: 0,
    color: PAPER,
  });
  scene.add(dust, flecks);
  const side = new THREE.Scene();
  const back = backdrop(
    `float l = hatch(s, u0); col = mix(uColor, INK, aastep(0.62, l * 0.5 + smoothstep(1.0, -5.0, s.y) * 1.1));`,
  );
  back.material.uniforms.uColor.value.set(RED);
  side.add(back);
  const he = bust({ scale: 9.5, dye: true });
  he.rotation.y = -Math.PI / 2 + 0.2;
  he.position.set(0.3, -0.3, 0);
  side.add(he);
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 300);
  camera.position.set(0, 0, 13);
  const page = quad(0, 0, 0, 0);
  return {
    views: [
      { scene, panel: () => ({ corners: page, popAbove: 100 }), paper: PAPER },
      {
        scene: side,
        camera,
        panel: () => null,
        paper: null,
        inset: () =>
          narrow
            ? { x: W * 0.12, y: -5.6, w: W * 0.52, h: W * 0.5 }
            : { x: -W * 0.285, y: -7.45, w: W * 0.21, h: 2.15 },
      },
    ],
    update(f) {
      ({ W, narrow } = f);
      red.userData.follow(f);
      back.position.set(0, 0, -90);
      back.material.uniforms.uY.value = 0;
      const x = f.W * 0.41;
      quad(-x, x + f.W * 0.02, -1.2, f.narrow ? -10.7 : -11.5).forEach((v, i) => page[i].copy(v));
      page[0].x += 0.12;
      page[2].y -= 0.2;
      open.value = 0.25 + 0.75 * ease(f.p);
      pillars.forEach((c) => {
        const s = c.userData.s as number;
        c.position.set((f.narrow ? s * f.W * 0.3 : s * f.W * 0.145) + 1.4, -17.5 + (f.y + 6) * 0.15, -2);
      });
      he.rotation.x = -0.12 + Math.sin(f.time * 0.6) * 0.03;
      chips.update(f, -6.5);
      dust.position.y = flecks.position.y = -6.3;
      dust.userData.update(f.dt);
      flecks.userData.update(f.dt);
    },
  };
}
function rubble(count: number, scene: THREE.Scene, pop: number) {
  const list = Array.from({ length: count }, (_, i) => {
    const m = model(
      (["stone0", "stone1", "stone2"] as const)[i % 3],
      stoneInk({ turn: 0.22, feather: 0.6, axis: [0.4, 1, 0.2], pop }),
    );
    const r = (k: number) => {
      const v = Math.sin(i * 12.9 + k * 78.2) * 43758.5;
      return v - Math.floor(v);
    };
    const size = 1.6 + r(1) * r(1) * 7;
    m.scale.setScalar(size);
    setScale(m);
    scene.add(m);
    return { m, x: r(2) - 0.5, y: r(3), z: r(4), spin: r(5) - 0.5 };
  });
  return {
    update(f: Frame, y: number, tall = 13) {
      for (const s of list) {
        const up = (s.y + f.time * 0.012 * (0.5 + s.z)) % 1;
        s.m.position.set(s.x * f.W * 1.1, y + (up - 0.5) * tall, -4 + s.z * 5);
        s.m.rotation.set(f.time * 0.2 * s.spin + s.x * 9, f.time * 0.3 * s.spin, s.y * 6);
      }
    },
  };
}

// --- 13. the ruin -------------------------------------------------------------------------------
function ruin(story: Story): Section {
  const scene = new THREE.Scene();
  const end = { value: -31 };
  const back = backdrop(`col = uColor;`);
  back.material.uniforms.uColor.value.set(RED);
  scene.add(back);
  const world = new THREE.Group();
  const stone = stoneInk({
    axis: [1, 0, 0.5],
    turn: -0.02,
    feather: 0.7,
    light: [-0.45, 0.4, 0.8],
    period: 0.95,
  });
  // A ring of columns under a broken lintel.
  const geometry = columnGeometry(14, 0.0012);
  const [R, tall] = [13, 11.5];
  for (const [ring, n, off] of [
    [R, 22, 0],
    [R + 3.2, 24, 0.12],
  ] as const)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + off;
      if (Math.cos(a) > 0.25) continue; // the near side is open
      if (Math.abs(Math.sin(a)) < 0.12) continue; // and so is the way out
      const c = column({}, geometry);
      c.traverse((o) => o instanceof THREE.Mesh && (o.material = stone));
      c.scale.set(tall * 1.12, tall, tall * 1.12);
      c.position.set(Math.sin(a) * ring, 1.6, Math.cos(a) * ring - 9);
      c.rotation.y = a;
      world.add(c);
    }
  stone.uniforms.uScale.value = tall;
  const lintel = new THREE.CylinderGeometry(
    R + 0.9,
    R + 0.9,
    4.2,
    220,
    14,
    true,
    Math.PI * 0.44,
    Math.PI * 1.12,
  );
  const lp = lintel.getAttribute("position");
  for (let i = 0; i < lp.count; i++) {
    const [x, y, z] = [lp.getX(i), lp.getY(i), lp.getZ(i)];
    const a = Math.atan2(x, z);
    const bite = Math.sin(a * 9) * 0.5 + Math.sin(a * 23 + 1) * 0.3 + Math.sin(a * 51) * 0.12;
    if (y > 1.5) lp.setY(i, y + bite * 0.75);
  }
  lintel.computeVertexNormals();
  const beamInk = stoneInk({
    back: PAPER,
    axis: [0.6, 0, 1],
    turn: 0.05,
    feather: 0.6,
    light: [-0.3, 0.35, 0.85],
    side: THREE.DoubleSide,
    burn: 0.97,
    finish: `float h = vP.y; float a = atan(vP.x, vP.z);
      vec2 g = vec2(a * 5.0, h * 0.55); float hole = cloud(g * 0.13 + 0.3) + cloud(g * 0.4) * 0.35;
      if (hole > 0.92) col = mix(INK, PAPER, step(0.45, hatch(vec2(a * 13.0, h), uPixel * vDepth) * 0.5 + 0.3 + (1.02 - hole) * 2.0));
      if (abs(hole - 0.92) < 0.012) col = INK;
      if (abs(cloud(g * vec2(0.3, 0.2) + 0.7) - 0.5) < 0.006 && hole < 0.9) col = INK;
      if (abs(h + 1.55) < 0.03 || abs(h + 1.2) < 0.02) col = INK;`,
  });
  const ringBeam = mesh(lintel, beamInk);
  ringBeam.position.set(0, tall + 3.6, -9);
  world.add(ringBeam);
  // Steps up to the ring: every riser is a row of short strokes.
  const tread = painted(
    `float r = length(vP.xz - vec2(0.0, -9.0)); float rise = fract(r * 1.15); float a = atan(vP.x, vP.z + 9.0);
     col = PAPER; float l = hatch(vec2(a * r, r * 0.1), uPixel * vDepth * 0.95);
     if (r > 13.6 && r < 19.8) col = mix(PAPER, INK, step(0.5, rise) * aastep(0.05, l + 0.1 - cloud(vP.xz * 0.06) * 0.3));
     if (r >= 19.8) { vec2 d = (vP.xz - uShadow.xy) / uShadow.zw; float ray = hatch(vec2(a * 34.0, r * 0.2), uPixel * vDepth);
       col = mix(PAPER, INK, aastep(0.4, ray * 0.55 + smoothstep(22.0, 34.0, r) * 0.55 + (cloud(vP.xz * 0.05) - 0.5) * 0.7));
       col = mix(col, INK, aastep(0.0, (1.0 - length(d)) * 1.5 + ray * 0.6 - 0.2)); }`,
    { head: "uniform vec4 uShadow;", uniforms: { uShadow: { value: new THREE.Vector4(2.4, 12.6, 3.6, 1) } } },
  );
  const floorG = new THREE.PlaneGeometry(90, 60, 1, 1);
  floorG.rotateX(-Math.PI / 2);
  floorG.translate(0, 0, -10);
  world.add(mesh(floorG, tread));
  scene.add(world);
  const he = new Pilgrim({
    hair: "wind",
    cape: true,
    dye: { value: 9 },
    light: [-0.6, 0.4, 0.6],
    axis: [1, 0.12, 0.1],
    turn: 0.3,
    feather: 0.8,
    period: 1.15,
  }).size(3.7);
  he.rotation.y = Math.PI - 0.12;
  scene.add(he);
  const stones = rubble(14, scene, 0);
  const title = lettering(TITLE, 9.6, PAPER, story.title[1]);
  title.position.set(0, -6.9, -0.5);
  scene.add(title);
  const flecks = strokes(80, {
    box: [18, 14, 6],
    dir: [0.8, 1],
    length: [0.15, 1],
    width: 0.06,
    speed: 0.14,
    color: PAPER,
    pop: 0,
  });
  const dust = strokes(60, {
    box: [18, 14, 6],
    dir: [0.8, 1],
    length: [0.15, 1],
    width: 0.05,
    speed: 0.14,
    pop: 0,
  });
  scene.add(flecks, dust);
  // The stage's front edge: a cliff of brush strokes falling into black.
  const cliff = mesh(
    new THREE.PlaneGeometry(60, 9),
    painted(
      `float d = -vP.y + 4.5; float l = hatch(vec2(vP.x + sin(vP.y * 0.8 + vP.x) * 0.12, vP.y), uPixel * vDepth);
       float lip = 0.35 + (cloud(vec2(vP.x * 0.05, 0.2)) - 0.5) * 0.9; if (d < lip * 0.4) discard;
       col = mix(PAPER, INK, aastep(0.35, l * 0.55 + smoothstep(0.6, 3.6, d + (cloud(vec2(vP.x * 0.09, 0.6)) - 0.5) * 3.2) * 1.3 - 0.25));`,
      { pop: 0 },
    ),
  );
  scene.add(cliff);
  return {
    views: [{ scene, panel: () => null, paper: INK }],
    update(f) {
      const n = f.narrow;
      back.userData.follow(f);
      const [a, b] = [-12, n ? -29 : -27.5];
      const k = clamp((a - f.y) / (a - b));
      const base = b - 2.2;
      // The ring stays in view while the page brings it down, then lets go with the figure.
      world.position.set(0, base - 2 - (1 - k) * 1.2, -16);
      world.rotation.x = -0.14;
      world.scale.setScalar(n ? 0.82 : 1);
      he.position.set(n ? -0.5 : 0.35, base + 0.35, 0);
      he.update(f.time);
      title.scale.setScalar(n ? (f.W * 0.9) / 9.4 : 1);
      title.position.y = n ? -7.5 : -6.9;
      if (f.y < title.position.y + 3.4) story.title[1].value = clamp(story.title[1].value + f.dt * 0.55);
      stones.update(f, -9, 18);
      flecks.position.y = dust.position.y = f.y;
      flecks.userData.update(f.dt);
      dust.userData.update(f.dt);
      cliff.position.set(0, base - (n ? 3.2 : 3.75), 2.5);
      end.value = base;
    },
  };
}

export const BUILDERS: Record<SectionName, (s: Story) => Section> = {
  wander,
  profile,
  approach,
  portal,
  hand,
  gate,
  dark,
  hall,
  choice,
  pour,
  drift,
  crack,
  ruin,
};
export type { Panel };
export { NIGHT, shared };
