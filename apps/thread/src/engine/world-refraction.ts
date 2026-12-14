import {
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  PlaneGeometry,
  Shape,
  Vector2,
  Vector3,
} from "three";
import { FRAME_TAGS } from "./content";
import { createDust } from "./dust";
import { FrameTags } from "./frame-tags";
import { createGrass } from "./grass";
import { applyGroundEdgeMask } from "./material-patch";
import { createPerlin3, damp, fbmPerlin3, mulberry32, smoothstep } from "./math";
import { createMist } from "./mist";
import { createRockField, createRockGeometry } from "./rocks";
import { createSurfaceMaterial } from "./surface-material";
import type { Placer } from "./rocks";
import { World } from "./world";
import type { WorldContext } from "./world";

/** The lava field: basalt, ember grass and a glass frame the thread passes through. */
export interface RefractionWorld extends World {
  /** The glass frame, in the world's local frame; it sways with the pointer. */
  frame: Group;
  /** The point `z` along the frame's normal (through its opening), in the world's local frame. */
  throughPoint: (z: number) => Vector3;
}

interface Boulder {
  m: Mesh;
  x: number;
  z: number;
  s: number;
  top: number;
}

function roundedRectShape(e: number, t: number, n: number, r: number, i: number) {
  let a = new Shape();
  return (
    a.moveTo(e + i, t),
    a.lineTo(e + n - i, t),
    a.quadraticCurveTo(e + n, t, e + n, t + i),
    a.lineTo(e + n, t + r - i),
    a.quadraticCurveTo(e + n, t + r, e + n - i, t + r),
    a.lineTo(e + i, t + r),
    a.quadraticCurveTo(e, t + r, e, t + r - i),
    a.lineTo(e, t + i),
    a.quadraticCurveTo(e, t, e + i, t),
    a
  );
}
export function buildRefractionWorld(e: WorldContext): RefractionWorld {
  let t = e.layout,
    n = new World({
      id: `refraction`,
      index: 2,
      origin: t.refraction,
      yaw: t.refractionYaw,
    }),
    r = mulberry32(300),
    i = createPerlin3(33),
    a = (e: number, t: number) => {
      let n = Math.hypot(e, t);
      return (
        fbmPerlin3(i, e * 0.045, 0.3, t * 0.045, 4) * 2.2 +
        fbmPerlin3(i, e * 0.22, 1.7, t * 0.22, 3) * 0.35 +
        0.9 * Math.exp(-(n * n) / 26) -
        0.4
      );
    },
    o = new PlaneGeometry(150, 150, 220, 220);
  o.rotateX(-Math.PI / 2);
  let s = o.attributes.position;
  for (let e = 0; e < s.count; e++) s.setY(e, a(s.getX(e), s.getZ(e)));
  o.computeVertexNormals();
  let c = new Mesh(
    o,
    applyGroundEdgeMask(
      createSurfaceMaterial({
        key: `lava`,
        color: `#1d1a19`,
        roughness: 0.95,
        bump: 0.06,
        bumpFreq: 1.6,
        bump2: 0.02,
        bumpFreq2: 9,
        variation: 0.4,
        varFreq: 0.35,
        cavity: `#060505`,
        cavityAmt: 0.5,
      }),
      {
        radius: 75,
      },
    ),
  );
  c.receiveShadow = true;
  n.group.add(c);
  // the origin world builds first and leaves its basalt here
  let l = e.materials.basalt!,
    u: Boulder[] = [];
  [
    [0, 0.9, 0, 1.9],
    [-1.9, 0.6, 0.6, 1.3],
    [1.8, 0.55, 0.4, 1.35],
    [0.6, 0.5, 1.9, 1.1],
    [-0.9, 0.45, -1.7, 1.2],
    [1.4, 0.4, -1.5, 1],
    [-2.9, 0.3, -0.6, 0.9],
    [2.9, 0.25, 1.4, 0.8],
    [-0.4, 1.8, 0.1, 1.1],
    [0.9, 1.6, -0.4, 0.9],
    [-2.4, 0.2, 2.1, 0.7],
    [3.4, 0.2, -0.8, 0.75],
    [-1.3, 1.3, -0.3, 0.85],
    [0.2, 0.3, -3.1, 0.9],
  ].forEach(([e, t, i, o], s) => {
    let c = new Mesh(
      createRockGeometry({
        seed: 700 + s,
        detail: 4,
        amp: 0.18,
        cuts: 10,
        cutDepth: 0.5,
        cutJitter: 0.3,
        flat: 1,
        scale: [1.15, 0.78, 1],
      }),
      l,
    );
    c.position.set(e, a(e, i) + t * 0.6, i);
    c.scale.setScalar(o);
    c.rotation.set(r() * 0.8, r() * 6.28, r() * 0.8);
    c.castShadow = c.receiveShadow = true;
    n.group.add(c);
    u.push({
      m: c,
      x: e,
      z: i,
      s: o,
      top: c.position.y + o * 0.62,
    });
  });
  let d = createRockField({
    count: 180,
    seed: 81,
    material: l,
    sizeMin: 0.2,
    sizeMax: 2.4,
    variants: 5,
    detail: 3,
    spin: 0,
    push: 0.08,
    rock: {
      amp: 0.16,
      cuts: 10,
      cutDepth: 0.48,
      flat: 1,
    },
    placer: (e, t) => {
      let n = t() * Math.PI * 2,
        r = 6 + t() ** 0.8 * 50,
        i = Math.cos(n) * r,
        o = Math.sin(n) * r;
      e.set(i, a(i, o) + 0.1, o);
    },
  });
  d.meshes.forEach((e) => {
    e.receiveShadow = true;
  });
  n.group.add(d.group);
  let f: Placer = (e, t) => {
      for (let n = 0; n < 12; n++) if ((p(e, t), i(e.x * 0.45, 5.5, e.z * 0.45) > -0.05 || n === 11)) return;
    },
    p: Placer = (e, t) => {
      if (t() < 0.45) {
        let n = u[Math.floor(t() * u.length)],
          r = t() * Math.PI * 2,
          i = Math.sqrt(t()) * n.s * 0.55,
          a = n.x + Math.cos(r) * i,
          o = n.z + Math.sin(r) * i;
        e.set(a, n.top - 0.12 - (i / n.s) * 0.35, o);
      } else {
        let n = t() * Math.PI * 2,
          r = 1.5 + t() ** 0.6 * 5.5,
          i = Math.cos(n) * r,
          o = Math.sin(n) * r;
        e.set(i, a(i, o) - 0.03, o);
      }
    },
    m = createGrass({
      count: Math.round(13e3 * (e.quality.grass ?? 1)),
      seed: 91,
      placer: f,
      hMin: 0.3,
      hMax: 1.05,
      width: 0.04,
      lean: 0.32,
      base: `#080504`,
      tipA: `#5c2414`,
      tipB: `#6e4a26`,
      glow: `#ff6a2a`,
      glowAmt: 0.07,
      rim: 0.3,
    });
  n.group.add(m.mesh);
  let h = 2.7,
    g = 4.5,
    _ = 0.36,
    v = roundedRectShape(-2.7 / 2, -4.5 / 2, h, g, 0.06);
  v.holes.push(roundedRectShape(-0.9900000000000001, -1.8900000000000001, h - 2 * _, g - 2 * _, 0.03));
  let y = new ExtrudeGeometry(v, {
    depth: 0.32,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 4,
    curveSegments: 6,
  });
  y.translate(0, 0, -0.16);
  y.computeVertexNormals();
  let b = new MeshPhysicalMaterial({
      color: `#ffffff`,
      roughness: 0.03,
      metalness: 0,
      transmission: 1,
      thickness: 0.5,
      ior: 1.5,
      dispersion: 6,
      attenuationColor: `#ffe7dc`,
      attenuationDistance: 3,
      specularIntensity: 1,
      envMapIntensity: 1.1,
    }),
    x = new Group();
  x.position.set(0.05, 4, 0.1);
  x.rotation.set(0, 0.18, -0.2);
  let S = new Mesh(y, b);
  S.castShadow = true;
  x.add(S);
  n.group.add(x);
  let C = createMist({
    count: 14,
    seed: 41,
    center: [0, 0.4, -22],
    spread: [34, 1, 8],
    sizeMin: 8,
    sizeMax: 16,
    lit: `#c8401c`,
    litMul: 1,
    shadow: `#1a0402`,
    opacity: 0.22,
    density: 0.4,
  });
  n.group.add(C.mesh);
  let w = createDust({
      mode: `rise`,
      count: 900,
      seed: 61,
      center: [0, -0.3, 0],
      spread: [9, 1, 9],
      height: 12,
      size: 0.022,
      color: `#ff7a2a`,
      color2: `#ffd08a`,
      intensity: 3.2,
      speed: 0.55,
      repel: 1.4,
      twinkle: 0.6,
    }),
    T = createDust({
      mode: `float`,
      count: 1200,
      seed: 62,
      center: [0, 2.5, 0],
      spread: [10, 3.5, 10],
      size: 0.02,
      color: `#ffc49a`,
      intensity: 1.4,
      speed: 0.4,
      repel: 1.8,
    });
  n.group.add(w.points, T.points);
  n.addLight([1.5, 7, -9], `#ff4a16`, 1100, 34);
  n.addLight([-5, 3.5, 6], `#ff9a60`, 240, 22);
  n.addLight([0.2, 3.2, 1.2], `#ffb080`, 60, 8);
  n.setKey([0, 2, 0], [-0.55, 0.6, 0.85], `#ffb48a`, 2.6, 10, 160);
  n.setGlow([0, 2.5, -40], `#ff4012`, 0.32);
  let E = (e: number) => new Vector3(0, 0, e).applyEuler(x.rotation).add(x.position),
    D = E(9),
    O = E(0),
    k = E(-12),
    A = E(4);
  n.thread.push(
    n.w(14, 3.5, 34),
    n.w(6, 3.2, 18),
    n.w(D.x, D.y, D.z),
    n.w(A.x, A.y, A.z),
    n.w(O.x, O.y, O.z),
    n.w(k.x, k.y, k.z),
    n.w(-3, 8, -40),
  );
  const throughPoint = (e: number) => E(e);
  let j = new FrameTags([
      {
        label: FRAME_TAGS[0],
        at: new Vector3(-2.7 / 2, 1.5, 0),
        side: -1,
      },
      {
        label: FRAME_TAGS[1],
        at: new Vector3(h / 2, 1.9, 0),
        side: 1,
      },
      {
        label: FRAME_TAGS[2],
        at: new Vector3(h / 2, -0.4, 0),
        side: 1,
      },
      {
        label: FRAME_TAGS[3],
        at: new Vector3(-2.7 / 2, -1.1, 0),
        side: -1,
      },
      {
        label: FRAME_TAGS[4],
        at: new Vector3(h / 2, -1.9, 0),
        side: 1,
      },
    ]),
    M = new Vector3(),
    N = new Vector2();
  n.onHide = () => j.hide();
  let ee = new Vector3(),
    P = 0;
  return (
    n.onUpdate(({ t: e, dt: t, raycaster: n, input: r, camera: i, local: a }) => {
      P = damp(P, r.ndc.x * 0.05, 2, t);
      x.rotation.z = -0.2 + P + Math.sin(e * 0.5) * 0.005;
      x.rotation.y = 0.18 + r.ndc.x * 0.04;
      ee.copy(n.ray.origin);
      let o = smoothstep(0.22, 0.66, a) * (1 - smoothstep(0.88, 0.97, a));
      x.updateMatrixWorld();
      j.update(
        (e, t) => (
          M.copy(e).applyMatrix4(x.matrixWorld).project(i),
          M.z > 1 || Math.abs(M.x) > 0.92 || Math.abs(M.y) > 0.9
            ? false
            : (t.set((M.x * 0.5 + 0.5) * innerWidth, (-M.y * 0.5 + 0.5) * innerHeight), true)
        ),
        o,
        N,
      );
    }),
    Object.assign(n, { frame: x, throughPoint })
  );
}
