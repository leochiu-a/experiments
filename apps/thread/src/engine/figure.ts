import {
  CanvasTexture,
  Color,
  Euler,
  Group,
  Matrix4,
  Quaternion,
  SRGBColorSpace,
  Sprite,
  SpriteMaterial,
  Vector2,
  Vector3,
} from "three";
import type { Bone, Camera, MeshStandardMaterial, Object3D, Raycaster, SkinnedMesh } from "three";
import { buildMannequin } from "./mannequin";
import type { MannequinModel } from "./mannequin";
import { BONE_NAMES, DEG, EMBRYO_POSE, FLY_POSE, POWER_POSE } from "./figure-poses";
import type { BoneName } from "./figure-poses";
import type { Pointer } from "./input";
import { injectGlsl, patchMaterial } from "./material-patch";
import { clamp, damp, lerp, smoothstep } from "./math";

/** A bone's rest pose: local and world rotation, world position, and (for the bones that aim) its forward axis. */
interface RestBone {
  L0: Quaternion;
  W0: Quaternion;
  W0inv: Quaternion;
  pos: Vector3;
  /** The bone's forward direction in its own frame, for the bones that turn to look or reach. */
  fLocal?: Vector3;
}

/** How far the figure reaches, kicks, opens up and looks, eased each frame. */
export interface FigureControl {
  reachL: number;
  reachR: number;
  kick: number;
  open: number;
  lookW: number;
}

export interface FigureState {
  /** True once the model is built; everything below that is null or empty until then is set. */
  ready: boolean;
  charge: number;
  model: Group | null;
  bones: Record<string, Bone>;
  rest: Record<string, RestBone>;
  head: Bone | null;
  eyes: Sprite[];
  halos: Sprite[];
  ctrl: FigureControl;
}

/** What the figure's update takes each frame. */
export interface FigureFrame {
  t: number;
  dt: number;
  raycaster: Raycaster;
  input: Pointer;
  camera: Camera;
  awake?: number;
  fly?: number;
  stir?: number;
}

const isSkinnedMesh = (o: Object3D): o is SkinnedMesh => "isSkinnedMesh" in o && !!o.isSkinnedMesh;

