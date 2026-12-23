import {
  BufferAttribute,
  BufferGeometry,
  Group,
  Mesh,
  MirroredRepeatWrapping,
  NoColorSpace,
  PlaneGeometry,
  ShaderMaterial,
  type Texture,
  TextureLoader,
  Vector3,
  Vector4,
} from "three";
import { href } from "@/lib/base-path";
import table from "./bench.json";
import { NOISE, VOID } from "./glsl";
import { MIDDLE } from "./profile";
import { shared } from "./shared";

// The potting bench. Its light was baked (scripts/blender/bench.py), so here it is only pictures on shapes. What
// moves over it is the saucer, whose shadow is worked out below: a few discs in the way of the sun.

export const SUN = new Vector3(0.62, 0.72, 0.62).normalize();
/** Where things stand on it, in saucer radii. */
export const FOOT = 0.05;

const SHADE = /* glsl */ `
#define DISCS 12
uniform vec4 uDisc[DISCS];
uniform vec3 uDiscUp;
uniform vec3 uSun;
uniform float uPot;
/** How much of the sun is taken at a place, by the saucer (three discs as it lies) and by the pot (level ones). */
float shadeAt(vec3 p) {
  float s = 0.0;
  for (int i = 0; i < DISCS; i++) {
    vec4 d = uDisc[i];
    if (i > 2 && uPot < 0.01) break;
    vec3 up = i < 3 ? uDiscUp : vec3(0.0, 1.0, 0.0);
    float k = dot(uSun, up);
    k = (k < 0.0 ? -1.0 : 1.0) * max(abs(k), 0.08);
    float t = dot(d.xyz - p, up) / k;
    if (t < 0.0) continue;
    float soft = 0.015 + t * 0.045;
    float off = length(p + uSun * t - d.xyz);
    float one = smoothstep(d.w + soft, d.w - soft, off) / (1.0 + max(0.0, t - 4.0) * 0.12);
    s = max(s, i < 3 ? one : one * uPot);
  }
  return s;
}
/** The dark where the foot meets what it stands on. */
float under(vec3 p) {
  vec4 d = uDisc[1];
  float gap = max(0.0, d.y - p.y - 0.25);
  return 0.55 * exp(-max(0.0, length(p.xz - d.xz) - 0.8) * 7.0) * exp(-gap * 3.0);
}
`;

