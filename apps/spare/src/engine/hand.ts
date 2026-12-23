import * as THREE from "three";
import { BASE_PATH } from "@/lib/base-path";
import table from "./hand.json";
import { NOISE } from "./glsl";

// The one hand of the story: scripts/hand.mjs sculpts it, this poses, blends and lights it.

/** Curls per finger, thumb first, in radians from the knuckle to the tip; and how far they fan out. */
export type Pose = {
  curl: [number, number, number][];
  fan: number[];
  wrist: [number, number, number];
};
const same = (c: [number, number, number], fan = 0): Pose => ({
  curl: [[0.1, 0.1, 0.1], c, c, c, c],
  fan: [0, fan, 0, -fan, -fan * 2],
  wrist: [0, 0, 0],
});
export const POSES = {
  open: { ...same([0.05, 0.12, 0.1], 0.09), wrist: [0, 0, 0] },
  /** Loose, the way a hand hangs: each finger a little more bent than the one before. */
  rest: {
    curl: [
      [0.12, 0.2, 0.25],
      [0.3, 0.32, 0.2],
      [0.48, 0.42, 0.28],
      [0.6, 0.5, 0.32],
      [0.62, 0.52, 0.34],
    ],
    fan: [0.02, 0.08, 0.02, -0.03, -0.1],
    wrist: [0.12, 0, 0],
  },
  reach: {
    curl: [
      [-0.05, 0.12, 0.1],
      [-0.06, 0.12, 0.08],
      [0.3, 0.3, 0.2],
      [0.46, 0.42, 0.28],
      [0.5, 0.42, 0.3],
    ],
    fan: [-0.1, 0.1, 0.02, -0.03, -0.12],
    wrist: [-0.12, 0, 0],
  },
  swan: {
    curl: [
      [0.3, 0.2, 0.2],
      [0.55, 0.4, 0.3],
      [0.5, 0.35, 0.25],
      [0.55, 0.4, 0.3],
      [0.6, 0.45, 0.3],
    ],
    fan: [0, 0.02, 0, 0, -0.03],
    wrist: [1.1, 0, 0.1],
  },
  fist: {
    curl: [
      [0.55, 0.6, 0.75],
      [1.45, 1.65, 0.9],
      [1.5, 1.7, 0.9],
      [1.5, 1.7, 0.9],
      [1.45, 1.65, 0.9],
    ],
    fan: [0.1, -0.02, 0, 0, 0.03],
    wrist: [-0.1, 0, 0],
  },
  /** One finger up. */
  point: {
    curl: [
      [0.55, 0.65, 0.7],
      [0.02, 0.05, 0.03],
      [1.45, 1.65, 0.9],
      [1.5, 1.7, 0.9],
      [1.45, 1.65, 0.9],
    ],
    fan: [0.1, 0, 0, 0, 0.03],
    wrist: [0, 0, 0],
  },
  claw: {
    curl: [
      [0.1, 0.4, 0.45],
      [0.12, 0.7, 0.5],
      [0.05, 0.75, 0.5],
      [0.1, 0.7, 0.5],
      [0.15, 0.65, 0.5],
    ],
    fan: [-0.1, 0.16, 0.03, -0.1, -0.24],
    wrist: [-0.2, 0, 0],
  },
} satisfies Record<string, Pose>;
export type PoseName = keyof typeof POSES;

let geometry: THREE.BufferGeometry | null = null;
export async function loadHand() {
  if (geometry) return;
  const response = await fetch(`${BASE_PATH}/models/hand.bin`);
  if (!response.ok) throw new Error(`hand: ${response.status}`);
  const buffer = await response.arrayBuffer();
  const g = new THREE.BufferGeometry();
  const raw = new Int16Array(buffer, table.position, table.count * 4);
  const position = new Float32Array(table.count * 3);
  for (let i = 0; i < table.count; i++)
    for (let k = 0; k < 3; k++) position[i * 3 + k] = (raw[i * 4 + k] / 32767) * table.scale;
  const packed = new THREE.InterleavedBuffer(new Int8Array(buffer, table.normal, table.count * 4), 4);
  g.setAttribute("position", new THREE.BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.InterleavedBufferAttribute(packed, 3, 0, true));
  g.setAttribute("aAo", new THREE.InterleavedBufferAttribute(packed, 1, 3, true));
  g.setAttribute(
    "skinIndex",
    new THREE.BufferAttribute(new Uint8Array(buffer, table.bone, table.count * 4), 4),
  );
  g.setAttribute(
    "skinWeight",
    new THREE.BufferAttribute(new Uint8Array(buffer, table.weight, table.count * 4), 4, true),
  );
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(buffer, table.index, table.indices), 1));
  geometry = g;
}

const vertexShader = /* glsl */ `
#include <common>
#include <skinning_pars_vertex>
attribute float aAo;
varying vec3 vN; varying vec3 vW; varying vec3 vRest; varying float vAo;
void main() {
  #include <skinbase_vertex>
  #include <beginnormal_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vRest = position;
  vAo = aAo;
  vN = mat3(modelMatrix) * objectNormal;
  vec4 w = modelMatrix * vec4(transformed, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const fragmentShader = /* glsl */ `
