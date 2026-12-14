import {
  BoxGeometry,
  BufferAttribute,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DataTexture,
  Mesh,
  MeshStandardMaterial,
  NearestFilter,
  PlaneGeometry,
  RedFormat,
  RepeatWrapping,
  ShaderMaterial,
  UnsignedByteType,
  Vector3,
} from "three";
import type { BufferGeometry, Curve, IUniform, Texture, Vector3Tuple } from "three";
import { TICKER } from "./content";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { createDust } from "./dust";
import { FOG_GLSL, fogUniforms } from "./fog";
import { createTubeGeometry } from "./geometry-tools";
import { NOISE_GLSL } from "./glsl-lib";
import { injectGlsl, patchMaterial } from "./material-patch";
import { mulberry32 } from "./math";
import { createMist } from "./mist";
import { SHARED_UNIFORMS_GLSL, sharedUniforms } from "./shared-uniforms";
import { World } from "./world";
import type { WorldContext } from "./world";

/** Where the network world hangs: below the threshold's door, turned the same way. */
export interface NetworkPlacement {
  origin: Vector3Tuple;
  yaw: number;
  /** The threshold's door, in the network world's local frame. */
  door: Vector3Tuple;
}

/** The network: a forest of hanging cables over a platform, with tickers scrolling between them. */
export interface NetworkWorld extends World {
  /** Centre of the platform, in the world's local frame. */
  hub: Vector3;
  /** Platform height under a world-space point, or -Infinity off the platform. */
  floorAt: (p: Vector3) => number;
}

interface Ticker {
  m: Mesh;
  lu: { uHover: IUniform<number> };
}