const VERTEX = /* glsl */ `
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  #ifdef PLAIN
  vUv = vec2(0.0);
  #else
  vUv = uv;
  #endif
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAGMENT = /* glsl */ `
varying vec2 vUv;
varying vec3 vWorld;
uniform sampler2D uMap;
uniform float uSees;
${NOISE}
${VOID}
${SHADE}
void main() {
  #ifdef PLAIN
  vec3 c = vec3(0.93, 0.86, 0.66);
  float warm = 0.75;
  #else
  #ifdef WALL
  // Out of focus when the foot is looked at.
  vec3 c = texture2D(uMap, vUv, uGrey * 5.5).rgb;
  #else
  vec3 c = texture2D(uMap, vUv).rgb;
  #endif
  float warm = 0.16;
  #endif
  #ifdef POT
  // Hottest where the water went in.
  warm = 0.86 - 0.26 * smoothstep(1.3, 1.7, vWorld.y) + 0.08 * smoothstep(0.7, 0.1, vWorld.y);
  #endif
  #ifdef WALL
  warm = 0.18 + 0.34 * smoothstep(0.35, 0.75, fbm2(vWorld.xy * 0.42 + vec2(uTime * 0.05, -uTime * 0.03)));
  #endif
  #ifdef FLAT
  float s = shadeAt(vWorld);
  c *= mix(vec3(1.0), vec3(0.30, 0.31, 0.38), s) * (1.0 - under(vWorld));
  warm = 0.05 + 0.10 * smoothstep(2.6, 0.6, length(vWorld.xz));
  #endif
  gl_FragColor = vec4(graded(c, warm), 1.0);
}`;

export type Bench = Awaited<ReturnType<typeof loadBench>>;

export async function loadBench(small: boolean) {
  const loader = new TextureLoader();
  const picture = (name: string) =>
    loader.loadAsync(href(`/bench/${name}${small ? "-small" : ""}.webp`)).then((t) => {
      t.colorSpace = NoColorSpace;
      t.anisotropy = 8;
      return t;
    });
  const [buffer, top, mat, wall, props, pot] = await Promise.all([
    fetch(href("/bench/bench.bin")).then((r) => {
      if (!r.ok) throw new Error(`bench: ${r.status}`);
      return r.arrayBuffer();
    }),
    ...["top", "mat", "wall", "props", "pot"].map(picture),
  ]);

  const group = new Group();
  const discs = Array.from({ length: 12 }, () => new Vector4(0, -9, 0, 0.01));
  const uniforms = {
    ...shared,
    uSun: { value: SUN },
    uDisc: { value: discs },
    uDiscUp: { value: new Vector3(0, 1, 0) },
    uPot: { value: 1 },
  };
  // The pot, from its foot to its crown.
  const potDiscs = [0.55, 0.62, 0.7, 0.8, 0.8, 0.62, 0.62, 0.52, 0.32];
  potDiscs.forEach((r, i) => discs[3 + i].set(0, 0.15 + i * 0.36, 0, r));

  const material = (map: Texture | null, defines: Record<string, string>) =>
    new ShaderMaterial({
      uniforms: { ...uniforms, uMap: { value: map } },
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      defines,
    });

  // The flat parts were photographed square on; the bench and the wall go on past the picture, mirrored.
  const sheet = (map: Texture, w: number, h: number, repeat: number, defines: Record<string, string>) => {
    const g = new PlaneGeometry(w * repeat, h);
    if (repeat > 1) {
      map.wrapS = map.wrapT = MirroredRepeatWrapping;
      const uv = g.getAttribute("uv");
      for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) - 0.5) * repeat + 0.5);
    }
    const mesh = new Mesh(g, material(map, defines));
    group.add(mesh);
    return mesh;
  };
  const board = sheet(top, 18, 9, 3, { FLAT: "" });
  board.rotation.x = -Math.PI / 2;
  board.position.set(0, 0, -0.1);
  const cutting = sheet(mat, 8, 5.4, 1, { FLAT: "" });
  const lean = (5 * Math.PI) / 180;
  const [x, y] = [1.7, 0.75];
  cutting.rotation.set(-Math.PI / 2, 0, lean);
  cutting.position.set(
    x * Math.cos(lean) - y * Math.sin(lean),
    FOOT,
    -(x * Math.sin(lean) + y * Math.cos(lean)),
  );
  const back = sheet(wall, 18, 8, 3, { WALL: "" });
  back.position.set(0, 4, -4.6);

  const part = (name: keyof typeof table.parts) => {
    const p = table.parts[name] as {
      count: number;
      position: number;
      uv?: number;
      index: number;
      indices: number;
      wide: boolean;
    };
    const raw = new Int16Array(buffer, p.position, p.count * 4);
    const place = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++)
      for (let k = 0; k < 3; k++) place[i * 3 + k] = (raw[i * 4 + k] / 32767) * table.scale;
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(place, 3));
    if (p.uv !== undefined)
      g.setAttribute("uv", new BufferAttribute(new Uint16Array(buffer, p.uv, p.count * 2), 2, true));
    g.setIndex(
      new BufferAttribute(
        p.wide ? new Uint32Array(buffer, p.index, p.indices) : new Uint16Array(buffer, p.index, p.indices),
        1,
      ),
    );
    return g;
  };
  props.flipY = pot.flipY = false;
  const things = new Mesh(part("props"), material(props, {}));
  const planted = new Mesh(part("pot"), material(pot, { POT: "" }));
  const spines = new Mesh(part("spines"), material(null, { PLAIN: "", POT: "" }));
  group.add(things, planted, spines);

  const steam = new Mesh(new PlaneGeometry(1.6, 3), steamMaterial());
  steam.position.set(0, 4.2, 0);
  group.add(steam);

  const up = uniforms.uDiscUp.value;
  return {
    group,
    steam,
    /** The pot is on the saucer (1), or was never there (0). */
    pot(shown: boolean) {
      planted.visible = spines.visible = shown;
      uniforms.uPot.value = shown ? 1 : 0;
    },
    /** Tells the shadow where the saucer is. */
    shade(saucer: Mesh) {
      up.set(0, 1, 0).applyQuaternion(saucer.quaternion);
      const s = saucer.scale.x;
      [
        [-MIDDLE, 0.8],
        [0, 0.9],
        [0.2, 0.99],
      ].forEach(([h, r], i) => {
        const p = saucer.position;
        discs[i].set(p.x + up.x * h * s, p.y + up.y * h * s, p.z + up.z * h * s, r * s);
      });
    },
  };
}

function steamMaterial() {
  return new ShaderMaterial({
    uniforms: shared,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  // It always faces whoever looks.
  vec4 at = viewMatrix * modelMatrix * vec4(0.0, position.y, 0.0, 1.0);
  at.x += position.x;
  gl_Position = projectionMatrix * at;
}`,
    fragmentShader: /* glsl */ `
varying vec2 vUv;
${NOISE}
${VOID}
void main() {
  vec2 p = vec2((vUv.x - 0.5) * 1.6, vUv.y * 3.0);
  p.x += (noise2(vec2(p.y * 1.1 - uTime * 0.9, uTime * 0.2)) - 0.5) * 0.7 * p.y * 0.6;
  float thin = 0.09 + 0.10 * p.y;
  float body = exp(-pow(p.x / thin, 2.0));
  float curl = fbm2(vec2(p.x * 5.0, p.y * 1.6 - uTime * 1.3));
  float a = body * smoothstep(0.32, 0.72, curl) * smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.35, vUv.y);
  gl_FragColor = vec4(heat(0.42 + 0.4 * a), a * 0.95 * uHeat * (1.0 - uDark));
}`,
  });
}
