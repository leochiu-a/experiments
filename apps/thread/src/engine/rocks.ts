import {
  Euler,
  Group,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Quaternion,
  Vector3,
} from "three";
import type { BufferGeometry, Material, Vector3Like, Vector3Tuple } from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { injectGlsl, patchMaterial } from "./material-patch";
import type { GlslPatch, PatchUniforms } from "./material-patch";
import { createPerlin3, fbmPerlin3, mulberry32 } from "./math";

/** The shape of one rock: a noisy, ridged sphere cut flat by random planes, then scaled. */
export interface RockOptions {
  seed?: number;
  /** Icosahedron subdivision. */
  detail?: number;
  amp?: number;
  freq?: number;
  ridged?: number;
  cuts?: number;
  cutDepth?: number;
  cutJitter?: number;
  scale?: Vector3Tuple;
  micro?: number;
  /** How much of the part beyond a cut is planed away (1: all of it). */
  flat?: number;
}

/** Puts a point in `target`, drawing from `random`. */
export type Placer = (target: Vector3, random: () => number) => void;

/** A field of instanced rocks sharing (a clone of) `material`. */
export interface RockFieldOptions<M extends Material> {
  count?: number;
  seed?: number;
  /** The box rocks are scattered in, centred on the origin, when there is no `placer`. */
  bounds?: Vector3Like;
  sizeMin?: number;
  sizeMax?: number;
  material: M;
  variants?: number;
  detail?: number;
  placer?: Placer;
  spin?: number;
  push?: number;
  rock?: RockOptions;
  /** Rocks circle `center` at `speed`. */
  orbit?: { center: Vector3Tuple; speed: number } | null;
}

