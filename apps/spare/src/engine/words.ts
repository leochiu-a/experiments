import * as THREE from "three";
import { PHRASES, type Phrase, type Run } from "./content";
import { clamp } from "./ease";
import { tint, type Frame } from "./stage";
import { NOISE } from "./glsl";

// Type on the canvas. A phrase is drawn once into a texture with mipmaps; it is then wiped in from
// left to right, each letter coming out of a blur (a high mip level) and a flash of bright colour.

const FACES: Record<Run[0], string> = {
  serif: '"Instrument Serif"',
  italic: 'italic "Instrument Serif"',
  script: '"Pinyon Script"',
  logo: '"Google Sans Flex Variable"',
};
export const face = (f: Run[0], px: number) => {
  const italic = f === "italic" ? "italic " : "";
  const weight = f === "logo" ? "800 " : "";
  return `${italic}${weight}${px}px ${FACES[f].replace("italic ", "")}`;
};
/** Canvas does not wait for fonts: ask for each before the first drawing. */
export const loadFaces = () =>
  Promise.all([
    ...(Object.keys(FACES) as Run[0][]).map((f) => document.fonts.load(face(f, 40), "Spare")),
    document.fonts.load('40px "Fragment Mono"', "TAKE"),
  ]);

/** White letters on nothing: only the coverage is used. */
function letters(p: Phrase) {
  const probe = document.createElement("canvas").getContext("2d")!;
  const EM = 100;
  let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
  const placed: [Run[0], number, string, number, number][] = [];
  for (const line of p.lines) {
    let x = line.x * EM;
    for (const [f, size, text, dx = 0, dy = 0] of line.runs) {
      x += dx * EM;
      const y = (line.y + dy) * EM;
      probe.font = face(f, size * EM);
      const m = probe.measureText(text);
      placed.push([f, size, text, x, y]);
      x0 = Math.min(x0, x - m.actualBoundingBoxLeft);
      x1 = Math.max(x1, x + m.actualBoundingBoxRight);
      y0 = Math.min(y0, y - m.actualBoundingBoxAscent);
      y1 = Math.max(y1, y + m.actualBoundingBoxDescent);
      x += m.width;
    }
  }
  const pad = 40;
  [x0, y0, x1, y1] = [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
  const k = Math.min(1600 / (x1 - x0), 1100 / (y1 - y0));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round((x1 - x0) * k);
  canvas.height = Math.round((y1 - y0) * k);
  const c = canvas.getContext("2d")!;
  c.scale(k, k);
  c.translate(-x0, -y0);
  c.fillStyle = "#fff";
  for (const [f, size, text, x, y] of placed) {
    c.font = face(f, size * EM);
    c.fillText(text, x, y);
  }
  return { canvas, ratio: canvas.width / canvas.height };
}

const TONES: Record<Phrase["tone"], [string, string, string, number]> = {
  // top, bottom, flash, glow
  slate: ["#7fb79a", "#3f6b78", "#5ff0e8", 0],
  leaf: ["#1fae86", "#0b8f74", "#4dfbe0", 0],
  sky: ["#3aa6c4", "#1f6f86", "#55f1ff", 0],
  glow: ["#ffffff", "#e4f7ee", "#a6ffe6", 1],
};

const vertexShader = /* glsl */ `
uniform vec4 uBox; varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(uBox.xy + position.xy * uBox.zw, 0.0, 1.0); }`;
const fragmentShader = /* glsl */ `
uniform sampler2D uMap; uniform vec3 uTop, uLow, uFlash; uniform float uIn, uOut, uGlow, uT;
varying vec2 vUv;
${NOISE}
void main() {
  float wob = (noise2(vUv * vec2(3.0, 5.0)) - 0.5) * 0.12;
  float x = vUv.x + wob;
  float band = 0.42;
  // 1 where a letter has not come yet, or has gone.
  float a = smoothstep(uIn * (1.0 + band * 2.0) - band * 1.5, uIn * (1.0 + band * 2.0) - band * 0.5, x);
  float b = 1.0 - smoothstep(uOut * (1.0 + band * 2.0) - band * 1.5, uOut * (1.0 + band * 2.0) - band * 0.5, x);
  b *= step(0.0001, uOut);
  float k = max(a, b);
  vec2 uv = vUv + vec2(0.0, (noise2(vUv * 14.0 + uT) - 0.5) * 0.05 * k);
  float ink = texture2D(uMap, uv, k * 5.5).a;
  float soft = textureLod(uMap, vUv, 4.6).a;
  float there = 1.0 - smoothstep(0.35, 1.0, k);
  vec3 col = mix(uTop, uLow, smoothstep(0.75, 0.25, vUv.y));
  col = mix(col, uFlash, smoothstep(0.0, 0.5, k) * 0.85);
  float alpha = ink * there;
  // Light around the letters, on the dark scenes.
  float halo = soft * there * uGlow * 0.42;
  gl_FragColor = vec4(mix(uFlash, col, alpha / max(alpha + halo, 1e-4)), clamp(alpha + halo * (1.0 - alpha), 0.0, 1.0));
}`;

export class Words {
  private items: { p: Phrase; ratio: number; mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> }[];

  constructor(act: number, scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
    this.items = PHRASES.filter((p) => p.act === act).map((p) => {
      const { canvas, ratio } = letters(p);
      const map = new THREE.CanvasTexture(canvas);
      map.generateMipmaps = true;
      map.minFilter = THREE.LinearMipmapLinearFilter;
      map.anisotropy = 4;
      renderer.initTexture(map);
      const [top, low, flash, glow] = TONES[p.tone];
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(2, 2),
        new THREE.ShaderMaterial({
          vertexShader,
          fragmentShader,
          uniforms: {
            uMap: { value: map },
            uBox: { value: new THREE.Vector4() },
            uTop: { value: tint(top) },
            uLow: { value: tint(low) },
            uFlash: { value: tint(flash) },
            uIn: { value: 0 },
            uOut: { value: 0 },
            uGlow: { value: glow },
            uT: { value: 0 },
          },
          transparent: true,
          depthTest: false,
          depthWrite: false,
        }),
      );
      mesh.frustumCulled = false;
      scene.add(mesh);
      return { p, ratio, mesh };
    });
  }
  update(f: Frame, shown = 1) {
    for (const { p, ratio, mesh } of this.items) {
      const [a, b, c, d] = p.at;
      const into = clamp((f.p - a) / (b - a)) * shown;
      const out = clamp((f.p - c) / (d - c));
      mesh.visible = into > 0 && out < 1;
      if (!mesh.visible) continue;
      mesh.renderOrder = p.behind && !(f.narrow && p.act === 0) ? -5 : 20;
      const u = mesh.material.uniforms;
      u.uIn.value = into;
      u.uOut.value = out;
      u.uT.value = f.t;
      const size = p.grow ? 0.25 + 0.75 * (1 - (1 - into) ** 3) : 1;
      const half = p.wide[f.narrow ? 1 : 0] * size;
      const tall = (half * f.asp) / ratio;
      const [mx, my] = f.narrow ? [0.1, 0.16] : [0.16, 0.24];
      const x = p.pin === "middle" ? 0 : p.pin === "bottom-right" ? 1 - mx - half : -1 + mx + half;
      const low = f.narrow ? 0.3 : 0.38;
      const y = p.pin === "middle" ? 0.06 : p.pin === "top-left" ? 1 - my - tall : -1 + low + tall;
      u.uBox.value.set(x + f.px * 0.006, y + f.py * 0.008, half, tall);
    }
  }
}
