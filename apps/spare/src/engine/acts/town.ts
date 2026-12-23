import * as THREE from "three";
import { clamp, damp, mix, ramp, track } from "../ease";
import places from "../places.json";
import { backdrop, follow, free, type Act, type Frame, type Stage } from "../stage";
import { Words } from "../words";

// The last two acts share one picture: a town under clouds, which open on it; then the same town as
// a map to wander, with a column of light on the hall in the middle. The town was modelled and lit
// in Blender (scripts/blender/town.py), which also wrote down where each place landed.

const TOWN = /* glsl */ `
uniform sampler2D uTown, uText; uniform vec2 uMid; uniform float uTall, uClouds, uVeil, uMap, uLight; uniform vec4 uLawn; uniform vec2 uWin;
const float WIDE = 1.6;
vec3 town(vec2 q) { return texture2D(uTown, vec2(q.x / WIDE, q.y)).rgb; }
void main() {
  vec2 c = vec2((vUv.x - 0.5) * uAsp, vUv.y - 0.5);
  // Picture space: y 0..1, x 0..1.6.
  vec2 q = uMid + c * uTall;
  vec3 col = town(q);
  col = pow(col, vec3(1.06)) * mix(1.06, 0.80, uMap);
  float l = dot(col, vec3(0.3, 0.55, 0.15));
  col = mix(col, vec3(l), 0.10 + 0.12 * uMap);

  if (uLight > 0.0) {
    // A column of light standing on the lawn: a wall of it in front, a wall behind, open at the top.
    vec2 o = vec2(uLawn.x * WIDE, uLawn.y);
    vec2 e = vec2(uLawn.z * WIDE, uLawn.w);
    vec2 d = (q - o) / e;
    float tall = 0.42;
    float disc = smoothstep(1.02, 0.98, length(d));
    float x = d.x;
    float in_ = smoothstep(1.0, 0.985, abs(x));
    float arc = sqrt(max(0.0, 1.0 - x * x));
    float front = q.y - (o.y - e.y * arc);
    float up = clamp(front / tall, 0.0, 1.0);
    float wall = in_ * step(0.0, front) * pow(1.0 - up, 1.9);
    float side = 0.35 + 0.65 * pow(abs(x), 5.0);
    vec3 green = vec3(0.32, 1.0, 0.45);
    float beam = (wall * side * 1.05 + disc * 0.36) * uLight;
    float rise = 0.85 + 0.15 * sin(front * 90.0 - uT * 2.4);
    col = mix(col, col * vec3(0.55, 1.25, 0.6) + green * 0.22, clamp(beam * 1.4, 0.0, 0.9));
    col += green * beam * 0.40 * rise;
    float rim = smoothstep(0.045, 0.0, abs(length(d) - 1.0));
    col += green * rim * 0.65 * uLight;
    // Words running round the foot of it.
    float ta = acos(clamp(x, -1.0, 1.0)) / 3.14159265;
    float row = (front - 0.006) / 0.042;
    if (row > 0.0 && row < 1.0 && in_ > 0.0) {
      float ink = texture2D(uText, vec2(fract((1.0 - ta) * 0.5 - uT * 0.035), row)).a;
      col = mix(col, vec3(0.01, 0.13, 0.05), ink * 0.9 * uLight);
    }
    // Rings running out over the streets.
    for (int i = 0; i < 2; i++) {
      float k = fract(uT * 0.16 + float(i) * 0.5);
      float w = abs(length(d) - 1.0 - k * 1.6);
      col += green * smoothstep(0.03, 0.0, w) * (1.0 - k) * 0.5 * uLight;
    }
  }
  float pd = length((c - uPointer * 0.5) * 2.0);
  col += vec3(1.0, 0.97, 0.85) * exp(-pd * 6.0) * 0.16;

  // Clouds: a white-out that thins from the edges in.
  if (uClouds > 0.0) {
    vec2 k = c * 2.0;
    vec2 drift = vec2(uT * 0.018, uT * 0.006);
    float n = fbm2(k * 1.25 + drift + fbm2(k * 2.6 - drift) * 0.9);
    float fine = fbm2(k * 4.6 + drift * 3.0);
    float mid = 1.0 - smoothstep(0.1, 1.25, length(k * vec2(0.72, 1.0)));
    float cover = uClouds * 1.75 - 0.45 + mid * 0.42 * uClouds;
    float a = smoothstep(0.0, 0.42, cover - (n * 0.85 + fine * 0.22) + 0.35 * uClouds);
    vec3 white = vec3(0.995) - vec3(0.16, 0.13, 0.11) * smoothstep(0.45, 0.8, n) * (1.0 - uClouds) * (1.0 - fine);
    col = mix(col, white, clamp(max(a, smoothstep(0.0, 0.75, mid + (n - 0.5) * 0.5) * uVeil * 0.96), 0.0, 1.0));
  }
  // The map sits in a rounded window.
  if (uMap > 0.0) {
    vec2 half_ = uWin * 0.5;
    float inset = mix(0.0, 12.0, uMap);
    float rad = mix(0.0, 26.0, uMap);
    vec2 b = abs((vUv - 0.5) * uWin) - (half_ - inset - rad);
    float dist = length(max(b, 0.0)) + min(max(b.x, b.y), 0.0) - rad;
    col = mix(col, vec3(0.985), smoothstep(-0.7, 0.7, dist));
  }
  gl_FragColor = vec4(col, 1.0);
}`;