export function createRockGeometry({
  seed: e = 1,
  detail: t = 5,
  amp: n = 0.22,
  freq: r = 1.3,
  ridged: i = 0.12,
  cuts: a = 7,
  cutDepth: o = 0.62,
  cutJitter: s = 0.25,
  scale: c = [1, 1, 1],
  micro: l = 0.025,
  flat: u = 0.93,
}: RockOptions = {}) {
  let d: BufferGeometry = new IcosahedronGeometry(1, t);
  d.deleteAttribute(`normal`);
  d.deleteAttribute(`uv`);
  d = mergeVertices(d);
  let f = createPerlin3(e),
    p = mulberry32(e * 31 + 7),
    m: { n: Vector3; d: number }[] = [];
  for (let e = 0; e < a; e++) {
    let e = new Vector3(p() * 2 - 1, p() * 2 - 1, p() * 2 - 1).normalize();
    m.push({
      n: e,
      d: o + p() * s,
    });
  }
  let h = d.attributes.position,
    g = new Vector3(),
    _ = new Vector3();
  for (let e = 0; e < h.count; e++) {
    _.fromBufferAttribute(h, e).normalize();
    let t = 1 + fbmPerlin3(f, _.x * r + 3.1, _.y * r, _.z * r, 4) * n;
    t += i * (0.5 - Math.abs(f(_.x * r * 2.2 + 9, _.y * r * 2.2, _.z * r * 2.2)));
    g.copy(_).multiplyScalar(t);
    for (let e of m) {
      let t = g.dot(e.n);
      t > e.d && g.addScaledVector(e.n, -(t - e.d) * u);
    }
    g.addScaledVector(_, f(g.x * 6 + 1, g.y * 6, g.z * 6) * l);
    g.set(g.x * c[0], g.y * c[1], g.z * c[2]);
    h.setXYZ(e, g.x, g.y, g.z);
  }
  return (d.computeVertexNormals(), d.computeBoundingSphere(), d);
}
export function createRockField<M extends Material>({
  count: e = 200,
  seed: t = 5,
  bounds: n,
  sizeMin: r = 0.3,
  sizeMax: i = 2.2,
  material: a,
  variants: o = 4,
  detail: s = 3,
  placer: c,
  spin: l = 0.08,
  push: u = 1,
  rock: d = {},
  orbit: f = null,
}: RockFieldOptions<M>) {
  let p = mulberry32(t),
    m = new Group(),
    h = Math.ceil(e / o),
    g = {
      uSpin: {
        value: l,
      },
      uPush: {
        value: u,
      },
      uOrbitC: {
        value: new Vector3(...(f ? f.center : [0, 0, 0])),
      },
      uOrbit: {
        value: f ? f.speed : 0,
      },
    },
    _ = a.clone(),
    // patchMaterial and createSurfaceMaterial leave their uniforms and fragment patch on userData.
    v: PatchUniforms = a.userData.uniforms || {},
    y = f
      ? `
        vec3 c0 = instanceMatrix[3].xyz;
        vec2 rel = c0.xz - uOrbitC.xz;
        float rr = length(rel);
        float oa = uTime * uOrbit * (0.45 + aSpin.w * 0.9) / (1.0 + rr * 0.05) + aSpin.z * 0.3;
        float oc = cos(oa), os = sin(oa);
        vec3 shift = vec3(rel.x * oc - rel.y * os - rel.x, sin(uTime * 0.23 + aSpin.x * 40.0) * (0.25 + aSpin.y * 0.6), rel.x * os + rel.y * oc - rel.y);`
      : `
        vec3 shift = vec3(0.0);`;
  patchMaterial(_, {
    uniforms: {
      ...v,
      ...g,
    },
    key: f ? `debris-orbit` : `debris`,
    vertex: (e: string) => (
      (e = injectGlsl(
        e,
        `#include <common>`,
        `
        varying vec3 vObjPos;
        attribute vec4 aSpin;
        uniform float uSpin;
        uniform float uPush;
        uniform vec3 uOrbitC;
        uniform float uOrbit;
        mat3 rotAxis(vec3 a, float t){ float c = cos(t), s = sin(t), k = 1.0 - c;
          return mat3(c + a.x*a.x*k, a.y*a.x*k + a.z*s, a.z*a.x*k - a.y*s,
                      a.x*a.y*k - a.z*s, c + a.y*a.y*k, a.z*a.y*k + a.x*s,
                      a.x*a.z*k + a.y*s, a.y*a.z*k - a.x*s, c + a.z*a.z*k); }
      `,
      )),
      (e = injectGlsl(
        e,
        `#include <beginnormal_vertex>`,
        `
        mat3 R = rotAxis(normalize(aSpin.xyz - 0.5), uTime * uSpin * (0.3 + aSpin.w));
        objectNormal = R * objectNormal;
      `,
      )),
      (e = injectGlsl(
        e,
        `#include <begin_vertex>`,
        `
        vObjPos = position + instanceMatrix[3].xyz * 0.37;
        transformed = R * transformed;
      `,
      )),
      (e = e.replace(
        `#include <project_vertex>`,
        `${y}
        vec4 ic = modelMatrix * vec4(instanceMatrix[3].xyz + shift, 1.0);
        float dist, along;
        vec3 away = cursorAway(ic.xyz, dist, along);
        float sc = length(instanceMatrix[0].xyz);
        float push = exp(-dist * dist / (2.0 + sc * sc * 4.0 + along * 0.05)) * (0.8 + uCursorVel * 2.0) * (1.5 + sc) * uPush;
        vec3 bob = vec3(sin(uTime * 0.21 + aSpin.x * 30.0), sin(uTime * 0.17 + aSpin.y * 30.0), sin(uTime * 0.19 + aSpin.z * 30.0)) * 0.25;
        vec4 mvPosition = vec4(transformed, 1.0);
        mvPosition = instanceMatrix * mvPosition;
        mvPosition.xyz += shift;
        mvPosition = modelMatrix * mvPosition;
        mvPosition.xyz += away * push + bob;
        mvPosition = viewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;
      `,
      )),
      (e = e.replace(
        `#include <worldpos_vertex>`,
        `
        #if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
          vec4 worldPosition = inverse(viewMatrix) * mvPosition;
        #endif
      `,
      )),
      e
    ),
    fragment: a.userData.fragmentPatch as GlslPatch | undefined,
  });
  let b = new Matrix4(),
    x = new Quaternion(),
    S = new Euler(),
    C = new Vector3(),
    w = new Vector3(),
    T: InstancedMesh<BufferGeometry, M>[] = [];
  for (let e = 0; e < o; e++) {
    let a = createRockGeometry({
        seed: t * 13 + e * 7,
        detail: s,
        amp: 0.25,
        cuts: 6 + (e % 3),
        scale: [1, 0.8 + p() * 0.3, 0.9 + p() * 0.2],
        ...d,
      }),
      o = new InstancedMesh(a, _, h),
      l = new Float32Array(h * 4);
    for (let e = 0; e < h; e++) {
      // (without a placer, the bounds are given)
      c ? c(C, p) : C.set((p() - 0.5) * n!.x, (p() - 0.5) * n!.y, (p() - 0.5) * n!.z);
      S.set(p() * 6.28, p() * 6.28, p() * 6.28);
      x.setFromEuler(S);
      let t = r + p() ** 2.2 * (i - r);
      w.set(t, t * (0.7 + p() * 0.5), t * (0.8 + p() * 0.4));
      b.compose(C, x, w);
      o.setMatrixAt(e, b);
      l[e * 4] = p();
      l[e * 4 + 1] = p();
      l[e * 4 + 2] = p();
      l[e * 4 + 3] = p();
    }
    a.setAttribute(`aSpin`, new InstancedBufferAttribute(l, 4));
    o.frustumCulled = false;
    o.castShadow = false;
    o.receiveShadow = false;
    m.add(o);
    T.push(o);
  }
  return {
    group: m,
    meshes: T,
    material: _,
    uniforms: g,
  };
}
