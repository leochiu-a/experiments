import {
  Color,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshPhysicalMaterial,
  ShaderChunk,
  ShaderMaterial,
  Vector3,
  Vector4,
} from "three";
import type { BufferGeometry } from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { NOISE_GLSL } from "./glsl-lib";
import { injectGlsl, patchMaterial } from "./material-patch";

let eggGeometryCache: BufferGeometry | null = null;
function createEggGeometry(e = false) {
  if (!eggGeometryCache) {
    let e: BufferGeometry = new IcosahedronGeometry(1, 30);
    e.deleteAttribute(`normal`);
    e.deleteAttribute(`uv`);
    let t = e.attributes.position,
      n = new Vector3();
    for (let e = 0; e < t.count; e++) {
      n.fromBufferAttribute(t, e);
      let r = 1 - 0.12 * n.y;
      t.setXYZ(e, n.x * r, n.y * 1.24, n.z * r);
    }
    e = mergeVertices(e);
    e.computeVertexNormals();
    eggGeometryCache = e;
  }
  if (!e) return eggGeometryCache;
  let t = eggGeometryCache.clone(),
    // (merged, so indexed)
    n = t.index!.array;
  for (let e = 0; e < n.length; e += 3) {
    let t = n[e + 1];
    n[e + 1] = n[e + 2];
    n[e + 2] = t;
  }
  let r = t.attributes.normal.array;
  for (let e = 0; e < r.length; e++) r[e] = -r[e];
  return t;
}
const EGG_SHELL_GLSL = `
  uniform vec3 uOrigin;
  // cracks: the edges of a 3D cell pattern, spreading over the shell from the side facing
  // the lens as uCrack rises; a second, finer set follows the first
  vec2 cells3(vec3 p){
    vec3 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0;
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
      vec3 g = vec3(float(x), float(y), float(z)); vec3 r = g + hash33(i + g) - f; float d = dot(r, r);
      if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
    }
    return vec2(sqrt(d1), sqrt(d2));
  }
  float crackLines(vec3 obj, float amt){
    if (amt <= 0.0) return 0.0;
    vec3 on = normalize(obj * vec3(1.0, 0.8, 1.0));
    float reach = acos(clamp(dot(on, uOrigin), -1.0, 1.0)) / 3.14159;
    // (the cell patterns are only worked out where the cracks have got to)
    float grow = smoothstep(reach - 0.05, reach + 0.05, amt * 1.25);
    if (grow <= 0.0) return 0.0;
    vec3 q = on * 2.6 + vec3(fbm3(on * 3.0) * 0.35);
    vec2 c = cells3(q);
    float big = 1.0 - smoothstep(0.0, 0.035, c.y - c.x);
    float grow2 = smoothstep(reach - 0.05, reach + 0.05, amt * 1.25 - 0.35);
    float fine = 0.0;
    if (grow2 > 0.0) {
      vec2 c2 = cells3(q * 2.3 + 5.0);
      fine = (1.0 - smoothstep(0.0, 0.025, c2.y - c2.x)) * 0.6;
    }
    return max(big * grow, fine * grow2);
  }
  float dissolveField(vec3 obj, float amt, vec3 seed){
    vec3 on = normalize(obj * vec3(1.0, 0.8, 1.0));
    float d = acos(clamp(dot(on, uOrigin), -1.0, 1.0)) / 3.14159; // 0 facing the lens, 1 behind
    float n = fbm5(on * 2.4 + seed) * 0.5 + 0.5;
    return d * 0.62 + n * 0.38 - (amt * 1.18 - 0.08);
  }
`;
const EGG_SHELL_LAYERS = [
  {
    key: `egg-shell`,
    scale: 1,
    flip: false,
    renderOrder: 2,
    lag: 0,
    seed: [3.1, 7.7, 1.3],
    frost: {
      freq: 3.2,
      rough: 0.18,
      roughVar: 0.12,
      bump: 0.06,
      thick: 0.55,
    },
    mat: {
      color: `#ffffff`,
      ior: 1.52,
      thickness: 1,
      dispersion: 1.1,
      roughness: 0.2,
      attenuationColor: `#ece4ff`,
      attenuationDistance: 3.2,
      specularIntensity: 0.9,
      envMapIntensity: 0.55,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
      iridescence: 0.22,
      iridescenceIOR: 1.3,
      iridescenceThicknessMinimum: 180,
      iridescenceThicknessMaximum: 520,
    },
  },
  {
    key: `egg-mantle`,
    scale: 0.945,
    flip: true,
    renderOrder: 3,
    lag: 0.12,
    seed: [9.4, 2.2, 5.8],
    frost: {
      freq: 1.35,
      rough: 0.2,
      roughVar: 0.26,
      bump: 0.12,
      thick: 0.9,
    },
    mat: {
      color: `#f3ecff`,
      ior: 1.18,
      thickness: 0.55,
      roughness: 0.55,
      attenuationColor: `#cdb6ff`,
      attenuationDistance: 1.8,
      specularIntensity: 0.5,
      envMapIntensity: 0.35,
    },
  },
];
/** The egg's state for a frame: how far it has cracked and shattered, the heartbeat, glow and scan line. */
export interface EggSettings {
  crack?: number;
  shatter?: number;
  beat?: number;
  glow?: number;
  scanY?: number;
  t?: number;
}

