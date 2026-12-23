import * as THREE from "three";
import { PANES } from "../content";
import { ramp, seeded, track, mix, clamp } from "../ease";
import { Hand, POSES, poseAt } from "../hand";
import { backdrop, follow, free, QUAD, screenVertex, type Act, type Frame, type Stage } from "../stage";
import { face, Words } from "../words";

// The second act: a red curtain behind black glass. The glass breaks, a hand goes up, and panes with
// sums on them rise past it. The panes bend what is behind them, so the scene is drawn first
// without them, then read back through their facets.

const BACK = /* glsl */ `
uniform float uLeather;
void main() {
  vec2 c = vec2((vUv.x - 0.5) * 2.0 * uAsp, vUv.y * 2.0 - 1.0);
  float x = c.x + 0.05 * sin(c.y * 1.3 + uT * 0.2);
  float folds = noise2(vec2(x * 3.1 + uT * 0.03, 1.0)) * 0.55 + noise2(vec2(x * 11.0 - uT * 0.05, 5.0)) * 0.3 + noise2(vec2(x * 34.0, 9.0)) * 0.15;
  float lit = exp(-pow(c.x / 0.85, 2.0));
  float hot = pow(smoothstep(0.45, 0.85, folds), 1.6) * smoothstep(-1.2, 1.1, c.y) * lit;
  vec3 col = mix(vec3(0.10, 0.0, 0.004), vec3(0.60, 0.022, 0.02), folds * 0.55 + lit * 0.42);
  col += vec3(0.95, 0.20, 0.13) * hot * 0.75;
  col *= mix(0.32, 1.0, smoothstep(1.75, 0.2, length(c * vec2(0.75 / max(1.0, uAsp * 0.62), 0.72))));
  float pd = length(c - uPointer);
  col += vec3(0.8, 0.10, 0.05) * exp(-pd * 4.0) * 0.3;
  if (uLeather > 0.0) {
    // Turning into the green leather of the banknote's oval.
    float n = noise2(c * 34.0) * 0.6 + noise2(c * 71.0) * 0.4;
    vec3 skin = mix(vec3(0.020, 0.075, 0.055), vec3(0.075, 0.20, 0.145), smoothstep(0.3, 0.8, n));
    skin += vec3(0.6, 0.62, 0.4) * exp(-pd * 5.5) * (0.12 + n * 0.25);
    col = mix(col, skin, smoothstep(0.0, 1.0, uLeather * 1.8 - fbm2(c * 2.0)));
  }
  gl_FragColor = vec4(col, 1.0);
}`;

const COPY = /* glsl */ `uniform sampler2D uBack; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(uBack, vUv).rgb, 1.0); }`;