function createGlowTexture() {
  let e = document.createElement(`canvas`);
  e.width = e.height = 128;
  let t = e.getContext(`2d`)!,
    n = t.createRadialGradient(64, 64, 0, 64, 64, 64);
  n.addColorStop(0, `rgba(255,255,255,1)`);
  n.addColorStop(0.18, `rgba(255,245,190,0.85)`);
  n.addColorStop(0.45, `rgba(255,210,60,0.25)`);
  n.addColorStop(1, `rgba(255,190,20,0)`);
  t.fillStyle = n;
  t.fillRect(0, 0, 128, 128);
  let r = new CanvasTexture(e);
  return ((r.colorSpace = SRGBColorSpace), r);
}
export function createFigure({ scale: t = 2 }: { scale?: number } = {}) {
  let n = new Group(),
    r = new Group();
  n.add(r);
  let i = {
      uRim: {
        value: 0,
      },
      uRimCol: {
        value: new Color(`#b9b2ff`),
      },
      uShade: {
        value: 1,
      },
      uSpec: {
        value: 0.12,
      },
      uCharge: {
        value: 0,
      },
      uChargeT: {
        value: 0,
      },
      uYRange: {
        value: new Vector2(0, 1),
      },
      uSSS: {
        value: 1,
      },
    },
    a: FigureState = {
      ready: false,
      charge: 0,
      model: null,
      bones: {},
      rest: {},
      head: null,
      eyes: [],
      halos: [],
      ctrl: {
        reachL: 0,
        reachR: 0,
        kick: 0,
        open: 0,
        lookW: 0,
      },
    },
    // Our mannequin (mannequin.js) in place of the original's scanned figure.
    o = Promise.resolve().then(() => {
      try {
        u(buildMannequin());
      } catch (e) {
        console.error(e);
      }
    }),
    s: SpriteMaterial,
    c: SpriteMaterial,
    l: SkinnedMesh | undefined;
  function u(e: MannequinModel) {
    let n = e.scene;
    n.traverse((e) => {
      isSkinnedMesh(e) && !l && (l = e);
    });
    if (!l) return;
    n.updateMatrixWorld(true);
    let o: Record<string, Bone> = {};
    for (let e of l.skeleton.bones) o[e.name] = e;
    let u = new Quaternion();
    for (let e of BONE_NAMES) {
      let t = o[e];
      t &&
        (t.getWorldQuaternion(u),
        (a.rest[e] = {
          L0: t.quaternion.clone(),
          W0: u.clone(),
          W0inv: u.clone().invert(),
          pos: t.getWorldPosition(new Vector3()),
        }));
    }
    let d = (e: BoneName, t: Vector3) => t.clone().applyQuaternion(a.rest[e].W0inv).normalize();
    a.rest.head.fLocal = d(`head`, new Vector3(0, 0, 1));
    a.rest.neck.fLocal = d(`neck`, new Vector3(0, 0, 1));
    for (let e of [`L`, `R`] as const) {
      let t = a.rest[`upper_arm${e}`],
        n = a.rest[`forearm${e}`];
      t.fLocal = d(`upper_arm${e}`, n.pos.clone().sub(t.pos));
    }
    a.bones = o;
    let f = o.head,
      p = new Matrix4().copy(f.matrixWorld).invert(),
      m = createGlowTexture();
    s = new SpriteMaterial({
      map: m,
      color: new Color(0, 0, 0),
      blending: 2,
      depthWrite: false,
      depthTest: false,
      fog: false,
    });
    c = new SpriteMaterial({
      map: m,
      color: new Color(0, 0, 0),
      blending: 2,
      depthWrite: false,
      depthTest: false,
      fog: false,
    });
    for (let e of [-0.039, 0.039]) {
      let t = new Vector3(e, 0.8, 0.128).applyMatrix4(p),
        n = new Sprite(s);
      n.position.copy(t);
      n.scale.setScalar(0.05);
      n.renderOrder = 31;
      f.add(n);
      a.eyes.push(n);
      let r = new Sprite(c);
      r.position.copy(t);
      r.renderOrder = 30;
      f.add(r);
      a.halos.push(r);
    }
    a.head = f;
    // (the mannequin's own material)
    let h = l.material as MeshStandardMaterial;
    h.side = 2;
    h.metalness = 0;
    h.roughness = 1;
    `specularIntensity` in h && (h.specularIntensity = 0.1);
    `clearcoat` in h && (h.clearcoat = 0);
    `sheen` in h && (h.sheen = 0);
    h.envMapIntensity = 0.35;
    h.color.setScalar(0.72);
    l.geometry.computeBoundingBox();
    i.uYRange.value.set(l.geometry.boundingBox!.min.y, l.geometry.boundingBox!.max.y);
    patchMaterial(h, {
      key: `figure-skin`,
      uniforms: i,
      keyShade: 0.5,
      vertex: (e: string) => (
        (e = injectGlsl(e, `#include <common>`, `varying vec3 vObjP;`)),
        injectGlsl(e, `#include <begin_vertex>`, `vObjP = position;`)
      ),
      fragment: (e: string) => (
        (e = injectGlsl(
          e,
          `#include <common>`,
          `uniform float uRim, uShade, uSpec, uCharge, uChargeT, uSSS; uniform vec3 uRimCol; uniform vec2 uYRange; varying vec3 vObjP; float gSkin = 0.0;`,
        )),
        (e = injectGlsl(
          e,
          `#include <color_fragment>`,
          `
          diffuseColor.rgb *= uShade;
          {
            vec3 al = diffuseColor.rgb;
            float mx = max(al.r, max(al.g, al.b)), mn = min(al.r, min(al.g, al.b));
            float sat = (mx - mn) / max(mx, 1e-4);
            gSkin = smoothstep(-0.005, 0.02, al.r - al.g) * smoothstep(-0.005, 0.01, al.g - al.b)
                  * smoothstep(0.22, 0.42, sat) * smoothstep(0.004 * uShade, 0.03 * uShade, mx);
          }
        `,
        )),
        (e = injectGlsl(
          e,
          `#include <lights_physical_pars_fragment>`,
          `
          void RE_Direct_Skin( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
            RE_Direct_Physical( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
            if ( gSkin * uSSS > 0.001 ) {
              float nl = dot( geometryNormal, directLight.direction );
              vec3 w = vec3( 0.55, 0.28, 0.2 );
              vec3 wrapD = max( ( vec3( nl ) + w ) / ( 1.0 + w ) - vec3( saturate( nl ) ), vec3( 0.0 ) );
              float tr = pow( saturate( dot( geometryViewDir, -normalize( directLight.direction + geometryNormal * 0.4 ) ) ), 3.0 );
              vec3 sss = ( wrapD + tr * vec3( 0.55, 0.16, 0.08 ) ) * directLight.color;
              reflectedLight.directDiffuse += sss * BRDF_Lambert( material.diffuseColor ) * gSkin * uSSS;
            }
          }
          #undef RE_Direct
          #define RE_Direct RE_Direct_Skin
        `,
        )),
        (e = injectGlsl(
          e,
          `#include <emissivemap_fragment>`,
          `
          float rim = pow(1.0 - saturate(abs(dot(normal, normalize(vViewPosition)))), 3.0);
          totalEmissiveRadiance += uRimCol * rim * uRim;
          if (uCharge > 0.001) {
            // a surge of light climbs him, feet to crown, over and over (faster as the
            // charge builds); veins of it flicker where the surge is, the silhouette holds
            // a faint edge of it, and the rest of him stays dark
            float hy = clamp((vObjP.y - uYRange.x) / max(1e-3, uYRange.y - uYRange.x), 0.0, 1.0);
            float wob = fbm3(vObjP * 6.0 + vec3(0.0, -uChargeT * 0.6, 0.0)) * 0.06;
            float front = fract(uChargeT * 0.12) * 1.2 - 0.1;
            float dh = hy + wob - front;
            float surge = exp(-dh * dh / 0.003);
            float trail = smoothstep(0.0, -0.08, dh) * smoothstep(-0.45, -0.08, dh) * 0.05;
            float veins = pow(1.0 - abs(fbm3(vObjP * 8.0 + vec3(0.0, -uChargeT * 0.9, 0.0))), 24.0);
            float fr = pow(1.0 - saturate(abs(dot(normal, normalize(vViewPosition)))), 3.0);
            vec3 ec = mix(vec3(0.55, 0.42, 1.0), vec3(1.0, 0.86, 0.6), smoothstep(0.5, 1.0, uCharge));
            totalEmissiveRadiance += ec * uCharge * (fr * 0.45 + surge * (0.35 + veins * 1.8) + trail) * 1.1;
          }
        `,
        )),
        injectGlsl(
          e,
          `#include <lights_fragment_end>`,
          `
          reflectedLight.directSpecular *= uSpec;
          reflectedLight.indirectSpecular *= uSpec;
          reflectedLight.indirectDiffuse *= mix(vec3(1.0), vec3(1.14, 0.95, 0.9), gSkin * uSSS);
        `,
        )
      ),
    });
    l.castShadow = l.receiveShadow = true;
    l.frustumCulled = false;
    n.scale.setScalar(t);
    r.add(n);
    a.model = n;
    a.ready = true;
  }
  let d = new Euler(),
    f = new Quaternion(),
    p = new Quaternion(),
    m: Record<string, number[]> = {};
  function h() {
    for (let e of BONE_NAMES) {
      let t = a.bones[e],
        n = a.rest[e];
      if (!t || !n) continue;
      let r = m[e];
      d.set(r[0] * DEG, r[1] * DEG, r[2] * DEG, `YXZ`);
      f.setFromEuler(d);
      p.copy(n.W0inv).multiply(f).multiply(n.W0);
      t.quaternion.copy(n.L0).multiply(p);
    }
  }
  let g = new Vector3(),
    _ = new Quaternion(),
    v = new Quaternion(),
    y = new Vector3(),
    b = new Vector3(),
    x = new Quaternion(),
    S = new Quaternion();
  function C(e: BoneName, t: Vector3, n: number, r: number) {
    let i = a.bones[e],
      o = a.rest[e];
    if (!i || !o || !o.fLocal || n <= 0.001) return;
    i.updateWorldMatrix(true, false);
    i.getWorldPosition(g);
    i.getWorldQuaternion(_);
    y.copy(o.fLocal).applyQuaternion(_);
    b.copy(t).sub(g).normalize();
    let s = y.angleTo(b);
    if (s < 1e-4) return;
    x.setFromUnitVectors(y, b);
    let c = Math.min(n, r / s);
    x.slerpQuaternions(S, x, c);
    i.parent!.getWorldQuaternion(v);
    i.quaternion.copy(v.invert().multiply(x).multiply(_));
  }
  let w = new Vector3(),
    T = new Vector3(),
    E = new Vector3(),
    D = new Vector3(),
    O = new Vector3(),
    k = 0;
  function A({
    t: e,
    dt: t,
    raycaster: n,
    input: i,
    camera: o,
    awake: l = 0,
    fly: u = 0,
    stir: d = 1,
  }: FigureFrame) {
    if (!a.ready || !Number.isFinite(o.position.x + n.ray.direction.x)) return;
    let f = a.ctrl,
      key: keyof FigureControl;
    for (key in f) Number.isFinite(f[key]) || (f[key] = 0);
    Number.isFinite(a.charge) || (a.charge = 0);
    let p = smoothstep(0, 1, l),
      g = smoothstep(0, 1, u),
      v = (1 - p) * d,
      // (ready: the head and the model are there)
      head = a.head!;
    head.getWorldPosition(T);
    let y = n.ray,
      b = Math.max(0, T.clone().sub(y.origin).dot(y.direction));
    w.copy(y.origin).addScaledVector(y.direction, b);
    E.copy(w);
    r.worldToLocal(E);
    let x = a.model!.scale.x;
    E.divideScalar(x);
    let S = clamp(1 - w.distanceTo(T) / (4 * x), 0, 1),
      A = S * S * (0.3 + i.energy * 0.9) * v;
    f.reachL = damp(f.reachL, smoothstep(0.05, 0.5, E.x) * A, 3, t);
    f.reachR = damp(f.reachR, smoothstep(-0.05, -0.5, E.x) * A, 3, t);
    f.kick = damp(f.kick, (smoothstep(-0.1, -0.9, E.y) + i.energy * 0.35) * v, 3, t);
    f.open = damp(f.open, (S * 0.6 + i.energy * 0.25) * v, 2, t);
    f.lookW = damp(f.lookW, (0.1 + S * S * 0.6) * v, 2, t);
    k += t * (1.25 + p * 0.5);
    let j = Math.sin(k) * (2.2 + p * 1.2 * (1 - g)),
      M = Math.sin(e * 2.6) * i.energy * 5 * v;
    for (let e of BONE_NAMES) {
      let t = EMBRYO_POSE[e],
        n = POWER_POSE[e],
        r = FLY_POSE[e];
      m[e] = [0, 1, 2].map((e) => lerp(lerp(t[e], n[e], p), r[e], g));
    }
    for (let e of [`spine`, `spine1`, `chest`]) m[e][0] *= 1 - f.open * 0.3;
    m.chest[0] += j;
    m.forearmL[0] += f.reachL * 50;
    m.forearmL[1] += f.reachL * 45;
    m.upper_armL[0] -= f.reachL * 26;
    m.upper_armL[1] += f.reachL * 22;
    m.forearmR[0] += f.reachR * 50;
    m.forearmR[1] -= f.reachR * 45;
    m.upper_armR[0] -= f.reachR * 26;
    m.upper_armR[1] -= f.reachR * 22;
    m.thighL[0] += f.kick * 20 + M;
    m.thighR[0] += f.kick * 14 - M;
    m.shinL[0] -= f.kick * 34;
    m.shinR[0] -= f.kick * 26;
    m.thighL[0] += Math.sin(e * 2.3) * 4 * g;
    m.thighR[0] += Math.sin(e * 2.3 + 2.2) * 4 * g;
    m.footL[0] += Math.sin(e * 1.7) * 6;
    m.footR[0] += Math.sin(e * 1.9 + 1) * 6;
    let N = 0.18 * v + 0.35 * p * (1 - g) + g,
      ee = (t: "L" | "R", n: number) => {
        let r = (t: number, r: number, i = 0.9) => Math.sin(e * i + n - t) * r * N;
        m[`shoulder` + t][2] += r(0, 3);
        m[`upper_arm` + t][0] += r(0.5, 9);
        m[`upper_arm` + t][2] += r(0.9, 6, 0.7) * (t === `L` ? 1 : -1);
        m[`forearm` + t][0] += r(1.3, 12);
        m[`forearm` + t][1] += r(1.7, 6, 0.7);
        m[`hand` + t][0] += r(2.2, 16);
        m[`hand` + t][2] += r(2.6, 8, 1.1);
      };
    ee(`L`, 0);
    ee(`R`, 1.9);
    h();
    r.updateMatrixWorld(true);
    v > 0.01 &&
      (C(`neck`, w, f.lookW * 0.4, 40 * DEG),
      C(`head`, w, f.lookW * 0.85, 60 * DEG),
      C(`upper_armL`, w, f.reachL * 0.45, 50 * DEG),
      C(`upper_armR`, w, f.reachR * 0.45, 50 * DEG));
    let P = smoothstep(0.35, 0.8, l) * (1 - g);
    P > 0.01 && (C(`neck`, o.position, P * 0.4, 30 * DEG), C(`head`, o.position, P * 0.9, 50 * DEG));
    a.charge = damp(a.charge, smoothstep(0.45, 1, l), 3, t);
    let te = smoothstep(0.3, 0.85, l);
    head.getWorldPosition(T);
    D.copy(o.position).sub(T).normalize();
    O.copy(a.rest.head.fLocal!).applyQuaternion(head.getWorldQuaternion(_));
    let ne = smoothstep(-0.05, 0.35, O.dot(D)),
      re = te * (1 + a.charge * 0.5) * ne;
    s.color.setRGB(4.6 * re, 3.8 * re, 0.8 * re);
    c.color.setRGB(1.4 * re, 1 * re, 0.12 * re);
    for (let e of a.eyes) e.scale.setScalar((0.012 + te * 0.014 + 0) / x);
    for (let e of a.halos) e.scale.setScalar((0.025 + te * 0.04 + a.charge * 0.015 + 0) / x);
  }
  return {
    group: n,
    root: r,
    uniforms: i,
    ready: o,
    state: a,
    update: A,
    poses: {
      EMBRYO: EMBRYO_POSE,
      POWER: POWER_POSE,
      FLY: FLY_POSE,
    },
    eyesWorld(e = new Vector3()) {
      return a.ready
        ? e
            .copy(a.eyes[0].getWorldPosition(new Vector3()))
            .add(a.eyes[1].getWorldPosition(new Vector3()))
            .multiplyScalar(0.5)
        : e.copy(n.position);
    },
    bonePoints(e: Object3D) {
      let t: Vector3[] = [];
      if (!a.ready) return t;
      e.updateWorldMatrix(true, true);
      for (let n of BONE_NAMES)
        a.bones[n] && t.push(e.worldToLocal(a.bones[n].getWorldPosition(new Vector3())));
      return t;
    },
  };
}

export type Figure = ReturnType<typeof createFigure>;
