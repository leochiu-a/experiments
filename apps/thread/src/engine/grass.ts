import {
  BufferGeometry,
  Color,
  Euler,
  Float32BufferAttribute,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  Quaternion,
  Vector3,
  Vector4,
} from "three";
import type { ColorRepresentation } from "three";
import { injectGlsl, patchMaterial } from "./material-patch";
import { mulberry32 } from "./math";
import type { Placer } from "./rocks";

/** Blades grown in tufts: `n` blades within radius `r` of each placed point. */
export interface GrassTuft {
  n: number;
  r: number;
}

export interface GrassOptions {
  count?: number;
  seed?: number;
  /** Where each blade (or tuft) stands. */
  placer: Placer;
  /** The ground height at (x, z), for the blades of a tuft. */
  ground?: ((x: number, z: number) => number) | null;
  tuft?: GrassTuft | null;
  hMin?: number;
  hMax?: number;
  width?: number;
  lean?: number;
  base?: ColorRepresentation;
  tipA?: ColorRepresentation;
  tipB?: ColorRepresentation;
  glow?: ColorRepresentation;
  glowAmt?: number;
  rim?: number;
  wind?: number;
}

const GRASS_HEIGHT_SCALE = 3;
const GRASS_PROJECT_VERTEX = `
  vec3 base = (modelMatrix * vec4(aRoot.xyz, 1.0)).xyz;
  float hgt = aRoot.w;
  float kk = clamp(position.y, 0.0, 1.0);
  kk *= kk;
  // the cursor parts the grass: the push grows from nothing on the ray itself (so a blade
  // right under it never flips from one side to the other) to its peak a little way out,
  // then fades — smooth everywhere, however the hand moves
  float cd, ca;
  vec3 away = cursorAway(base + vec3(0.0, hgt * 0.6, 0.0), cd, ca);
  float push = cd * exp(-cd * cd / 2.6) * 1.6 * (0.45 + uCursorVel * 1.3);
  // wind: two slow swells rolling across the field and a flutter of each blade's own
  float ph = dot(base.xz, vec2(0.62, 0.39));
  vec3 wind = vec3(sin(uTime * 0.9 + ph) + 0.45 * sin(uTime * 1.9 + base.z * 0.7 + aVar * 6.28), 0.0,
                   cos(uTime * 0.7 + ph * 0.8) + 0.45 * sin(uTime * 2.3 + base.x * 0.6 + aVar * 3.1)) * 0.075;
  away.y = 0.0;
  vec3 disp = (wind * uWind + away * push) * hgt * kk * 1.4;
  if (uShockA > 0.001) {
    vec2 sv = base.xz - uShock.xz;
    float sd = length(sv);
    float band = exp(-pow((sd - uShock.w) / 0.9, 2.0)) + 0.35 * smoothstep(uShock.w, 0.0, sd);
    disp.xz += sv / max(sd, 1e-3) * band * uShockA * hgt * kk * 2.4;
  }
  // the lens parts the grass: when the camera is down among the blades, the ones round it
  // lean away and duck, as they would round a body walking through (so none fills the frame)
  vec3 toC = base - cameraPosition;
  float dC = length(toC.xz);
  float low = smoothstep(hgt * 1.3, hgt * 0.5, cameraPosition.y - base.y);
  float near = (1.0 - smoothstep(0.5, 0.6 + hgt * 1.4, dC)) * low;
  disp.xz += toC.xz / max(dC, 1e-3) * near * hgt * kk * 0.9;
  disp.y -= length(disp) * 0.45 * kk;
  vec4 fw = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
  fw.xyz = mix(fw.xyz, base, near * 0.65);
  fw.xyz += disp;
  vec4 mvPosition = viewMatrix * fw;
  gl_Position = projectionMatrix * mvPosition;
`;
function createBladeGeometry(e = 8) {
  let t: number[] = [],
    n: number[] = [],
    r: number[] = [];
  for (let r = 0; r <= e; r++) {
    let i = r / e,
      a = 0.5 * (1 - i ** 1.5),
      o = i * i * 0.24,
      s = 0.45 - 0.25 * i;
    r < e ? (t.push(-a, i, o, a, i, o), n.push(-0.3, 1, s, 0.3, 1, s)) : (t.push(0, i, o), n.push(0, 1, s));
  }
  for (let t = 0; t < e - 1; t++) {
    let e = t * 2;
    r.push(e, e + 1, e + 2, e + 1, e + 3, e + 2);
  }
  let i = (e - 1) * 2;
  r.push(i, i + 1, i + 2);
  let a = new BufferGeometry();
  a.setAttribute(`position`, new Float32BufferAttribute(t, 3));
  a.setAttribute(`normal`, new Float32BufferAttribute(n, 3));
  a.setIndex(r);
  let o = a.attributes.normal,
    s = new Vector3();
  for (let e = 0; e < o.count; e++) (s.fromBufferAttribute(o, e).normalize(), o.setXYZ(e, s.x, s.y, s.z));
  return a;
}
export function createGrass({
  count: e = 6e3,
  seed: t = 7,
  placer: n,
  ground: r = null,
  tuft: i = null,
  hMin: a = 0.25,
  hMax: o = 0.8,
  width: s = 0.04,
  lean: c = 0.28,
  base: l = `#07070a`,
  tipA: u = `#3a3448`,
  tipB: d = `#2a3a48`,
  glow: f = `#000000`,
  glowAmt: p = 0,
  rim: m = 0.25,
  wind: h = 1,
}: GrassOptions) {
  let g = mulberry32(t),
    _ = createBladeGeometry();
  a *= GRASS_HEIGHT_SCALE;
  o *= GRASS_HEIGHT_SCALE;
  s *= 1.3;
  let v = {
      uWind: {
        value: h,
      },
      uShock: {
        value: new Vector4(0, 0, 0, 0),
      },
      uShockA: {
        value: 0,
      },
      uBase: {
        value: new Color(l),
      },
      uTipA: {
        value: new Color(u),
      },
      uTipB: {
        value: new Color(d),
      },
      uGlow: {
        value: new Color(f),
      },
      uGlowAmt: {
        value: p,
      },
      uRimAmt: {
        value: m,
      },
    },
    y = patchMaterial(
      new MeshLambertMaterial({
        color: `#ffffff`,
        side: 2,
      }),
      {
        key: `grass`,
        uniforms: v,
        keyShadeGlow: true,
        vertex: (e: string) => (
          (e = injectGlsl(
            e,
            `#include <common>`,
            `uniform float uWind, uShockA; uniform vec4 uShock; attribute vec4 aRoot; attribute float aVar; varying float vBY; varying float vVar;`,
          )),
          (e = injectGlsl(e, `#include <begin_vertex>`, `vBY = position.y; vVar = aVar;`)),
          (e = e.replace(`#include <project_vertex>`, GRASS_PROJECT_VERTEX)),
          e.replace(
            `#include <worldpos_vertex>`,
            `
        #if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
          vec4 worldPosition = fw;
        #endif`,
          )
        ),
        fragment: (e: string) => (
          (e = injectGlsl(
            e,
            `#include <common>`,
            `uniform vec3 uBase, uTipA, uTipB, uGlow; uniform float uGlowAmt, uRimAmt; varying float vBY; varying float vVar;`,
          )),
          (e = injectGlsl(
            e,
            `#include <color_fragment>`,
            `
        vec3 tipC = mix(uTipA, uTipB, vVar);
        diffuseColor.rgb = mix(uBase, tipC, smoothstep(0.0, 1.0, vBY)) * (0.4 + 1.0 * fract(vVar * 7.31));
        diffuseColor.rgb *= mix(0.3, 1.0, smoothstep(0.0, 0.45, vBY)); // dark down in the thatch
      `,
          )),
          injectGlsl(
            e,
            `#include <emissivemap_fragment>`,
            `
        float bRim = pow(1.0 - saturate(abs(dot(normal, normalize(vViewPosition)))), 2.0);
        totalEmissiveRadiance += tipC * bRim * uRimAmt * vBY;
        totalEmissiveRadiance += uGlow * uGlowAmt * pow(vBY, 3.0) * (0.35 + 0.65 * vVar);
      `,
          )
        ),
      },
    ),
    b = new InstancedMesh(_, y, e),
    x = new Matrix4(),
    S = new Quaternion(),
    C = new Euler(0, 0, 0, `YXZ`),
    w = new Vector3(),
    T = new Vector3(),
    E = new Vector3(),
    D = new Float32Array(e * 4),
    O = new Float32Array(e),
    k = (
      e: number,
      t: number,
      n: number,
      r: number,
      i: number,
      a: number,
      o: number,
      s: number,
      c: number,
    ) => {
      w.set(t, n, r);
      C.set(o, a, s);
      S.setFromEuler(C);
      E.set(c, i, i);
      x.compose(w, S, E);
      b.setMatrixAt(e, x);
      D[e * 4] = t;
      D[e * 4 + 1] = n;
      D[e * 4 + 2] = r;
      D[e * 4 + 3] = i;
      O[e] = g();
    },
    A = 0;
  for (; A < e;) {
    if ((n(T, g), !i)) {
      let e = a + g() * (o - a);
      k(
        A++,
        T.x,
        T.y - 0.02,
        T.z,
        e,
        g() * 6.283,
        (g() - 0.3) * c,
        (g() - 0.5) * c * 0.6,
        s * (0.7 + g() * 0.6),
      );
      continue;
    }
    let t = 0.75 + g() * 0.5;
    for (let n = 0; n < i.n && A < e; n++) {
      let e = g() * 6.283,
        n = Math.sqrt(g()) * i.r * t,
        l = T.x + Math.cos(e) * n,
        u = T.z + Math.sin(e) * n,
        d = r ? r(l, u) : T.y,
        f = n / (i.r * t),
        p = (a + g() * (o - a)) * t * (1 - f * 0.45);
      k(
        A++,
        l,
        d - 0.03,
        u,
        p,
        Math.atan2(Math.cos(e), Math.sin(e)) + (g() - 0.5) * 0.6,
        c * (0.3 + f * 1.4) * (0.6 + g() * 0.6),
        (g() - 0.5) * 0.2,
        s * (0.7 + g() * 0.6),
      );
    }
  }
  return (
    _.setAttribute(`aRoot`, new InstancedBufferAttribute(D, 4)),
    _.setAttribute(`aVar`, new InstancedBufferAttribute(O, 1)),
    (b.frustumCulled = false),
    (b.receiveShadow = true),
    (b.name = `grass`),
    {
      mesh: b,
      group: b,
      material: y,
      uniforms: v,
    }
  );
}