const BITMAP_FONT: Record<string, number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [14, 17, 16, 16, 16, 17, 14],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14],
  J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 17, 25, 21, 19, 17, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 21, 10],
  X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 17, 10, 4, 4, 4],
  Z: [31, 1, 2, 4, 8, 16, 31],
  0: [14, 17, 19, 21, 25, 17, 14],
  1: [4, 12, 4, 4, 4, 4, 14],
  2: [14, 17, 1, 2, 4, 8, 31],
  3: [31, 2, 4, 2, 1, 17, 14],
  4: [2, 6, 10, 18, 31, 2, 2],
  5: [31, 16, 30, 1, 1, 17, 14],
  6: [6, 8, 16, 30, 17, 17, 14],
  7: [31, 1, 2, 4, 8, 8, 8],
  8: [14, 17, 17, 14, 17, 17, 14],
  9: [14, 17, 17, 15, 1, 2, 12],
  ".": [0, 0, 0, 0, 0, 12, 12],
  "-": [0, 0, 0, 31, 0, 0, 0],
  ":": [0, 12, 12, 0, 12, 12, 0],
  "/": [0, 1, 2, 4, 8, 16, 0],
  ">": [8, 4, 2, 1, 2, 4, 8],
  "·": [0, 0, 0, 4, 0, 0, 0],
  "+": [0, 4, 4, 31, 4, 4, 0],
  " ": [0, 0, 0, 0, 0, 0, 0],
};
function makeTickerTexture(e: string): { tex: Texture; rows: number } {
  let t = [...e.toUpperCase()],
    n = t.length * 9,
    r = new Uint8Array(7 * n);
  t.forEach((e, t) => {
    let i = BITMAP_FONT[e] || BITMAP_FONT[` `];
    for (let e = 0; e < 7; e++)
      for (let a = 0; a < 5; a++)
        if (i[e] & (1 << (4 - a))) {
          let i = n - 1 - (t * 9 + 1 + e);
          r[i * 7 + (a + 1)] = 255;
        }
  });
  let i = new DataTexture(r, 7, n, RedFormat, UnsignedByteType);
  return (
    (i.magFilter = i.minFilter = NearestFilter),
    (i.wrapT = RepeatWrapping),
    (i.needsUpdate = true),
    {
      tex: i,
      rows: n,
    }
  );
}
const tickerLines = TICKER;
export function buildNetworkWorld(e: WorldContext, place: NetworkPlacement): NetworkWorld {
  let n = new World({
      id: `network`,
      index: 5,
      origin: place.origin,
      yaw: place.yaw,
    }),
    r = mulberry32(700),
    i = new Vector3(0, 0, -8),
    a: BufferGeometry[] = [],
    o = (e: Curve<Vector3>, t: (u: number) => number, n: number, r: number, i: number, o: number) => {
      let s = createTubeGeometry(e, {
          segments: o,
          radial: 5,
          radius: () => i,
        }),
        c = s.attributes.position.count,
        l = s.attributes.uv,
        u = new Float32Array(c),
        d = new Float32Array(c * 2),
        f = new Float32Array(c),
        p = e.getLength();
      for (let e = 0; e < c; e++) {
        let i = l.getX(e);
        u[e] = t(i);
        d[e * 2] = n;
        d[e * 2 + 1] = r;
        f[e] = i * p;
      }
      s.setAttribute(`aW`, new BufferAttribute(u, 1));
      s.setAttribute(`aSeed`, new BufferAttribute(d, 2));
      s.setAttribute(`aL`, new BufferAttribute(f, 1));
      s.deleteAttribute(`uv`);
      a.push(s);
    };
  for (let e = 0; e < 300; e++) {
    let e = r() * Math.PI * 2,
      t = 2.2 + r() ** 0.7 * 34,
      n = i.x + Math.cos(e) * t,
      a = i.z + Math.sin(e) * t * 1.2,
      s = 14 + r() * 30,
      c = new Vector3((r() - 0.5) * 1.2, 0, (r() - 0.5) * 1.2),
      l: Vector3[] = [];
    for (let e = 0; e <= 6; e++) {
      let t = e / 6;
      l.push(new Vector3(n + c.x * t * t, 34 - s * t, a + c.z * t * t));
    }
    o(new CatmullRomCurve3(l), (e) => e * e, r(), +(r() < 0.28), 0.028 + r() * 0.05, 56);
  }
  for (let e = 0; e < 70; e++) {
    let e = r() * Math.PI * 2,
      t = 4 + r() * 30,
      n = new Vector3(i.x + Math.cos(e) * t, 34 - r() * 4, i.z + Math.sin(e) * t),
      a = e + (r() - 0.5) * 1.2,
      s = t + (r() - 0.5) * 10,
      c = new Vector3(i.x + Math.cos(a) * s, 34 - r() * 4, i.z + Math.sin(a) * s),
      l = 6 + r() * 18,
      u: Vector3[] = [];
    for (let e = 0; e <= 10; e++) {
      let t = e / 10,
        r = n.clone().lerp(c, t);
      r.y -= l * 4 * t * (1 - t);
      u.push(r);
    }
    o(new CatmullRomCurve3(u), (e) => Math.sin(Math.PI * e), r(), +(r() < 0.35), 0.03 + r() * 0.04, 72);
  }
  let s = mergeGeometries(a),
    c = {
      uPulseCol: {
        value: new Color(`#ff3a24`).multiplyScalar(5),
      },
    },
    l = new Mesh(
      s,
      patchMaterial(
        new MeshStandardMaterial({
          color: `#0b0707`,
          roughness: 0.34,
          metalness: 0.55,
        }),
        {
          key: `cables`,
          uniforms: c,
          vertex: (e) => (
            (e = injectGlsl(
              e,
              `#include <common>`,
              `attribute float aW; attribute vec2 aSeed; attribute float aL; varying float vL; varying vec2 vSeed;`,
            )),
            injectGlsl(
              e,
              `#include <begin_vertex>`,
              `
        vec3 wq = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vec3 sway = vec3(snoise(vec3(aSeed.x * 40.0, uTime * 0.18, 0.0)), 0.0, snoise(vec3(aSeed.x * 40.0, uTime * 0.18, 5.0))) * 0.7;
        sway += vec3(sin(uTime * 0.9 + aSeed.x * 30.0 + transformed.y * 0.15), 0.0, cos(uTime * 0.7 + aSeed.x * 20.0)) * 0.12;
        // the cursor parts them in a wide, soft wake: nothing on the ray itself (no snapping
        // from side to side), most a little way out, fading beyond — so a cable bows in one
        // smooth curve instead of kinking
        float cd, ca;
        vec3 away = cursorAway(wq, cd, ca);
        float sw = 5.0 + ca * 0.05;
        float infl = cd * exp(-cd * cd / sw) * inversesqrt(sw) * 2.3 * smoothstep(80.0, 0.0, ca);
        vec3 toCam = wq - cameraPosition;
        float dc = length(toCam.xz);
        vec3 camPush = vec3(toCam.x, 0.0, toCam.z) / max(dc, 1e-3) * exp(-dc * dc / 14.0) * 3.2;
        vec3 wdisp = sway + vec3(away.x, 0.0, away.z) * infl * (1.3 + uCursorVel * 2.6) + camPush;
        transformed += transpose(mat3(modelMatrix)) * wdisp * aW;
        vL = aL; vSeed = aSeed;
      `,
            )
          ),
          fragment: (e) => (
            (e = injectGlsl(
              e,
              `#include <common>`,
              `varying float vL; varying vec2 vSeed; uniform vec3 uPulseCol;`,
            )),
            injectGlsl(
              e,
              `#include <emissivemap_fragment>`,
              `
        float sp = 3.0 + vSeed.x * 5.0;
        float pl = pow(fract(vL * 0.08 - uTime * sp * 0.08 + vSeed.x * 7.0), 18.0);
        float pl2 = pow(fract(vL * 0.21 - uTime * 0.9 + vSeed.x * 3.0), 40.0) * 0.6;
        totalEmissiveRadiance += uPulseCol * (pl + pl2) * vSeed.y;
      `,
            )
          ),
        },
      ),
    );
  l.frustumCulled = false;
  l.castShadow = true;
  n.group.add(l);
  let u = new MeshStandardMaterial({
      color: `#0d0909`,
      roughness: 0.6,
      metalness: 0.5,
    }),
    d: BufferGeometry[] = [];
  for (let e = -3; e <= 3; e++) {
    let t = new BoxGeometry(0.5, 0.5, 90);
    t.translate(e * 10 + i.x, 34.6, i.z);
    d.push(t);
    let n = new BoxGeometry(90, 0.4, 0.4);
    n.translate(i.x, 35.2, i.z + e * 12);
    d.push(n);
  }
  n.group.add(new Mesh(mergeGeometries(d), u));
  let f: Ticker[] = [];
  [
    [-3.4, 9, -14, 0.4],
    [4.2, 11, -18, -0.3],
    [-8.5, 12, -4, 0.8],
    [9.5, 8, -6, -0.9],
    [-2, 13, -28, 0.1],
    [13, 13, -20, -0.5],
    [-13, 10, -22, 0.6],
    [6.5, 7, 6, -0.2],
    [-7, 8, 12, 0.3],
    [2.5, 15, -36, 0],
    [-16, 14, 4, 1.1],
    [17, 11, -2, -1.2],
  ].forEach(([e, t, r, i], a) => {
    let { tex: o, rows: s } = makeTickerTexture(tickerLines[a % tickerLines.length].repeat(2)),
      c = 9 * (16 + (a % 3) * 4),
      l = 0.55,
      d = (c / 7) * l,
      p = {
        uFont: {
          value: o,
        },
        uRows: {
          value: s,
        },
        uVis: {
          value: c,
        },
        uSpeed: {
          value: 6 + (a % 4) * 2.5,
        },
        uCol: {
          value: new Color(`#ff2a18`).multiplyScalar(4.2),
        },
        uHover: {
          value: 0,
        },
        ...sharedUniforms,
        ...fogUniforms,
      },
      m = new Mesh(
        new PlaneGeometry(l, d),
        new ShaderMaterial({
          uniforms: p,
          transparent: true,
          depthWrite: false,
          blending: 2,
          side: 2,
          vertexShader: `varying vec2 vUv; varying vec3 vWorld; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
          fragmentShader: `
          uniform sampler2D uFont; uniform float uRows, uVis, uSpeed, uHover; uniform vec3 uCol;
          varying vec2 vUv; varying vec3 vWorld;
          ${SHARED_UNIFORMS_GLSL}
          ${NOISE_GLSL}
          ${FOG_GLSL}
          void main(){
            vec2 cell = vec2(vUv.x * 7.0, vUv.y * uVis);
            vec2 id = floor(cell);
            vec2 f = fract(cell) - 0.5;
            float row = mod(id.y + floor(uTime * uSpeed * (1.0 + uHover * 2.0)), uRows);
            float on = texture2D(uFont, vec2((id.x + 0.5) / 7.0, (row + 0.5) / uRows)).r;
            float dotm = smoothstep(0.42, 0.28, length(f));
            float halo = exp(-dot(f, f) * 9.0) * 0.35;
            float flick = 0.9 + 0.1 * step(0.97, hash12(vec2(floor(uTime * 20.0), id.y)));
            vec3 col = uCol * (on * (dotm * 1.6 + halo) * flick + dotm * 0.025);
            gl_FragColor = vec4(col * fogTransmittance(cameraPosition, vWorld), 1.0);
          }`,
        }),
      );
    m.position.set(e, t, r);
    m.rotation.y = i;
    m.renderOrder = 18;
    n.group.add(m);
    let h = new Mesh(new BoxGeometry(0.6900000000000001, d + 0.2, 0.12), u);
    h.position.set(e, t, r);
    h.rotation.y = i;
    h.translateZ(-0.08);
    n.group.add(h);
    f.push({
      m,
      lu: p,
    });
  });
  let p = new Mesh(
    new CylinderGeometry(6, 6.2, 0.4, 64),
    patchMaterial(
      new MeshStandardMaterial({
        color: `#0a0707`,
        roughness: 0.3,
        metalness: 0.6,
      }),
      {
        key: `net-plat`,
        fragment: (e) => (
          (e = injectGlsl(e, `#include <common>`, `varying vec3 vPw;`)),
          injectGlsl(
            e,
            `#include <emissivemap_fragment>`,
            `
          vec2 q = vPw.xz;
          float r = length(q);
          float rings = smoothstep(0.03, 0.0, abs(fract(r * 0.8 - uTime * 0.12) - 0.5) - 0.46);
          float spokes = smoothstep(0.02, 0.0, abs(fract(atan(q.y, q.x) / 6.2831853 * 24.0) - 0.5) - 0.47) * step(1.2, r);
          totalEmissiveRadiance += vec3(1.0, 0.12, 0.06) * (rings * 0.9 + spokes * 0.35) * smoothstep(6.0, 1.0, r);
        `,
          )
        ),
        vertex: (e) => (
          (e = injectGlsl(e, `#include <common>`, `varying vec3 vPw;`)),
          injectGlsl(e, `#include <begin_vertex>`, `vPw = position;`)
        ),
      },
    ),
  );
  p.position.set(i.x, -0.2, i.z);
  p.receiveShadow = true;
  n.group.add(p);
  n.slot(`figure`, [i.x + 1.4, 0, i.z + 0.6], {
    rotY: -0.5,
    height: 1.8,
  });
  let m = new Vector3();
  const floorAt = (e: Vector3) => {
    let t = n.group.worldToLocal(m.copy(e));
    return Math.hypot(t.x - i.x, t.z - i.z) < 7 ? n.group.position.y + 0.45 : -1 / 0;
  };
  let h = createDust({
      mode: `float`,
      count: 2400,
      seed: 71,
      center: [i.x, 12, i.z],
      spread: [30, 14, 30],
      size: 0.03,
      color: `#ff4a30`,
      color2: `#ffb098`,
      intensity: 1.3,
      speed: 0.3,
      repel: 2,
    }),
    g = createDust({
      mode: `rise`,
      count: 900,
      seed: 72,
      center: [i.x, -4, i.z],
      spread: [18, 1, 18],
      height: 38,
      size: 0.02,
      color: `#ff6a50`,
      intensity: 2.4,
      speed: -0.9,
      repel: 1,
    }),
    _ = createMist({
      count: 12,
      seed: 73,
      center: [i.x, 1.5, i.z],
      spread: [24, 2, 24],
      sizeMin: 10,
      sizeMax: 20,
      lit: `#8a1208`,
      litMul: 1.1,
      shadow: `#140202`,
      opacity: 0.42,
      density: 0.45,
    });
  n.group.add(h.points, g.points, _.mesh);
  n.addLight([i.x, 22, i.z - 26], `#ff2410`, 1800, 70);
  n.addLight([i.x + 4, 3.5, i.z + 3], `#ff3a22`, 140, 16);
  n.addLight([i.x - 16, 10, i.z + 12], `#ff160a`, 600, 44);
  n.setKey([i.x, 4, i.z], [0.3, 0.9, -0.6], `#ff5a44`, 1.2, 18, 160);
  n.setGlow([i.x, 16, i.z - 30], `#ff2412`, 0.55);
  let v = place.door;
  return (
    n.thread.push(
      n.w(v[0] + 0.5, v[1] - 22, v[2] - 12),
      n.w(2.5, 20, 30),
      n.w(1.2, 8, 18),
      n.w(-1.6, 3.5, 6),
      n.w(0.8, 1.4, -2),
      n.w(i.x, 0.5, i.z + 0.3),
      n.w(i.x, 3, i.z),
      n.w(i.x, 20, i.z),
      n.w(i.x, 60, i.z - 2),
      n.w(i.x, 150, i.z - 20),
    ),
    n.onUpdate(({ raycaster: e, dt: t }) => {
      for (let n of f) {
        let r = e.ray.distanceToPoint(n.m.getWorldPosition(new Vector3()));
        n.lu.uHover.value += (+(r < 3) - n.lu.uHover.value) * Math.min(1, t * 4);
      }
    }),
    Object.assign(n, { hub: i, floorAt })
  );
}