varying vec3 vN; varying vec3 vW; varying vec3 vRest; varying float vAo;
uniform vec3 uKeyDir, uKey, uFill, uLit, uDeep, uRim, uPoint, uPointColor;
uniform float uSkin, uGrey, uFade, uGain, uOpacity, uRagged;
${NOISE}
void main() {
  vec3 view = normalize(cameraPosition - vW);
  vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
  // Skin is never smooth: fine relief, stronger on the human hand.
  vec3 q = vRest * 34.0;
  float bump = noise3(q) + 0.5 * noise3(q * 2.3);
  vec3 dx = dFdx(vW), dy = dFdy(vW);
  float bx = dFdx(bump), by = dFdy(bump);
  vec3 r1 = cross(dy, n), r2 = cross(n, dx);
  float det = dot(dx, r1);
  vec3 grad = sign(det) * (bx * r1 + by * r2);
  n = normalize(abs(det) * n - grad * mix(0.0003, 0.0007, uSkin));

  float nl = dot(n, uKeyDir);
  float wrap = clamp(nl * 0.6 + 0.4, 0.0, 1.0);
  float ao = 1.0 - vAo * mix(0.75, 0.95, uSkin);
  float fres = pow(1.0 - clamp(dot(n, view), 0.0, 1.0), 2.6);
  vec3 h = normalize(uKeyDir + view);
  float spec = pow(clamp(dot(n, h), 0.0, 1.0), 26.0);
  vec3 toPoint = uPoint - vW;
  float near = 1.0 / (0.35 + dot(toPoint, toPoint) * 1.7);
  float pl = clamp(dot(n, normalize(toPoint)) * 0.65 + 0.35, 0.0, 1.0) * near;

  // Jelly: light runs through it, shade turns to a deep green and then to blue at the edges.
  vec3 jelly = mix(uDeep, uLit, smoothstep(0.16, 1.02, wrap * ao));
  jelly += uLit * 0.14 * pow(wrap, 4.0);
  jelly = mix(jelly, uRim, fres * 0.85);
  jelly = mix(uRim * 0.5 * uFill, jelly, smoothstep(0.0, 0.55, ao));
  jelly += spec * 0.22 * uKey;
  jelly += pl * uPointColor * (uLit + 0.25);

  // Flesh: redder at joints and tips, light bleeding past the terminator.
  float blotch = noise3(vRest * 5.0) * 0.6 + noise3(vRest * 13.0) * 0.4;
  float tips = smoothstep(1.35, 2.1, vRest.y) + smoothstep(0.65, 1.1, vRest.x);
  vec3 albedo = mix(uLit, uDeep, clamp(blotch * 0.55 + tips * 0.3 + vAo * 0.6, 0.0, 1.0));
  vec3 bleed = vec3(clamp(nl * 0.55 + 0.45, 0.0, 1.0), clamp(nl * 0.78 + 0.22, 0.0, 1.0), clamp(nl * 0.86 + 0.14, 0.0, 1.0));
  vec3 flesh = albedo * (bleed * bleed * uKey * ao + uFill * (0.6 + 0.4 * n.y) * ao);
  flesh += uRim * fres * 0.55 * ao + spec * 0.12 * uKey;
  flesh += pl * uPointColor * albedo * 1.6;

  vec3 col = mix(jelly, flesh, uSkin) * uGain;
  // Turned to stone for the note's portrait: flat steps of grey.
  float l = dot(flesh, vec3(0.3, 0.55, 0.15)) * 2.2 / (0.3 + dot(uKey, vec3(0.33)));
  l = pow(clamp(l, 0.0, 1.0), 0.6);
  float steps = floor(l * 6.0 + noise3(vRest * 7.0) * 0.8) / 6.0;
  col = mix(col, vec3(0.34, 0.36, 0.30) * (0.12 + steps * 1.15) + pl * uPointColor * 0.25, uGrey);

  float a = uOpacity;
  float edge = vRest.y - uFade;
  a *= smoothstep(-0.5, 0.75, edge);
  if (uRagged > 0.0) {
    float cut = fbm3(vRest * 6.0) - 0.6 + clamp(dot(n, view), 0.0, 1.0) * 0.42;
    a *= mix(1.0, smoothstep(0.0, 0.02, cut), uRagged);
    vec3 clean = col;
    // Moss on ice: the same hand seen through frost.
    float m = fbm3(vRest * 9.0);
    col = mix(col, uRim * 0.75, smoothstep(0.52, 0.56, m) * smoothstep(0.2, 0.05, cut));
    col *= 0.45 + 0.8 * fbm3(vRest * vec3(4.0, 9.0, 4.0) + 4.0);
    float frost = smoothstep(0.44, 0.68, fbm3(vRest * vec3(6.0, 3.0, 6.0) + 9.0));
    col = mix(col, vec3(0.62, 0.84, 0.76), frost * 0.62);
    col = mix(clean, col, uRagged);
  }
  if (a < 0.004) discard;
  gl_FragColor = vec4(pow(max(col, 0.0), vec3(1.0 / 2.2)), a);
}`;

export type Look = "jelly" | "flesh" | "moss";
const LOOKS: Record<Look, Record<string, number | string>> = {
  jelly: { uLit: "#74dc5c", uDeep: "#0a7040", uRim: "#8be9ff", uFill: "#7fd0ff", uKey: "#ffffff", uSkin: 0 },
  moss: { uLit: "#7be04a", uDeep: "#1c7a34", uRim: "#8fcfe8", uFill: "#7fd0ff", uKey: "#ffffff", uSkin: 0 },
  flesh: { uLit: "#e2b49f", uDeep: "#a4594a", uRim: "#ffd9b8", uFill: "#4a3a44", uKey: "#fff0dc", uSkin: 1 },
};

const e = new THREE.Euler();
const q = new THREE.Quaternion();
const THUMB = new THREE.Vector3(0.45, -0.2, 0.87).normalize();

export class Hand {
  readonly group = new THREE.Group();
  readonly uniforms: Record<string, THREE.IUniform>;
  private bones: THREE.Bone[] = [];
  private mesh: THREE.SkinnedMesh;

  constructor(look: Look, left = false) {
    const l = LOOKS[look];
    const color = (k: string) => ({ value: new THREE.Color(l[k] as string) });
    this.uniforms = {
      uLit: color("uLit"),
      uDeep: color("uDeep"),
      uRim: color("uRim"),
      uFill: color("uFill"),
      uKey: color("uKey"),
      uSkin: { value: l.uSkin },
      uKeyDir: { value: new THREE.Vector3(0.3, 0.8, 0.5).normalize() },
      uPoint: { value: new THREE.Vector3(0, 0, 9) },
      uPointColor: { value: new THREE.Color("#fff2a8") },
      uGrey: { value: 0 },
      uFade: { value: -2.2 },
      uGain: { value: 1 },
      uOpacity: { value: 1 },
      uRagged: { value: look === "moss" ? 1 : 0 },
    };
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: this.uniforms,
      transparent: true,
      side: left ? THREE.BackSide : THREE.FrontSide,
    });
    const bone = (parent: THREE.Object3D | null, at: number[], from: number[]) => {
      const b = new THREE.Bone();
      b.position.set(at[0] - from[0], at[1] - from[1], at[2] - from[2]);
      parent?.add(b);
      this.bones.push(b);
      return b;
    };
    const arm = bone(null, [0, 0, 0], [0, 0, 0]);
    const palm = bone(arm, [0, 0, 0], [0, 0, 0]);
    for (const j of table.joints) {
      let parent: THREE.Object3D = palm;
      for (let i = 0; i < 3; i++) parent = bone(parent, j[i], i ? j[i - 1] : [0, 0, 0]);
    }
    this.mesh = new THREE.SkinnedMesh(geometry!, material);
    this.mesh.add(arm);
    arm.updateMatrixWorld(true);
    this.mesh.bind(new THREE.Skeleton(this.bones));
    this.mesh.frustumCulled = false;
    if (left) this.mesh.scale.x = -1;
    this.group.add(this.mesh);
  }

  /** Blend between two poses, `drift` adding the small movement of a hand that is alive. */
  pose(a: Pose, b: Pose, k: number, drift = 0) {
    const mix = (x: number, y: number) => x + (y - x) * k;
    const live = (i: number, n: number) => Math.sin(drift * (0.7 + i * 0.09) + i * 1.3 + n) * 0.035;
    e.set(
      mix(a.wrist[0], b.wrist[0]) + live(0, 5) * 0.8,
      mix(a.wrist[1], b.wrist[1]),
      mix(a.wrist[2], b.wrist[2]) + live(2, 1),
    );
    this.bones[1].quaternion.setFromEuler(e);
    for (let f = 0; f < 5; f++)
      for (let i = 0; i < 3; i++) {
        const bone = this.bones[2 + f * 3 + i];
        const c = mix(a.curl[f][i], b.curl[f][i]) + live(f, i * 0.5) * (i ? 0.7 : 1);
        if (f) bone.quaternion.setFromAxisAngle(THREE.Object3D.DEFAULT_UP.clone().set(1, 0, 0), c);
        else bone.quaternion.setFromAxisAngle(THUMB, c);
        if (i === 0) {
          q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), -mix(a.fan[f], b.fan[f]));
          bone.quaternion.premultiply(q);
        }
      }
  }
}

/** Walk through poses placed along 0..1. */
export function poseAt(hand: Hand, keys: [number, Pose][], p: number, drift: number) {
  let i = 0;
  while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
  const [[x0, a], [x1, b]] = [keys[i], keys[i + 1]];
  const t = Math.min(1, Math.max(0, (p - x0) / (x1 - x0)));
  hand.pose(a, b, t * t * (3 - 2 * t), drift);
}
