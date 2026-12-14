import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, Matrix4, SphereGeometry, Vector3 } from "three";
import type { BufferGeometry } from "three";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { createCurlGeometry, createTubeGeometry, keepAttributes } from "./geometry-tools";
import { createPerlin3, lerp, smoothstep } from "./math";
import type { Noise3 } from "./math";

/** One carved curl of the beard and hair: where it sits, which way it faces, its size and turn. */
export interface BustCurl {
  p: Vector3;
  n: Vector3;
  s: number;
  spin: number;
}

const gaussianBump = (e: number, t: number, n: number, r: number) =>
  Math.exp(-(e * e) / (n * n) - (t * t) / (r * r));
function createFaceGeometry(e: Noise3) {
  let t: BufferGeometry = new SphereGeometry(1, 200, 150);
  keepAttributes(t, [`position`]);
  t = mergeVertices(t);
  let n = t.attributes.position,
    r = new Vector3();
  for (let t = 0; t < n.count; t++) {
    r.fromBufferAttribute(n, t);
    let { x: i, y: a, z: o } = r,
      s = smoothstep(0.05, 0.5, o),
      c = i * 0.64,
      l = a * 0.9,
      u = o * 0.72;
    o < 0 && (u *= 0.9);
    a < -0.2 && (c *= 1 - 0.2 * smoothstep(-0.2, -0.95, a));
    a > 0.5 && (c *= 1 - 0.06 * smoothstep(0.5, 1, a));
    let d = 0;
    for (let e of [-1, 1]) {
      let t = i - e * 0.34;
      d -= 0.16 * gaussianBump(t, a - 0.13, 0.17, 0.1);
      d += 0.1 * gaussianBump(t, a - 0.125, 0.125, 0.05);
      d -= 0.035 * gaussianBump(t - e * 0.015, a - 0.128, 0.032, 0.032);
      d += 0.05 * gaussianBump(t, a - 0.195, 0.15, 0.024);
      d += 0.028 * gaussianBump(t, a - 0.065, 0.13, 0.02);
      d += 0.07 * gaussianBump(i - e * 0.42, a + 0.05, 0.16, 0.15);
      d += 0.09 * gaussianBump(i - e * 0.095, a + 0.12, 0.055, 0.04);
      d -= 0.04 * gaussianBump(i - e * 0.075, a + 0.145, 0.026, 0.02);
    }
    d += 0.1 * Math.exp(-((a - 0.29) ** 2) / 0.0056) * (1 - smoothstep(0.36, 0.64, Math.abs(i)));
    d -= 0.02 * gaussianBump(i, a - 0.3, 0.05, 0.05);
    let f = 0.31 * smoothstep(0.32, -0.08, a) * (1 - smoothstep(-0.1, -0.17, a)),
      p = 0.05 + 0.085 * smoothstep(0.32, -0.12, a);
    d += f * Math.exp(-(i * i) / (p * p));
    d += 0.035 * gaussianBump(i, a + 0.27, 0.17, 0.03);
    d += 0.04 * gaussianBump(i, a + 0.345, 0.14, 0.035);
    d -= 0.02 * gaussianBump(i, a + 0.305, 0.16, 0.012);
    u += d * s;
    let m = e(i * 3.1, a * 3.1, o * 3.1) * 0.01;
    n.setXYZ(t, c + i * m, l + a * m, u + o * m);
  }
  return (t.computeVertexNormals(), t);
}
function createHeaddressGeometry(e: Noise3) {
  let t = 0.9,
    n = 0.46,
    r: BufferGeometry = new CylinderGeometry(0.75, 0.67, t, 140, 40, false);
  keepAttributes(r, [`position`]);
  r = mergeVertices(r);
  let i = r.attributes.position,
    a = new Vector3(),
    o = (e: number, t: number, n: number) => Math.exp(-((e - t) ** 2) / (n * n));
  for (let r = 0; r < i.count; r++) {
    a.fromBufferAttribute(i, r);
    let s = a.y,
      c = Math.hypot(a.x, a.z),
      l = Math.atan2(a.z, a.x),
      u = c;
    c > 0.3 &&
      ((u += 0.03 * o(s, -0.38, 0.04) + 0.035 * o(s, t / 2 - 0.14, 0.05) + 0.012 * o(s, t / 2 - 0.26, 0.02)),
      (u += e(a.x * 4, s * 4, a.z * 4) * 0.01));
    let d = s,
      f = Math.atan2(Math.sin(l - 0.9), Math.cos(l - 0.9)),
      p = smoothstep(0.55, 0, Math.abs(f)) * smoothstep(t / 2 - 0.45, t / 2, s);
    d -= p * (0.28 + e(l * 5, s * 6, 1) * 0.12);
    let m = c > 1e-4 ? u / c : 1;
    i.setXYZ(r, a.x * m, d + n + t / 2, a.z * m - 0.08);
  }
  r.computeVertexNormals();
  let s: BufferGeometry[] = [r];
  for (let e = 0; e < 3; e++) {
    let t = 0.62 + e * 0.22;
    for (let e of [-1, 1]) {
      let r: Vector3[] = [];
      for (let i = 0; i <= 16; i++) {
        let a = i / 16,
          o = Math.PI / 2 + e * lerp(2.35, 0.06, a),
          s = 0.69 + (t - n) * 0.09 + 0.035;
        r.push(
          new Vector3(Math.cos(o) * s, t + 0.1 * smoothstep(0.7, 1, a) - 0.03 * a, Math.sin(o) * s - 0.08),
        );
      }
      let i = new CatmullRomCurve3(r);
      s.push(
        createTubeGeometry(i, {
          segments: 48,
          radial: 8,
          radius: (e) => lerp(0.02, 0.048, e) * (1 - smoothstep(0.96, 1, e) * 0.6),
        }),
      );
    }
  }
  for (let e = 0; e < 40; e++) {
    let t = (e / 40) * Math.PI * 2,
      n = Math.atan2(Math.sin(t - 0.9), Math.cos(t - 0.9));
    if (Math.abs(n) < 0.5) continue;
    let r = new BoxGeometry(0.07, 0.17, 0.035, 1, 3, 1);
    keepAttributes(r);
    let i = new Matrix4().makeRotationY(-t + Math.PI / 2);
    i.setPosition(Math.cos(t) * 0.76, 1.31, Math.sin(t) * 0.76 - 0.08);
    r.applyMatrix4(i);
    s.push(r);
  }
  return s;
}
function createBeardGeometry(e: Noise3) {
  let t: BufferGeometry = new BoxGeometry(1, 1, 1, 56, 72, 10);
  keepAttributes(t, [`position`]);
  t = mergeVertices(t);
  let n = t.attributes.position,
    r = new Vector3();
  for (let t = 0; t < n.count; t++) {
    r.fromBufferAttribute(n, t);
    let i = r.x,
      a = r.y + 0.5,
      o = r.z,
      s = i * lerp(1, 1.3, a ** 0.7),
      c = -0.3 + 0.34 * smoothstep(0.28, 0.62, Math.abs(s)),
      l = lerp(-1.6 + e(s * 3, 0.5, 2) * 0.09 + Math.abs(s) * 0.12, c, a),
      u = lerp(0.44, 0.66, a),
      d = lerp(0.26, 0.1, a) + o * u;
    if (o > 0.2) {
      let e = smoothstep(0.2, 0.5, o);
      d += 0.1 * (1 - Math.min(1, (2 * i) ** 2)) * e;
      let t = ((l + 0.4) / 0.35) % 1,
        n =
          0.013 *
          Math.sin(s * 62 + Math.sin(l * 9) * 0.6) *
          smoothstep(0.1, 0.35, Math.abs(((t + 1) % 1) - 0.5));
      d += n * e;
    }
    n.setXYZ(t, s, l, d);
  }
  return (t.computeVertexNormals(), t);
}
function createNapeHairGeometry(e: Noise3) {
  let t: BufferGeometry = new BoxGeometry(1, 1, 1, 40, 50, 8);
  keepAttributes(t, [`position`]);
  t = mergeVertices(t);
  let n = t.attributes.position,
    r = new Vector3();
  for (let t = 0; t < n.count; t++) {
    r.fromBufferAttribute(n, t);
    let i = r.x,
      a = r.y + 0.5,
      o = r.z,
      s = i * lerp(1.42, 1.2, a),
      c = lerp(-1.3 + e(i * 4, 3, 1) * 0.08, 0.35, a),
      l = lerp(-0.62, -0.3, o + 0.5) - 0.12 * (1 - (2 * i) ** 2) * +(o < 0) - 0.08 * a,
      u = 0.012 * Math.sin(s * 55) * (o < 0 ? 1 : 0.3);
    n.setXYZ(t, s, c, l + u);
  }
  return (t.computeVertexNormals(), t);
}
function createMoustacheGeometries() {
  let e: BufferGeometry[] = [];
  for (let t of [-1, 1]) {
    let n = [
      new Vector3(t * 0.01, -0.2, 0.76),
      new Vector3(t * 0.16, -0.22, 0.74),
      new Vector3(t * 0.3, -0.29, 0.66),
      new Vector3(t * 0.4, -0.39, 0.55),
      new Vector3(t * 0.43, -0.47, 0.5),
    ];
    e.push(
      createTubeGeometry(new CatmullRomCurve3(n), {
        segments: 40,
        radial: 10,
        radius: (e) => lerp(0.05, 0.028, e),
      }),
    );
  }
  return e;
}
export function createBust(e = 3) {
  let t = createPerlin3(e),
    n = [
      createFaceGeometry(t),
      ...createHeaddressGeometry(t),
      createBeardGeometry(t),
      createNapeHairGeometry(t),
      ...createMoustacheGeometries(),
    ],
    r = new SphereGeometry(0.09, 16, 12);
  keepAttributes(r);
  r.translate(0, 1.42, -0.08);
  n.push(r);
  let i = mergeGeometries(
    n.map((e) => keepAttributes((e.index, e), [`position`, `normal`])),
    false,
  );
  i.computeBoundingSphere();
  let a: BustCurl[] = [];
  [-0.56, -0.9, -1.24, -1.52].forEach((e, t) => {
    let n = (e + 1.6) / 1.3,
      r = lerp(1, 1.3, Math.max(0, n) ** 0.7) - 0.14,
      i = Math.round(r / 0.15);
    for (let o = 0; o < i; o++) {
      let s = (o + 0.5) / i - 0.5 + (t % 2 ? 0.5 / i : 0) * 0.6,
        c = s * r,
        l = lerp(0.44, 0.66, n),
        u = lerp(0.26, 0.1, n) + l * 0.5 + 0.1 * (1 - Math.min(1, ((2 * s) / (r / 1.2)) ** 2)) + 0.02;
      a.push({
        p: new Vector3(c, e, u),
        n: new Vector3(c * 0.5, -0.1, 1).normalize(),
        s: 1 + (t === 0 ? -0.1 : 0),
        spin: o * 1.7 + t,
      });
    }
  });
  for (let e = 0; e < 10; e++) {
    let t = (e + 0.5) / 10 - 0.5;
    a.push({
      p: new Vector3(t * 1.25, -1.24, -0.72 + Math.abs(t) * 0.2),
      n: new Vector3(t * 0.4, -0.2, -1).normalize(),
      s: 1.05,
      spin: e * 2.1,
    });
  }
  for (let e of [-1, 1]) {
    for (let t = 0; t < 4; t++)
      a.push({
        p: new Vector3(e * 0.66, 0.05 - t * 0.2, 0.05 - t * 0.02),
        n: new Vector3(e, 0, 0.35).normalize(),
        s: 0.9,
        spin: t,
      });
    a.push({
      p: new Vector3(e * 0.45, -0.5, 0.5),
      n: new Vector3(e * 0.5, -0.2, 1).normalize(),
      s: 0.75,
      spin: 0.3,
    });
  }
  return {
    geometry: i,
    curls: a,
    curlGeometry: createCurlGeometry({
      r0: 0.078,
      tube: 0.027,
    }),
  };
}

export type Bust = ReturnType<typeof createBust>;
