import {
  BoxGeometry,
  Color,
  Group,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  ShaderMaterial,
  Vector3,
} from "three";
import { createDust } from "./dust";
import { FOG_GLSL, fogUniforms } from "./fog";
import { NOISE_GLSL } from "./glsl-lib";
import { createGrass } from "./grass";
import { applyGroundEdgeMask, injectGlsl, patchMaterial } from "./material-patch";
import { clamp, createPerlin3, damp, fbmPerlin3 } from "./math";
import { createRockField } from "./rocks";
import { SHARED_UNIFORMS_GLSL, sharedUniforms } from "./shared-uniforms";
import type { Placer } from "./rocks";
import { World } from "./world";
import type { WorldContext } from "./world";

/** The red desert: a dune field, a path of embers and a door standing in the sand. */
export interface ThresholdWorld extends World {
  /** Dune height at local (x, z). */
  H: (x: number, z: number) => number;
  /** Middle of the doorway, in the world's local frame. */
  doorCenter: Vector3;
  /** Ground height under a world-space point, or -Infinity off the walkable sand. */
  floorAt: (p: Vector3) => number;
  /** The path's x at local z. */
  pathX: (z: number) => number;
}

const thresholdPathX = (e: number) => 2.2 * Math.sin(e * 0.045) + 0.8 * Math.sin(e * 0.11 + 1.3);
const PATH_X_GLSL = `
  float pathX(float z){ return 2.2 * sin(z * 0.045) + 0.8 * sin(z * 0.11 + 1.3); }
`;
export function buildThresholdWorld(e: WorldContext): ThresholdWorld {
  let t = e.layout,
    n = new World({
      id: `threshold`,
      index: 4,
      origin: t.threshold,
      yaw: t.thresholdYaw,
    }),
    r = createPerlin3(55),
    i = (e: number) => -60 + 5 * Math.sin(e * 0.03) + 3 * Math.sin(e * 0.071 + 1.2),
    a = (e: number, t: number, n: number, r: number, i: number, a: number, o: number) => {
      let s = t - n;
      return r * Math.exp(s > 0 ? -s / i : s / a) * Math.exp(-(e * e) / o);
    },
    o = (e: number, t: number) => {
      let n = a(e, t, i(e), 21, 55, 13, 9e3);
      return (
        (n = Math.max(n, a(e - 40, t, -150 + 12 * Math.sin(e * 0.02), 34, 70, 18, 26e3))),
        (n = Math.max(n, a(e + 120, t, -40 + 0.35 * e, 16, 40, 10, 5e3))),
        (n = Math.max(n, a(e - 150, t, -20 - 0.3 * e, 14, 35, 11, 6e3))),
        (n +=
          fbmPerlin3(r, e * 0.025, 0.4, t * 0.025, 3) * 2.4 +
          fbmPerlin3(r, e * 0.09, 2.1, t * 0.09, 2) * 0.35),
        n
      );
    };
  let s = new PlaneGeometry(460, 460, 340, 340);
  s.rotateX(-Math.PI / 2);
  s.translate(0, 0, -60);
  let c = s.attributes.position;
  for (let e = 0; e < c.count; e++) c.setY(e, o(c.getX(e), c.getZ(e)));
  s.computeVertexNormals();
  let l = {
      uPathCol: {
        value: new Color(`#ff2414`).multiplyScalar(3),
      },
      uDoorZ: {
        value: i(0),
      },
      uGlint: {
        value: new Color(`#ffd9c8`).multiplyScalar(2.2),
      },
    },
    u = new Mesh(
      s,
      applyGroundEdgeMask(
        patchMaterial(
          new MeshStandardMaterial({
            color: `#15130f`,
            roughness: 0.92,
            metalness: 0,
          }),
          {
            key: `sand`,
            uniforms: l,
            vertex: (e) => (
              (e = injectGlsl(e, `#include <common>`, `varying vec3 vL; varying vec3 vSW;`)),
              injectGlsl(
                e,
                `#include <begin_vertex>`,
                `vL = position; vSW = (modelMatrix * vec4(position, 1.0)).xyz;`,
              )
            ),
            fragment: (e) => (
              (e = injectGlsl(
                e,
                `#include <common>`,
                `varying vec3 vL; varying vec3 vSW; uniform vec3 uPathCol, uGlint; uniform float uDoorZ;\n${PATH_X_GLSL}`,
              )),
              (e = injectGlsl(
                e,
                `#include <normal_fragment_maps>`,
                `
        // wind ripples, bending with the dune
        vec2 wdir = normalize(vec2(0.35, 1.0) + vec2(snoise(vec3(vL.xz * 0.02, 1.0)), snoise(vec3(vL.xz * 0.02, 7.0))) * 0.35);
        float ph = dot(vL.xz, wdir) * 5.2 + snoise(vec3(vL.xz * 0.35, 3.0)) * 2.2;
        float rip = (sin(ph) * 0.5 + 0.5);
        rip = rip * rip;
        float fine = snoise(vec3(vL.xz * 6.0, 2.0)) * 0.25;
        float dist0 = distance(cameraPosition, vSW);
        float fadeR = smoothstep(80.0, 6.0, dist0);
        normal = perturbNormalH(-vViewPosition, normal, (rip * 0.05 + fine * 0.006) * fadeR);
      `,
              )),
              injectGlsl(
                e,
                `#include <emissivemap_fragment>`,
                `
        // the path: a glowing seam in the sand, broken here and there like embers
        float pz = clamp(vL.z, uDoorZ + 1.0, 46.0);
        float dx = abs(vL.x - pathX(vL.z));
        float onRange = smoothstep(46.0, 38.0, vL.z) * smoothstep(uDoorZ - 1.0, uDoorZ + 2.0, vL.z);
        float breakup = 0.55 + 0.45 * smoothstep(-0.3, 0.4, snoise(vec3(vL.z * 0.4, uTime * 0.25, 1.0)));
        float line = exp(-dx * dx / 0.006) * 2.2 + exp(-dx * dx / 0.08) * 0.6 + exp(-dx * dx / 2.2) * 0.12;
        totalEmissiveRadiance += uPathCol * line * onRange * breakup;
        // cursor: the sand warms where you point
        float cd, ca;
        cursorAway(vSW, cd, ca);
        totalEmissiveRadiance += vec3(1.0, 0.25, 0.12) * exp(-cd * cd / 0.9) * (0.25 + uCursorVel * 1.4) * smoothstep(120.0, 10.0, ca);
        // glints: sparkles that flicker as the camera moves
        vec3 cell = floor(vL * 42.0);
        float gh = hash13(cell);
        float tw = hash13(cell + floor(cameraPosition * 4.0) + floor(uTime * 3.0) * 0.0);
        float glint = step(0.9965, gh) * step(0.5, tw) * smoothstep(40.0, 2.0, dist0);
        totalEmissiveRadiance += uGlint * glint;
      `,
              )
            ),
          },
        ),
        {
          center: [0, -60],
          radius: 230,
        },
      ),
    );
  u.receiveShadow = true;
  n.group.add(u);
  let d = i(0),
    f = o(0, d) - 0.4,
    p = 6.4,
    m = new Group();
  m.position.set(0, f, d);
  n.group.add(m);
  let h = new MeshStandardMaterial({
      color: `#070707`,
      roughness: 0.32,
      metalness: 0.7,
    }),
    g = new BoxGeometry(0.45, 7.300000000000001, 0.55);
  for (let e of [-1, 1]) {
    let t = new Mesh(g, h);
    t.position.set(e * 1.475, 7.300000000000001 / 2, 0);
    t.castShadow = true;
    m.add(t);
  }
  let _ = new Mesh(new BoxGeometry(3.4, 0.45, 0.55), h);
  _.position.set(0, 7.075, 0);
  m.add(_);
  let v = {
      uPulse: {
        value: 0,
      },
      uHover: {
        value: 0,
      },
      uOpen: {
        value: 0,
      },
      ...sharedUniforms,
      ...fogUniforms,
    },
    y = new Mesh(
      new PlaneGeometry(2.5, p, 1, 1),
      new ShaderMaterial({
        uniforms: v,
        side: 2,
        vertexShader: `varying vec2 vUv; varying vec3 vWorld; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: `
        uniform float uPulse, uHover, uOpen;
        varying vec2 vUv; varying vec3 vWorld;
        ${SHARED_UNIFORMS_GLSL}
        ${NOISE_GLSL}
        ${FOG_GLSL}
        void main(){
          vec2 p = vUv - 0.5;
          float edge = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
          // slow red weather inside the frame, pulled up toward a hot seam in the middle
          float flow = fbm3(vec3(p * vec2(2.0, 5.0), uTime * 0.15)) * 0.5 + 0.5;
          float veins = pow(max(1.0 - abs(fbm3(vec3(p * vec2(5.0, 2.2) + flow, uTime * 0.22)) * 2.0), 0.0), 6.0);
          float core = exp(-dot(p * vec2(2.6, 1.1), p * vec2(2.6, 1.1)) * 3.0);
          float seam = exp(-p.x * p.x * 180.0) * smoothstep(0.5, 0.2, abs(p.y));
          float rim = exp(-edge * 38.0);
          vec3 red = vec3(1.0, 0.07, 0.03);
          // brightness falls off as you get close, so the doorway stays red instead of white
          float nearK = 1.0 - 0.55 * smoothstep(12.0, 2.0, distance(cameraPosition, vWorld));
          vec3 col = red * (0.75 + flow * 0.7 + veins * 0.9 + uPulse * 0.35 + uHover * 0.5);
          col += vec3(1.0, 0.3, 0.16) * core * (0.45 + uPulse * 0.2 + uOpen * 0.6);
          col += vec3(1.0, 0.62, 0.5) * (seam * (0.8 + uHover) + rim * 1.1);
          col *= (1.0 + uOpen * 0.4) * nearK;
          gl_FragColor = vec4(applyFog(col, vWorld), 1.0);
        }`,
      }),
    );
  y.position.set(0, 3.6500000000000004, 0.02);
  m.add(y);
  const doorCenter = new Vector3(0, f + p / 2 + 0.45, d);
  let b = new Vector3();
  const floorAt = (e: Vector3) => {
    let t = n.group.worldToLocal(b.copy(e));
    return t.z > d + 1.5 ? n.group.position.y + o(t.x, t.z) + 0.5 : -1 / 0;
  };
  let x = createGrass({
    count: Math.round(9500 * (e.quality.grass ?? 1)),
    seed: 404,
    ground: o,
    tuft: {
      n: 18,
      r: 0.36,
    },
    placer: (e, t) => {
      let n = d + 3 + t() * (48 - d),
        r = (t() < 0.3 ? 6 + t() * 22 : 0.9 + t() ** 1.6 * 6) * (t() < 0.5 ? -1 : 1),
        i = thresholdPathX(n) + r;
      e.set(i, o(i, n), n);
    },
    hMin: 0.35,
    hMax: 1.05,
    width: 0.032,
    lean: 0.4,
    base: `#0a0907`,
    tipA: `#5e564a`,
    tipB: `#4a4034`,
    glow: `#ff3a24`,
    glowAmt: 0.03,
    rim: 0.35,
  });
  n.group.add(x.mesh);
  n.slot(`walker`, [thresholdPathX(-34) + 0.25, o(thresholdPathX(-34), -34) - 0.02, -34], {
    rotY: Math.PI,
    height: 1.8,
  });
  let S =
      (e: number, t: number, n: [number, number], r: number): Placer =>
      (i, a) => {
        for (let s = 0; s < 40; s++) {
          let s = d - 30 + a() * 110,
            c = (a() - 0.5) * 2 * t;
          if (Math.abs(c) < e && a() < 0.7) continue;
          let l = o(c, s) + n[0] + a() ** 1.4 * (n[1] - n[0]);
          if ((i.set(c, l, s), Math.abs(c - thresholdPathX(s)) > r || l > o(c, s) + 7)) return;
        }
      },
    // the origin world builds first and leaves its basalt here
    C = e.materials.basalt!,
    w = createRockField({
      count: Math.round(1300 * (e.quality.debrisK ?? 1)),
      seed: 410,
      material: C,
      variants: 6,
      detail: 1,
      sizeMin: 0.04,
      sizeMax: 0.34,
      spin: 0.3,
      push: 1.4,
      placer: S(0, 40, [1.2, 16], 2.6),
      rock: {
        amp: 0.3,
        cuts: 5,
      },
      orbit: {
        center: [0, 0, d],
        speed: 0.012,
      },
    }),
    T = createRockField({
      count: Math.round(60 * (e.quality.debrisK ?? 1)),
      seed: 411,
      material: C,
      variants: 5,
      detail: 3,
      sizeMin: 0.5,
      sizeMax: 2.4,
      spin: 0.04,
      push: 0.5,
      placer: S(14, 80, [6, 30], 10),
      orbit: {
        center: [0, 0, d],
        speed: 0.008,
      },
    });
  n.group.add(w.group, T.group);
  let E = createDust({
      mode: `float`,
      count: 1600,
      seed: 91,
      center: [0, o(0, 0) + 1.2, -8],
      spread: [16, 1.6, 50],
      size: 0.02,
      color: `#ff5a3a`,
      color2: `#ffc0a0`,
      intensity: 1.4,
      speed: 0.35,
      repel: 2.2,
      twinkle: 0.7,
    }),
    D = createDust({
      mode: `swirl`,
      count: 700,
      seed: 92,
      center: [0, f + 3.5, d + 1],
      spread: [4.5, 3.4, 4.5],
      size: 0.022,
      color: `#ff3a24`,
      color2: `#ffb090`,
      intensity: 2.2,
      speed: 0.3,
      repel: 1.4,
    }),
    O = createDust({
      mode: `float`,
      count: 1200,
      seed: 93,
      center: [0, f + 2, d - 6],
      spread: [60, 5, 20],
      size: 0.03,
      color: `#9aa4ae`,
      intensity: 0.8,
      speed: 0.6,
      repel: 1.5,
    });
  n.group.add(E.points, D.points, O.points);
  n.addLight([0, f + 2.6, d + 3.5], `#ff2414`, 300, 40);
  n.addLight([0, f + 4, d - 4], `#ff1a0c`, 180, 26);
  n.addLight([-30, 60, 60], `#8c96a2`, 1600, 220);
  n.setKey([0, 10, -20], [-0.35, 0.55, 0.75], `#aab4c0`, 1.1, 60, 260, 0.7);
  n.setGlow([0, f + 3.2, d + 0.5], `#ff2412`, 0.28, () => 1 + v.uPulse.value * 0.4);
  let k = [
    n.w(-11, 56, 134),
    n.w(-13, 43, 114),
    n.w(-10, 29.5, 94),
    n.w(-4, 16, 73),
    n.w(thresholdPathX(52) + 0.6, o(thresholdPathX(52), 52) + 1.4, 52),
  ];
  for (let e = 44; e > d + 2; e -= 7) k.push(n.w(thresholdPathX(e), o(thresholdPathX(e), e) + 0.05, e));
  k.push(n.w(0, f + 0.55, d + 1.2), n.w(0, f + 0.6, d), n.w(0, f - 0.6, d - 4), n.w(0, f - 8, d - 9));
  n.thread.push(...k);
  let A = 0,
    j = new Vector3();
  return (
    n.onUpdate(({ t: e, dt: t, raycaster: r, input: i, camera: a }) => {
      A = 0.5 + 0.5 * Math.sin(e * 1.3) * Math.sin(e * 0.37 + 1);
      v.uPulse.value = A;
      j.copy(doorCenter).applyMatrix4(n.group.matrixWorld);
      let o = r.ray.distanceToPoint(j);
      v.uHover.value = damp(v.uHover.value, clamp(1 - o / 5, 0, 1) * (0.6 + i.energy), 4, t);
      v.uOpen.value = 1 - clamp((a.position.distanceTo(j) - 1.5) / 7, 0, 1);
    }),
    Object.assign(n, { H: o, doorCenter, floorAt, pathX: thresholdPathX })
  );
}