const GLASS = /* glsl */ `
uniform sampler2D uBack, uText; uniform vec2 uSize; uniform float uBlack, uWritten, uOn;
varying vec3 vN; varying vec3 vW; varying vec2 vAt; varying float vBevel;
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 view = normalize(cameraPosition - vW);
  float fres = pow(1.0 - abs(dot(n, view)), 3.0);
  vec2 bend = n.xy * mix(0.035, 0.13, vBevel);
  // Three colours, bent by three amounts.
  vec3 col = vec3(texture2D(uBack, uv + bend * 0.86).r, texture2D(uBack, uv + bend).g, texture2D(uBack, uv + bend * 1.18).b);
  col = col * 1.06 + vec3(0.05, 0.028, 0.03);
  float gleam = pow(clamp(dot(reflect(-view, n), normalize(vec3(-0.35, 0.75, 0.55))), 0.0, 1.0), 18.0);
  col += gleam * mix(0.16, 0.85, vBevel) + fres * 0.5 + vBevel * 0.085;
  float ink = uWritten > 0.0 ? texture2D(uText, vAt * 0.5 + 0.5).a * (1.0 - vBevel) : 0.0;
  col = mix(col, vec3(1.0, 0.985, 0.97), ink * uWritten);
  vec3 black = vec3(0.012) + gleam * 0.35 * vec3(1.0, 0.25, 0.2) + fres * vec3(0.25, 0.02, 0.02) + vBevel * vec3(0.12, 0.01, 0.01);
  gl_FragColor = vec4(mix(col, black, uBlack), uOn);
}`;
const GLASS_VERTEX = /* glsl */ `
attribute float aBevel; varying vec3 vN; varying vec3 vW; varying vec2 vAt; varying float vBevel;
void main() {
  vN = mat3(modelMatrix) * normal; vAt = position.xy; vBevel = aBevel;
  vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

/** A broken pane: a flat face inside a rim of small chips, each lying its own way. */
function pane(outline: [number, number][], rim: number, r: () => number) {
  const pos: number[] = [];
  const nor: number[] = [];
  const bev: number[] = [];
  const tri = (a: number[], b: number[], c: number[], n: number[], k: number) => {
    pos.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) (nor.push(...n), bev.push(k));
  };
  // Cut every side into short, uneven pieces.
  const out: [number, number][] = [];
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % outline.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(len / 0.16));
    for (let k = 0; k < n; k++) {
      const t = (k + (k ? (r() - 0.5) * 0.6 : 0)) / n;
      const j = k ? (r() - 0.5) * 0.03 : 0;
      out.push([mix(a[0], b[0], t) + j, mix(a[1], b[1], t) + j]);
    }
  });
  const inner = out.map(([x, y]) => {
    const d = Math.hypot(x, y);
    const k = 1 - (rim * (0.35 + r() * r() * 2.4)) / d;
    return [x * k, y * k, 0] as number[];
  });
  const outer = out.map(([x, y]) => [x, y, -0.03]);
  const n = out.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    tri([0, 0, 0], inner[i], inner[j], [0, 0, 1], 0);
    for (const [a, b, c] of [
      [outer[i], outer[j], inner[i]],
      [inner[i], outer[j], inner[j]],
    ]) {
      const m = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
      const l = Math.hypot(m[0], m[1]);
      const v = new THREE.Vector3(
        (m[0] / l) * 0.6 + (r() - 0.5) * 0.9,
        (m[1] / l) * 0.6 + (r() - 0.5) * 0.9,
        0.75,
      ).normalize();
      tri(a, b, c, [v.x, v.y, v.z], 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("aBevel", new THREE.Float32BufferAttribute(bev, 1));
  return g;
}

function written({ big, lines }: (typeof PANES)[number]) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#fff";
  c.textBaseline = "alphabetic";
  let size = 330;
  c.font = face("serif", size);
  size = Math.min(330, (330 * 410) / c.measureText(big).width);
  c.font = face("serif", size);
  const w = c.measureText(big).width;
  const total = w + 40 + 330;
  const x = 512 - total / 2;
  c.fillText(big, x, 590);
  lines.forEach((line, i) => {
    const y = 455 + i * 72;
    if (i === 0) {
      c.font = face("script", 130);
      c.fillText(line[0].toUpperCase(), x + w + 14, y + 8);
      const d = c.measureText(line[0].toUpperCase()).width;
      c.font = face("serif", 70);
      c.fillText(line.slice(1), x + w + 14 + d * 0.86, y);
    } else {
      c.font = face("serif", 70);
      c.fillText(line, x + w + 40, y);
    }
  });
  const map = new THREE.CanvasTexture(canvas);
  map.anisotropy = 4;
  return map;
}

type Pane = {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  /** Where it is in the window, when it passes the middle, how fast, and how it lies. */
  x: number;
  z: number;
  when: number;
  speed: number;
  tilt: [number, number, number];
  size: number;
};

export class No implements Act {
  readonly scene = new THREE.Scene();
  private glass = new THREE.Scene();
  private back = backdrop({ uLeather: { value: 0 } }, BACK);
  private hand = new Hand("flesh");
  private words: Words;
  private panes: Pane[] = [];
  private dark: {
    mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
    at: number[];
    spin: number[];
  }[] = [];
  private copy: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private size = { value: new THREE.Vector2() };

  constructor(stage: Stage) {
    this.scene.add(this.back, this.hand.group);
    this.words = new Words(1, this.scene, stage.renderer);
    this.copy = new THREE.Mesh(
      QUAD,
      new THREE.ShaderMaterial({
        uniforms: { uBack: { value: null } },
        vertexShader: screenVertex,
        fragmentShader: COPY,
        depthTest: false,
        depthWrite: false,
      }),
    );
    this.copy.frustumCulled = false;
    this.copy.renderOrder = -10;
    this.glass.add(this.copy);

    const r = seeded(21);
    const shape = (n: number, wide: number, tall: number): [number, number][] =>
      Array.from({ length: n }, (_, i) => {
        const a = ((i + (r() - 0.5) * 0.7) / n) * Math.PI * 2;
        const k = 0.82 + r() * 0.3;
        return [Math.cos(a) * wide * k, Math.sin(a) * tall * k];
      });
    PANES.forEach((words, i) => {
      const side = i % 2 ? 1 : -1;
      this.add(pane(shape(7, 1.05, 0.62), 0.045, r), written(words), {
        x: side * (0.3 + r() * 0.12),
        z: 0.35 + (i % 3) * 0.2,
        when: 0.47 + i * 0.082,
        speed: 5.2,
        tilt: [(r() - 0.5) * 0.3, side * -0.22, (i % 2 ? -1 : 1) * (0.12 + r() * 0.3)],
        size: 0.56,
      });
    });
    for (let i = 0; i < 15; i++)
      this.add(pane(shape(4 + (i % 3), 0.9, 0.7), 0.05, r), null, {
        x: (r() - 0.5) * 2.1,
        z: mix(-1.8, 1.1, r()),
        when: 0.42 + r() * 0.46,
        speed: 3.4 + r() * 3,
        tilt: [(r() - 0.5) * 1.4, (r() - 0.5) * 1.6, r() * 6],
        size: 0.1 + r() * 0.17,
      });

    // The black pane that breaks: triangles between jittered points around the centre.
    const rings = [0, 0.32, 0.85, 1.7, 3.2];
    const spokes = 11;
    const pt = rings.map((d, k) =>
      Array.from({ length: spokes }, (_, i) => {
        const a = ((i + (r() - 0.5) * 0.6 + k * 0.3) / spokes) * Math.PI * 2;
        const q = d * (0.85 + r() * 0.3);
        return [Math.cos(a) * q, Math.sin(a) * q];
      }),
    );
    for (let k = 0; k < rings.length - 1; k++)
      for (let i = 0; i < spokes; i++) {
        const j = (i + 1) % spokes;
        const parts = k
          ? [
              [pt[k][i], pt[k + 1][i], pt[k + 1][j]],
              [pt[k][i], pt[k + 1][j], pt[k][j]],
            ]
          : [[pt[0][0], pt[1][i], pt[1][j]]];
        for (const part of parts) {
          const cx = part.reduce((s, q) => s + q[0], 0) / 3;
          const cy = part.reduce((s, q) => s + q[1], 0) / 3;
          const mesh = new THREE.Mesh(
            pane(
              part.map(([x, y]) => [(x - cx) * 1.012, (y - cy) * 1.012]),
              0.012,
              r,
            ),
            this.material(null, 1),
          );
          mesh.renderOrder = 10;
          this.glass.add(mesh);
          this.dark.push({
            mesh,
            at: [cx, cy],
            spin: [(r() - 0.5) * 5, (r() - 0.5) * 5, (r() - 0.5) * 2, r()],
          });
        }
      }
  }
  private material(text: THREE.Texture | null, black: number) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uBack: { value: null },
        uText: { value: text },
        uSize: this.size,
        uBlack: { value: black },
        uWritten: { value: text ? 1 : 0 },
        uOn: { value: 1 },
      },
      vertexShader: GLASS_VERTEX,
      fragmentShader: GLASS,
      transparent: true,
      side: THREE.DoubleSide,
    });
  }
  private add(g: THREE.BufferGeometry, text: THREE.Texture | null, p: Omit<Pane, "mesh">) {
    const mesh = new THREE.Mesh(g, this.material(text, 0));
    mesh.scale.setScalar(p.size);
    mesh.renderOrder = text ? 3 : p.z > 0.4 ? 4 : 2;
    this.glass.add(mesh);
    this.panes.push({ mesh, ...p });
  }

  update(f: Frame) {
    const { p, t, asp } = f;
    follow(this.back, f);
    const stone = ramp(p, 0.86, 0.95);
    this.back.material.uniforms.uLeather.value = ramp(p, 0.87, 0.97);
    const X = Math.min(asp, 1.8);
    const [x, y, rz, rx, ry, k] = track(
      [
        [0, 0.52, -0.66, 0.42, 0.35, -1.5, 0.5],
        [0.12, 0.36, -0.46, 0.34, 0.1, -1.4, 0.52],
        [0.26, 0.47, -0.66, -0.02, 0.05, -0.5, 0.52],
        [0.42, 0.42, -0.62, -0.04, 0.0, -0.1, 0.52],
        [0.6, 0.06, -0.62, 0.0, 0.05, 0.5, 0.5],
        [0.8, 0.02, -0.6, -0.12, 0.05, 1.2, 0.5],
        [0.96, 0.03, -0.55, -0.05, 0.0, 1.5, 0.5],
        [1, 0.03, -0.55, -0.05, 0.0, 1.5, 0.5],
      ],
      p,
    );
    const h = this.hand;
    h.group.position.set(x * X * (f.narrow ? 0.8 : 1) + f.px * 0.02, y + f.py * 0.015, 0);
    h.group.rotation.set(rx + f.py * 0.05, ry + f.px * 0.1, rz + Math.sin(t * 0.5) * 0.02, "ZXY");
    h.group.scale.setScalar(k * (f.narrow ? 0.78 : 1));
    poseAt(
      h,
      [
        [0, POSES.swan],
        [0.12, POSES.swan],
        [0.26, POSES.open],
        [0.42, POSES.open],
        [0.7, POSES.claw],
        [0.9, POSES.rest],
        [1, POSES.rest],
      ],
      p,
      t,
    );
    const u = h.uniforms;
    u.uKeyDir.value.set(-0.85, 0.5, 0.12).normalize();
    u.uKey.value.setRGB(1.25, 0.5, 0.3);
    u.uFill.value.setRGB(0.16, 0.008, 0.006);
    u.uRim.value.setRGB(1.0, 0.16, 0.06);
    u.uPoint.value.set(f.px * asp, f.py, 0.6);
    u.uPointColor.value.setRGB(1, 0.62, 0.35);
    u.uGain.value = 0.84;
    u.uGrey.value = stone;

    this.words.update(f);

    for (const s of this.panes) {
      const rise = (p - s.when) * s.speed * 2;
      const reach = 1 - s.z / 3.732;
      const on = Math.abs(rise) < 2.2 && p < 0.97;
      s.mesh.visible = on;
      if (!on) continue;
      const wide = f.narrow ? asp * 0.3 : asp;
      s.mesh.position.set(s.x * wide * reach, rise * reach, s.z);
      s.mesh.scale.setScalar(s.size * (f.narrow ? 0.72 : 1));
      s.mesh.rotation.set(
        s.tilt[0] + rise * 0.18 + f.py * 0.08,
        s.tilt[1] + Math.sin(t * 0.4 + s.when * 20) * 0.1 + f.px * 0.1,
        s.tilt[2] + rise * (s.mesh.material.uniforms.uText.value ? 0.12 : 0.5),
      );
      s.mesh.material.uniforms.uOn.value = clamp((2.1 - Math.abs(rise)) * 4) * (1 - ramp(p, 0.9, 0.96));
    }
    // The dark pane holds for a moment, then goes.
    const fall = Math.max(0, f.since - 0.25);
    for (const { mesh, at, spin } of this.dark) {
      const d = Math.hypot(at[0], at[1]);
      const q = Math.max(0, fall - d * 0.13 - spin[3] * 0.12);
      mesh.visible = q < 1.7;
      if (!mesh.visible) continue;
      const push = q * 0.55;
      mesh.position.set(at[0] * (1 + push), at[1] * (1 + push) - q * q * 1.9, q * 1.1 + 0.02);
      mesh.rotation.set(spin[0] * q * 0.8, spin[1] * q * 0.8, spin[2] * q);
    }
  }

  draw(stage: Stage, target: THREE.WebGLRenderTarget) {
    stage.into(stage.back, this.scene, stage.camera);
    this.size.value.set(stage.back.width, stage.back.height);
    const map = stage.back.texture;
    this.copy.material.uniforms.uBack.value = map;
    for (const o of [...this.panes, ...this.dark]) o.mesh.material.uniforms.uBack.value = map;
    stage.into(target, this.glass, stage.camera);
  }
  dispose() {
    free(this.scene);
    this.copy.material.uniforms.uBack.value = null;
    for (const o of [...this.panes, ...this.dark]) o.mesh.material.uniforms.uBack.value = null;
    free(this.glass);
  }
}
