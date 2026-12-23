import * as THREE from "three";
import { href } from "@/lib/base-path";
import table from "./hand.json";
import { NOISE, VOID } from "./glsl";
import { shared } from "./shared";

// The hand that holds the saucer up. It is Spare's (apps/spare/scripts/hand.mjs sculpts it); here it is only posed
// and lit again, dark with a green thumb.

/** Curls per finger, thumb first, in radians from the knuckle to the tip; and how far they fan out. */
export type Pose = {
  curl: [number, number, number][];
  fan: number[];
  wrist: [number, number, number];
};
export const POSES = {
  open: {
    curl: [
      [-0.2, 0, 0],
      [0.05, 0.1, 0.1],
      [0.0, 0.08, 0.08],
      [0.05, 0.1, 0.1],
      [0.1, 0.14, 0.1],
    ],
    fan: [-0.3, 0.16, 0.04, -0.08, -0.22],
    wrist: [-0.15, 0, 0],
  },
  /** Thumb before the rim, fingers behind it. */
  hold: {
    curl: [
      [0.42, 0.18, 0.1],
      [0.3, 0.34, 0.2],
      [0.24, 0.3, 0.2],
      [0.28, 0.34, 0.22],
      [0.36, 0.4, 0.26],
    ],
    fan: [0.0, 0.17, 0.05, -0.08, -0.2],
    wrist: [0.02, 0, 0],
  },
} satisfies Record<string, Pose>;

let geometry: THREE.BufferGeometry | null = null;
export async function loadHand() {
  if (geometry) return;
  const response = await fetch(href("/models/hand.bin"));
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
uniform vec3 uSun, uEye, uRainbow;
uniform float uGone;
${NOISE}
${VOID}
vec3 hue(float h) { return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
void main() {
  vec3 view = normalize(uEye - vW);
  vec3 n = normalize(vN);
  vec3 q = vRest * 34.0;
  float bump = noise3(q) + 0.5 * noise3(q * 2.3);
  vec3 dx = dFdx(vW), dy = dFdy(vW);
  vec3 r1 = cross(dy, n), r2 = cross(n, dx);
  float det = dot(dx, r1);
  n = normalize(abs(det) * n - sign(det) * (dFdx(bump) * r1 + dFdy(bump) * r2) * 0.0016);
  float ao = 1.0 - vAo * 0.9;
  float nl = clamp(dot(n, uSun) * 0.8 + 0.2, 0.0, 1.0);
  float fres = pow(1.0 - clamp(dot(n, view), 0.0, 1.0), 2.6);
  float shine = pow(clamp(dot(n, normalize(uSun + view)), 0.0, 1.0), 16.0);
  float blotch = noise3(vRest * 5.0) * 0.6 + noise3(vRest * 13.0) * 0.4;
  vec3 skin = mix(vec3(0.36, 0.215, 0.165), vec3(0.24, 0.135, 0.105), blotch);
  // The thumb is the one that was asked for.
  float thumb = smoothstep(0.52, 0.80, dot(vRest.xy, vec2(0.62, 0.40))) * smoothstep(1.35, 1.05, vRest.y) * smoothstep(0.42, 0.52, vRest.x);
  skin = mix(skin, mix(vec3(0.24, 0.42, 0.14), vec3(0.14, 0.28, 0.09), blotch), thumb);
  vec3 c = skin * (nl * nl * 1.15 + 0.16) * ao + shine * 0.10 * ao + fres * vec3(0.30, 0.17, 0.10) * 0.35 * ao;
  if (uRainbow.x > 0.0) {
    vec2 p = gl_FragCoord.xy / uView - 0.5;
    c += uRainbow.x * hue(atan(p.y, p.x) / 6.2831 + uRainbow.y) * (0.03 + 0.55 * fres) * ao;
  }
  // The arm is lost in the dark.
  float gone = max(uGone, smoothstep(-0.2, -1.7, vRest.y));
  gl_FragColor = vec4(mix(c, voidAt(), gone), 1.0);
}`;

const e = new THREE.Euler();
const q = new THREE.Quaternion();
const THUMB = new THREE.Vector3(0.45, -0.2, 0.87).normalize();

export class Hand {
  readonly group = new THREE.Group();
  readonly uniforms: Record<string, THREE.IUniform>;
  private bones: THREE.Bone[] = [];
  private mesh: THREE.SkinnedMesh;

  constructor(rainbow: THREE.IUniform) {
    this.uniforms = {
      ...shared,
      uSun: { value: new THREE.Vector3(-0.35, 0.6, 0.55).normalize() },
      uEye: { value: new THREE.Vector3() },
      uRainbow: rainbow,
      uGone: { value: 0 },
    };
    const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: this.uniforms });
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