export function createEgg() {
  let e = new Group();
  e.name = `egg`;
  let t = {
      uCrack: {
        value: 0,
      },
      uOrigin: {
        value: new Vector3(-0.15, 0.3, 1).normalize(),
      },
      uEdgeCol: {
        value: new Color(`#f0e2ff`).multiplyScalar(3.2),
      },
      uVeinCol: {
        value: new Color(`#d8c2ff`).multiplyScalar(2.2),
      },
      uGlowCol: {
        value: new Color(`#c9a8ff`),
      },
      uGlow: {
        value: 1,
      },
      uScanY: {
        value: 0,
      },
      uScanCol: {
        value: new Color(`#9ff0ff`).multiplyScalar(2.2),
      },
    },
    n = EGG_SHELL_LAYERS.map((n, r) => {
      let i = {
          ...t,
          uDissolve: {
            value: 0,
          },
          uSeed: {
            value: new Vector3(...n.seed),
          },
          uFrost: {
            value: new Vector4(n.frost.freq, n.frost.rough, n.frost.roughVar, n.frost.bump),
          },
          uThick: {
            value: n.frost.thick,
          },
          uOuter: {
            value: +(r === 0),
          },
        },
        a = new MeshPhysicalMaterial({
          transmission: 1,
          metalness: 0,
          side: n.flip ? 2 : 0,
          ...n.mat,
        });
      patchMaterial(a, {
        key: n.key,
        uniforms: i,
        vertex: (e: string) => (
          (e = injectGlsl(e, `#include <common>`, `varying vec3 vObj;`)),
          injectGlsl(e, `#include <begin_vertex>`, `vObj = position;`)
        ),
        fragment: (e: string) => (
          (e = injectGlsl(
            e,
            `#include <common>`,
            `
          uniform float uCrack, uGlow, uScanY, uDissolve, uThick, uOuter;
          uniform vec3 uEdgeCol, uVeinCol, uGlowCol, uScanCol, uSeed;
          uniform vec4 uFrost; // freq, base roughness, roughness spread, bump
          varying vec3 vObj;
          ${EGG_SHELL_GLSL}`,
          )),
          (e = injectGlsl(
            e,
            `#include <clipping_planes_fragment>`,
            `
          float dv = uDissolve > 0.0 ? dissolveField(vObj, uDissolve, uSeed) : 1.0; // (only paid for while it goes)
          if (dv < 0.0) discard;
          // the frost: fbm patches, clearer where it's thin, milky where it's thick
          vec3 fp = vObj * uFrost.x + uSeed;
          float frost = fbm5(fp) * 0.5 + 0.5;
          float grain = fbm3(fp * 5.3 + 11.0);`,
          )),
          (e = injectGlsl(
            e,
            `#include <roughnessmap_fragment>`,
            `
          roughnessFactor = clamp(uFrost.y + (frost - 0.5) * 2.0 * uFrost.z + grain * 0.06, 0.04, 1.0);
          float crk = uOuter > 0.5 ? crackLines(vObj, max(uCrack, 0.5)) : 0.0; // hairline cracks are always there; waking spreads them (the shell's alone)
          roughnessFactor = mix(roughnessFactor, 0.9, crk);`,
          )),
          (e = injectGlsl(
            e,
            `#include <normal_fragment_maps>`,
            `
          vec3 fb = vec3(grain, snoise(fp * 5.3 + vec3(4.2, 19.0, 7.7)), snoise(fp * 5.3 + vec3(13.3, 2.9, 23.1))) * vec3(1.0, 0.8, 0.8);
          normal = normalize(normal + (fb + (frost - 0.5) * 0.6) * uFrost.w);`,
          )),
          (e = e.replace(
            `#include <transmission_fragment>`,
            ShaderChunk.transmission_fragment.replace(
              `material.thickness = thickness;`,
              `material.thickness = thickness * mix(1.0 - uThick * 0.5, 1.0 + uThick, frost);`,
            ),
          )),
          injectGlsl(
            e,
            `#include <emissivemap_fragment>`,
            `
          float fr = pow(1.0 - saturate(abs(dot(normal, normalize(vViewPosition)))), 2.4);
          totalEmissiveRadiance += uGlowCol * (0.05 + fr * 0.7) * uGlow * mix(0.35, 1.0, uOuter);
          // waking: veins of light surface along the lines it will dissolve along
          // waking: cracks run through the shell, lit from inside
          totalEmissiveRadiance += uVeinCol * crk * (0.18 + 1.2 * uCrack) * (1.0 - smoothstep(0.0, 0.5, uDissolve));
          // dissolving: a soft, hot rim where the frost burns away
          float edge = uDissolve > 0.0 ? 1.0 - smoothstep(0.0, 0.035, dv) : 0.0;
          totalEmissiveRadiance += uEdgeCol * edge * mix(0.55, 1.0, uOuter) * (1.0 - smoothstep(0.75, 1.0, uDissolve));
          // the old scan line, still passing over the shell
          float sd = (vObj.y - uScanY) / 0.018; // squared by hand: pow() of a negative is NaN on some GPUs
          totalEmissiveRadiance += uScanCol * exp(-sd * sd) * fr * uOuter * (1.0 - smoothstep(0.0, 0.3, uDissolve));
        `,
          )
        ),
      });
      let o = new Mesh(createEggGeometry(n.flip), a);
      return (
        o.scale.setScalar(n.scale),
        (o.renderOrder = n.renderOrder),
        (o.frustumCulled = false),
        e.add(o),
        {
          m: o,
          u: i,
          lag: n.lag,
        }
      );
    }),
    r = {
      uAmt: {
        value: 1,
      },
      uCol: {
        value: new Color(`#b99cff`).multiplyScalar(0.75),
      },
      uCore: {
        value: new Color(`#f4c8ff`).multiplyScalar(1.3),
      },
      uEdgeCol: t.uEdgeCol,
      uDissolve: {
        value: 0,
      },
      uOrigin: t.uOrigin,
      uSeed: {
        value: new Vector3(5.5, 1.1, 8.3),
      },
      uTime: {
        value: 0,
      },
      uWarm: {
        value: new Color(`#ff5a0c`).multiplyScalar(1.15),
      },
      uWarmTint: {
        value: new Vector3(1, 0.66, 0.46),
      },
      uBeat: {
        value: 0,
      },
    },
    i = new Mesh(
      createEggGeometry(false),
      new ShaderMaterial({
        uniforms: r,
        side: 1,
        vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vObj;
        void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = -mv.xyz; vN = normalize(normalMatrix * normal); vObj = position; gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `uniform float uAmt, uDissolve, uTime, uBeat; uniform vec3 uCol, uCore, uEdgeCol, uSeed, uWarm, uWarmTint; varying vec3 vN; varying vec3 vV; varying vec3 vObj;
        ${NOISE_GLSL}
        ${EGG_SHELL_GLSL}
        void main(){
          float dv = uDissolve > 0.0 ? dissolveField(vObj, uDissolve, uSeed) : 1.0; // (only paid for while it goes)
          if (dv < 0.0) discard;
          float facing = abs(dot(normalize(vN), normalize(vV)));
          // its own frost: slow, milky cells, brighter where the membrane is thin
          vec3 q = vObj * 2.1 + uSeed + vec3(0.0, uTime * 0.03, 0.0);
          float cells = fbm5(q) * 0.5 + 0.5;
          float wisps = fbm3(q * 3.7 - uTime * 0.02) * 0.5 + 0.5;
          float frost = mix(0.78, 1.0, smoothstep(0.2, 0.85, cells)) * mix(0.9, 1.06, wisps);
          vec3 core = uCore * pow(facing, 3.0) * mix(0.85, 1.05, cells);
          // the warm heart: a soft band a little below the middle, seen through the frost,
          // that swells with each beat (the y offset squared by hand: no pow() of a negative)
          // (orange low down, lilac by the crown: a gradient, kept below white so the hue survives the tonemap)
          float warm = smoothstep(1.15, -0.35, vObj.y) * (0.45 + 0.55 * smoothstep(0.05, 0.85, facing));
          vec3 lilac = uCol * (0.22 + 0.78 * smoothstep(-1.2, 0.8, vObj.y)) * frost + core;
          vec3 ember = uWarm * (0.8 + uBeat * 0.6) * mix(0.8, 1.15, wisps) * (0.6 + 0.5 * facing * facing);
          vec3 c = mix(lilac, ember + lilac * uWarmTint * 0.06, warm);
          c *= uAmt;
          // with the lens right up against it the whole frame is this one light: hold it
          // down there, so the frost and the cracks in front of it still read
          c *= mix(0.5, 1.0, smoothstep(3.0, 9.0, length(vV)));
          if (uDissolve > 0.0) c += uEdgeCol * 0.3 * (1.0 - smoothstep(0.0, 0.035, dv)) * (1.0 - smoothstep(0.75, 1.0, uDissolve));
          gl_FragColor = vec4(c, 1.0);
        }`,
      }),
    );
  i.scale.setScalar(0.965);
  e.add(i);
  let a = (e: number, t: number) => Math.min(1, Math.max(0, (e - t) / (1 - t)));
  return {
    group: e,
    outer: n[0].m,
    inner: i,
    uniforms: t,
    set({ crack: i = 0, shatter: o = 0, beat: s = 0, glow: c = 1, scanY: l = 0, t: u = 0 }: EggSettings) {
      t.uCrack.value = i;
      t.uGlow.value = c * (0.85 + s * 0.35);
      t.uScanY.value = l;
      for (let e of n) ((e.u.uDissolve.value = a(o, e.lag)), (e.m.visible = e.u.uDissolve.value < 0.999));
      r.uDissolve.value = a(o, 0.2);
      r.uTime.value = u;
      r.uBeat.value = s;
      r.uAmt.value = (0.8 + s * 0.3 + i * 0.45) * (1 - smoothRange(0.35, 0.95, o) * 0.85);
      e.visible = o < 0.999;
    },
  };
}
function smoothRange(e: number, t: number, n: number) {
  let r = Math.min(1, Math.max(0, (n - e) / (t - e)));
  return r * r * (3 - 2 * r);
}

export type Egg = ReturnType<typeof createEgg>;