function ribbon() {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 128;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#fff";
  c.font = '104px "Fragment Mono"';
  c.textBaseline = "middle";
  c.fillText("TAKE THE HOUR · TAKE THE HOUR ·", 8, 68, 2040);
  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return map;
}

export type PinSpot = { id: string; x: number; y: number; on: boolean };

export class Town implements Act {
  readonly scene = new THREE.Scene();
  private back;
  private words: Words;
  /** The view of the map: middle (picture space) and how much of its height is seen. */
  private at = { x: 0, y: 0, tall: 0.42 };
  private want = { x: 0, y: 0, tall: 0.42 };
  /** 0 while the clouds act runs, 1 on the map. */
  map = 0;
  private asp = 1.6;
  private readonly home: { x: number; y: number };

  constructor(stage: Stage, town: THREE.Texture) {
    this.home = { x: places.lawn[0] * 1.6, y: places.lawn[1] + 0.03 };
    this.back = backdrop(
      {
        uTown: { value: town },
        uText: { value: ribbon() },
        uMid: { value: new THREE.Vector2() },
        uTall: { value: 0.4 },
        uClouds: { value: 1 },
        uVeil: { value: 1 },
        uMap: { value: 0 },
        uLight: { value: 0 },
        uLawn: { value: new THREE.Vector4(...places.lawn) },
        uWin: { value: new THREE.Vector2(1, 1) },
      },
      TOWN,
    );
    this.scene.add(this.back);
    this.words = new Words(3, this.scene, stage.renderer);
    this.reset();
  }

  /** The most of the picture that fits without showing its edge. */
  private most() {
    return Math.min(0.985, 1.575 / this.asp);
  }
  reset() {
    Object.assign(this.want, { x: this.home.x, y: this.home.y, tall: this.asp < 0.8 ? 0.98 : 0.86 });
    this.hold();
  }
  private hold() {
    const w = this.want;
    w.tall = clamp(w.tall, 0.3, this.most());
    const [hx, hy] = [(w.tall * this.asp) / 2, w.tall / 2];
    w.x = clamp(w.x, hx, 1.6 - hx);
    w.y = clamp(w.y, hy, 1 - hy);
  }
  /** Move by a share of the window's height; zoom by a factor. */
  pan(dx: number, dy: number, now = false) {
    this.want.x += dx * this.at.tall;
    this.want.y += dy * this.at.tall;
    this.hold();
    if (now) Object.assign(this.at, { x: this.want.x, y: this.want.y });
  }
  zoom(k: number) {
    this.want.tall *= k;
    this.hold();
  }
  goto(id: keyof typeof places) {
    const [x, y] = places[id];
    Object.assign(this.want, { x: x * 1.6, y, tall: Math.min(this.want.tall, 0.6) });
    this.hold();
  }
  /** Where the places are in the window, in CSS pixels. */
  spots(f: Frame): PinSpot[] {
    return Object.entries(places)
      .filter(([id]) => id !== "lawn")
      .map(([id, [x, y]]) => {
        const sx = ((x * 1.6 - this.at.x) / this.at.tall / f.asp + 0.5) * f.w;
        const sy = (0.5 - (y - this.at.y) / this.at.tall) * f.h;
        return { id, x: sx, y: sy, on: sx > 24 && sx < f.w - 24 && sy > 60 && sy < f.h - 110 };
      });
  }

  update(f: Frame) {
    this.asp = f.asp;
    this.hold();
    follow(this.back, f);
    const u = this.back.material.uniforms;
    const m = this.map;
    const { at, want, home } = this;
    if (m === 0) {
      Object.assign(at, { x: home.x, y: home.y + 0.02, tall: mix(0.5, 0.42, f.p) * (f.narrow ? 0.9 : 1) });
      if (f.p < 0.9) this.reset();
    } else {
      at.x = damp(at.x, want.x, 5, f.dt);
      at.y = damp(at.y, want.y, 5, f.dt);
      at.tall = damp(at.tall, want.tall, 2.4, f.dt);
    }
    u.uMid.value.set(at.x + (m ? 0 : f.px * 0.004), at.y);
    u.uTall.value = at.tall;
    u.uClouds.value = m
      ? 0
      : track(
          [
            [0, 0.92],
            [0.12, 0.8],
            [0.45, 0.71],
            [0.8, 0.6],
            [0.9, 0.46],
            [0.985, 0],
          ],
          f.p,
        )[0];
    u.uVeil.value = m ? 0 : 1 - ramp(f.p, 0.9, 0.98);
    u.uMap.value = m;
    u.uLight.value = m;
    u.uWin.value.set(f.w, f.h);
    this.words.update(m > 0 ? { ...f, p: 1 } : f);
  }
  draw(stage: Stage, target: THREE.WebGLRenderTarget) {
    stage.into(target, this.scene, stage.camera);
  }
  dispose() {
    free(this.scene);
  }
}
