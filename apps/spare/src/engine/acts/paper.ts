import * as THREE from "three";
import { SCRAPS } from "../content";
import { ramp, seeded, track, mix } from "../ease";
import { Hand, POSES } from "../hand";
import { NOISE } from "../glsl";
import { backdrop, EYE, follow, free, type Act, type Frame, type Stage } from "../stage";
import { face, Words } from "../words";

// The third act: banknotes good for one hour, burning over a blackboard; then a long fall through a
// shredded to-do list, down to a ring of light.

const BOARD = /* glsl */ `
uniform sampler2D uChalk; uniform float uDeep, uRings, uCore, uAway;
void main() {
  vec2 c = vec2((vUv.x - 0.5) * 2.0 * uAsp, vUv.y * 2.0 - 1.0);
  float r = length(c);
  vec3 col = mix(vec3(0.010, 0.016, 0.014), vec3(0.045, 0.115, 0.085), smoothstep(1.7, 0.0, length(c - vec2(0.0, 0.35))));
  float dust = fbm2(c * 2.2 + 4.0);
  col += (dust - 0.5) * 0.035;
  vec2 q = c * 0.42 / max(1.0, uAsp * 0.62) + uPointer * 0.008 + vec2(0.5, 0.5 + uAway * 0.12);
  float chalk = texture2D(uChalk, q, 2.0).r * 0.75 + texture2D(uChalk, q, 5.0).r * 0.5;
  col += vec3(0.30, 0.46, 0.38) * chalk * 0.42 * (1.0 - uDeep) * (0.5 + dust);
  // Falling: a well of green light far up.
  vec3 well = mix(vec3(0.004, 0.006, 0.005), vec3(0.03, 0.24, 0.14), exp(-length((c - vec2(0.0, 1.15)) * vec2(0.55, 1.0)) * 1.75));
  col = mix(col, well * (1.0 - uRings * 0.92), uDeep);
  float pd = length(c - uPointer);
  col += vec3(0.42, 0.52, 0.30) * exp(-pd * 5.0) * 0.16;
  gl_FragColor = vec4(col, 1.0);
}`;

// Rings of light around the last door, and what comes through it while it is held.
const RINGS = /* glsl */ `
uniform float uOn, uHold;
float arc(vec2 c, float rad, float n, float turn, float gap, float wide) {
  float a = atan(c.y, c.x) + turn;
  float r = length(c) * (1.0 + 0.030 * cos(a * n) );
  float cell = abs(fract(a / 6.2831853 * n) - 0.5) * 2.0;
  float px = fwidth(length(c)) * 1.5;
  return smoothstep(wide + px, wide, abs(r - rad)) * smoothstep(1.0 - gap, 1.0 - gap - 0.03, cell);
}
void main() {
  vec2 c = vec2((vUv.x - 0.5) * 2.0 * uAsp, vUv.y * 2.0 - 1.0);
  float r = length(c);
  float an = atan(c.y, c.x);
  float grow = mix(0.35, 1.0, uOn) * (1.0 + uHold * uHold * 1.8);
  vec3 col = vec3(0.0);
  float a = 0.0;
  for (int i = 0; i < 4; i++) {
    float k = float(i);
    float rad = (0.13 + 0.105 * k + 0.02 * k * k) * grow;
    float turn = uT * (0.35 - 0.12 * k) * (mod(k, 2.0) < 0.5 ? 1.0 : -1.0) + k;
    float line = arc(c / (rad / 0.3), 0.3, 8.0 - mod(k, 2.0) * 2.0, turn, 0.22, k > 2.5 ? 0.012 : 0.005 + 0.002 * k);
    float shine = pow(0.5 + 0.5 * sin(an * 2.0 + turn * 2.0 + k), 5.0);
    vec3 tone = mix(vec3(0.03, 0.27, 0.16), vec3(0.88, 1.0, 0.94), shine);
    col = mix(col, tone, line);
    a = max(a, line * (0.55 + 0.45 * shine));
  }
  // The core.
  float core = exp(-r * mix(13.0, 3.2, uHold * uHold)) * (1.7 + uHold * 2.0);
  float hole = smoothstep(0.02, 0.035, r + uHold);
  col += vec3(0.92, 1.0, 0.95) * core * hole;
  a = max(a, clamp(core * hole, 0.0, 1.0));
  // Petals of light, each a wedge, opening while the ring is held.
  if (uHold > 0.0) {
    float wedge = floor((an + uT * 0.25) / 6.2831853 * 13.0);
    float w = hash2(vec2(wedge, 3.0));
    float petal = 0.83 + 0.17 * sqrt(abs(cos((an + uT * 0.12) * 4.0)));
    float reach = uHold * uHold * 2.6 * petal;
    float beam = (0.10 + 0.55 * w) * exp(-max(0.0, r - reach * 0.4) * 1.5) * smoothstep(0.0, 0.5, uHold);
    vec3 green = mix(vec3(0.02, 0.24, 0.10), vec3(0.72, 1.0, 0.86), smoothstep(reach * 1.4, reach * 0.3, r));
    col = mix(col, green * (0.4 + beam), smoothstep(0.0, 0.6, uHold) * 0.75);
    a = max(a, smoothstep(0.0, 0.6, uHold) * 0.75);
    float in1 = smoothstep(reach * 0.68, reach * 0.58, r);
    float halo = exp(-max(0.0, r - reach * 0.6) * 5.0) * smoothstep(0.1, 0.5, uHold);
    col = mix(col, vec3(0.42, 0.95, 0.62), halo * 0.75);
    col = mix(col, vec3(1.0), in1);
    a = max(a, in1);
    float out_ = smoothstep(0.72, 1.0, uHold);
    col = mix(col, vec3(1.0), out_);
    a = max(a, out_);
  }
  gl_FragColor = vec4(col, a * uOn);
}`;

/** A blackboard full of ways to divide a day. */
function chalk() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#000";
  c.fillRect(0, 0, 1024, 1024);
  c.strokeStyle = c.fillStyle = "#fff";
  c.lineWidth = 3;
  const r = seeded(8);
  const lines = [
    "24 − 8 − 9 − 2 = 5?",
    "5 − mail − dinner",
    "t = 60 × (why)",
    "Σ meetings → ∞",
    "lim rest = 0",
    "7 × 24 = 168",
    "168 ÷ me",
    "Sun ≠ Mon − 1",
    "∫ inbox dt",
  ];
  lines.forEach((line, i) => {
    c.save();
    c.translate(90 + (i % 3) * 310 + r() * 40, 150 + Math.floor(i / 3) * 290 + r() * 90);
    c.rotate((r() - 0.5) * 0.14);
    c.font = face("italic", 52 + r() * 18);
    c.fillText(line, 0, 0);
    c.restore();
  });
  for (const [x, y, s] of [
    [280, 330, 90],
    [760, 610, 120],
    [180, 820, 70],
  ]) {
    c.beginPath();
    c.arc(x, y, s, 0, 7);
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6;
      c.moveTo(x + Math.cos(a) * s * 0.86, y + Math.sin(a) * s * 0.86);
      c.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
    }
    c.moveTo(x, y - s * 0.7);
    c.lineTo(x, y);
    c.lineTo(x + s * 0.45, y + s * 0.25);
    c.stroke();
  }
  c.strokeRect(560, 250, 250, 110);
  for (let k = 1; k < 7; k++) c.strokeRect(560, 250, (250 * k) / 7, 110);
  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return map;
}

/** The note's plate, dark on light, without its portrait: guilloche, frames and lettering. */
function plate() {
  const [W, H] = [2048, 880];
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d")!;
  const GREEN = "#2c4a39";
  c.fillStyle = "#c9ccb2";
  c.fillRect(0, 0, W, H);
  const r = seeded(4);
  // Paper: fibres and wear.
  for (let i = 0; i < 2600; i++) {
    c.strokeStyle = r() < 0.5 ? "rgba(90,96,70,.13)" : "rgba(240,240,222,.18)";
    const [x, y, a] = [r() * W, r() * H, r() * 6.3];
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16);
    c.stroke();
  }
  /** Loops wound round a centre, as an engraver's lathe cuts them. */
  const rosette = (
    x: number,
    y: number,
    rad: number,
    petals: number,
    turns: number,
    colour: string,
    wide = 1.3,
  ) => {
    c.strokeStyle = colour;
    c.lineWidth = wide;
    for (let k = 0; k < turns; k++) {
      c.beginPath();
      for (let i = 0; i <= 360; i++) {
        const a = (i / 360) * Math.PI * 2;
        const q = rad * (0.72 + 0.28 * Math.cos(a * petals + (k / turns) * Math.PI * 2));
        c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
      }
      c.stroke();
    }
  };
  /** Waves woven along a band. */
  const weave = (x: number, y: number, w: number, h: number) => {
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    c.fillStyle = "rgba(44,74,57,.2)";
    c.fillRect(x, y, w, h);
    c.strokeStyle = GREEN;
    c.lineWidth = 1.2;
    const along = w > h;
    for (let k = 0; k < 14; k++) {
      c.beginPath();
      const len = along ? w : h;
      const across = along ? h : w;
      for (let i = 0; i <= len; i += 5) {
        const v = across / 2 + Math.sin(i * 0.052 + (k * Math.PI) / 7) * across * 0.46;
        if (along) c.lineTo(x + i, y + v);
        else c.lineTo(x + v, y + i);
      }
      c.stroke();
    }
    c.restore();
  };
  weave(40, 40, W - 80, 62);
  weave(40, H - 102, W - 80, 62);
  weave(40, 102, 62, H - 204);
  weave(W - 102, 102, 62, H - 204);
  c.strokeStyle = GREEN;
  c.lineWidth = 5;
  c.strokeRect(34, 34, W - 68, H - 68);
  c.lineWidth = 3;
  c.strokeRect(108, 108, W - 216, H - 216);
  rosette(1640, 470, 210, 16, 13, "rgba(38,110,70,.75)");
  rosette(1640, 470, 120, 9, 9, "rgba(38,110,70,.75)");
  rosette(385, 440, 128, 12, 10, GREEN);
  for (const [x, y] of [
    [150, 150],
    [W - 150, 150],
    [150, H - 150],
    [W - 150, H - 150],
  ]) {
    c.fillStyle = "#c9ccb2";
    c.beginPath();
    c.arc(x, y, 74, 0, 7);
    c.fill();
    rosette(x, y, 78, 10, 8, GREEN);
    c.fillStyle = GREEN;
    c.textAlign = "center";
    c.font = face("serif", 108);
    c.fillText("1", x, y + 36);
  }
  c.fillStyle = GREEN;
  c.textAlign = "center";
  c.font = face("serif", 74);
  c.fillText("THE BANK", 560, 182);
  c.fillText("OF LATER", 1330, 182);
  c.font = face("serif", 158);
  c.fillText("One Hour", 1590, 322);
  c.font = face("serif", 40);
  c.fillText("NOT REDEEMABLE TODAY", 1600, 690);
  c.fillText("SPARE TIME NOTE", 430, 262);
  c.fillStyle = "#1d6b45";
  c.font = '50px "Fragment Mono"';
  c.fillText("SP 00006000 0", 440, 610);
  c.fillText("SP 00006000 0", 1590, 752);
  c.fillStyle = GREEN;
  c.font = face("script", 66);
  c.fillText("N. O. Hurry", 430, 700);
  c.font = face("serif", 30);
  c.fillText("Keeper of the Clock", 430, 742);
  c.font = face("serif", 92);
  c.fillText("60", 385, 470);
  c.font = face("serif", 46);
  c.fillText("SIXTY MINUTES", W / 2, H - 122);
  const map = new THREE.CanvasTexture(canvas);
  map.anisotropy = 8;
  return map;
}

const NOTE_VERTEX = /* glsl */ `
uniform float uT, uSeed, uBend; varying vec2 vUv; varying vec3 vN; varying float vD;
void main() {
  vUv = uv;
  vec3 p = position;
  float a = p.x * 2.4 + uT * 0.8 + uSeed * 7.0;
  float b = p.x * 1.2 + p.y * 3.2 - uT * 0.6 + uSeed * 3.0;
  p.z += (sin(a) * 0.075 + sin(b) * 0.05 + p.x * p.x * 0.10 * sin(uSeed * 9.0 + uT * 0.3)) * uBend;
  vec3 n = normalize(vec3(-(cos(a) * 0.18 + cos(b) * 0.06 + p.x * 0.2 * sin(uSeed * 9.0 + uT * 0.3)) * uBend, -cos(b) * 0.16 * uBend, 1.0));
  vN = mat3(modelMatrix) * n;
  vec4 v = viewMatrix * modelMatrix * vec4(p, 1.0);
  vD = -v.z;
  gl_Position = projectionMatrix * v;
}`;
const NOTE = /* glsl */ `
uniform sampler2D uPlate, uFace; uniform float uSeed, uBurn, uOn, uSharp, uDim; uniform vec3 uPoint;
varying vec2 vUv; varying vec3 vN; varying float vD;
${NOISE}
void main() {
  vec2 q = vec2(vUv.x * 2.327, vUv.y);
  float blur = clamp(abs(vD - uSharp) * 1.7 - 0.5, 0.0, 6.0);
  vec3 col = texture2D(uPlate, vUv, blur).rgb;
  // The portrait: a hand, cut in lines that swell where it is dark.
  vec2 o = (vUv - vec2(0.5, 0.49)) / vec2(0.148, 0.375);
  float in_ = smoothstep(1.0, 0.985 - blur * 0.02, length(o));
  if (in_ > 0.0) {
    vec4 pic = texture2D(uFace, o * vec2(0.5, 0.5) + 0.5, blur);
    float l = dot(pic.rgb, vec3(0.333));
    float line = 0.5 + 0.5 * sin((q.y + l * 0.035 + 0.02 * sin(q.x * 9.0)) * 640.0);
    float hatch = 0.5 + 0.5 * sin((q.x * 0.8 + q.y + l * 0.02) * 520.0);
    float cut = smoothstep(l * 1.25 - 0.18, l * 1.25 + 0.18, line * 0.8) * 0.75 + smoothstep(l * 1.9, l * 1.9 + 0.2, hatch * 0.55) * 0.5;
    vec3 man = mix(vec3(0.80, 0.82, 0.71), vec3(0.12, 0.20, 0.155), clamp(cut, 0.0, 1.0));
    man = mix(man, mix(vec3(0.16, 0.24, 0.19), vec3(0.76, 0.78, 0.67), smoothstep(0.1, 0.8, l)), clamp(blur * 0.8, 0.15, 1.0));
    vec3 field = mix(vec3(0.10, 0.19, 0.14), vec3(0.17, 0.29, 0.215), 0.5 + 0.5 * sin(q.y * 640.0));
    vec3 inside = mix(field, man, pic.a);
    col = mix(col, inside, in_);
    float rim = smoothstep(0.03, 0.0, abs(length(o) - 0.985));
    col = mix(col, vec3(0.13, 0.22, 0.17), rim);
  }
  vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
  float l = 0.38 + 0.62 * clamp(dot(n, normalize(vec3(0.3, 0.6, 0.7))), 0.0, 1.0);
  col *= l * uDim * vec3(0.78, 0.84, 0.74);
  col += vec3(0.42, 0.42, 0.22) * exp(-length(gl_FragCoord.xy / uPoint.z - uPoint.xy) * 5.0) * 0.35 * col * 3.0;
  float a = uOn;
  if (uBurn > 0.0) {
    float m = fbm2(q * 2.1 + uSeed * 13.0) * 0.75 + noise2(q * 12.0 + uSeed) * 0.10 + 0.13 * (0.5 + 0.5 * sin(uSeed * 21.0 + vUv.x * 4.0));
    float e = m - uBurn * 1.02;
    a *= smoothstep(0.0, 0.004 + blur * 0.004, e);
    float w = 0.030 * (1.0 + blur * 0.5);
    col = mix(col, vec3(0.02, 0.012, 0.006), smoothstep(w * 5.0, w * 1.6, e));
    float hot = smoothstep(w, 0.0, e);
    col += mix(vec3(1.0, 0.42, 0.04), vec3(1.0, 0.92, 0.42), hot) * hot * 1.7;
  }
  if (a < 0.003) discard;
  gl_FragColor = vec4(col, a);
}`;

const SCRAP = /* glsl */ `
uniform sampler2D uPlate; uniform float uSeed, uOn, uSharp, uDim; varying vec2 vUv; varying vec3 vN; varying float vD;
${NOISE}
void main() {
  float blur = clamp(abs(vD - uSharp) * 1.1 - 0.6, 0.0, 6.0);
  vec3 col = texture2D(uPlate, vUv, blur).rgb;
  float torn = noise2(vec2(vUv.x * 40.0, uSeed)) * 0.035 + noise2(vec2(vUv.x * 9.0, uSeed + 4.0)) * 0.03;
  float e = min(vUv.y - torn, 1.0 - torn - vUv.y);
  float s = 0.004 + blur * 0.012;
  float a = smoothstep(0.0, s, e) * smoothstep(0.0, s * 1.6, min(vUv.x, 1.0 - vUv.x));
  vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
  float l = 0.35 + 0.65 * clamp(dot(n, normalize(vec3(0.2, 0.7, 0.6))), 0.0, 1.0);
  gl_FragColor = vec4(col * l * uDim * vec3(0.72, 0.86, 0.68), a * uOn);
}`;

function scrap(text: string, n: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 720;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#c3ccb0";
  c.fillRect(0, 0, 512, 720);
  c.strokeStyle = "rgba(40,70,52,.3)";
  c.lineWidth = 2;
  for (let y = 150; y < 700; y += 62) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(512, y);
    c.stroke();
  }
  c.fillStyle = "#1d2f26";
  c.font = '24px "Fragment Mono"';
  c.fillText(`TO DO · ${String(n * 7 + 12)} of 214`, 44, 96);
  c.font = face("serif", 72);
  let [line, y] = ["", 212];
  let first = true;
  const put = (t: string) => {
    if (first) {
      c.font = face("script", 128);
      c.fillText(t[0], 30, y + 6);
      const d = c.measureText(t[0]).width;
      c.font = face("serif", 72);
      c.fillText(t.slice(1), 30 + d * 0.86, y);
      first = false;
    } else c.fillText(t, 44, y);
    y += 70;
  };
  for (const word of text.split(" ")) {
    if (c.measureText(`${line} ${word}`).width > 400) {
      put(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  put(line);
  c.strokeStyle = "#1d2f26";
  c.lineWidth = 4;
  c.strokeRect(44, 612, 34, 34);
  c.font = face("italic", 40);
  c.fillText("moved to tomorrow", 96, 643);
  const map = new THREE.CanvasTexture(canvas);
  map.anisotropy = 4;
  return map;
}

type Note = {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  at: [number, number, number];
  turn: [number, number, number];
  burn: number;
};
const DEPTH = 22;

export class Paper implements Act {
  readonly scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.05, 40);
  private back;
  private rings = backdrop({ uOn: { value: 0 }, uHold: { value: 0 } }, RINGS, 15);
  private notes: Note[] = [];
  private scraps: {
    mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
    at: THREE.Vector3;
    seed: number;
  }[] = [];
  private shreds;
  private embers;
  private words: Words;
  private face: THREE.WebGLRenderTarget;

  constructor(stage: Stage) {
    this.back = backdrop(
      { uChalk: { value: chalk() }, uDeep: { value: 0 }, uRings: { value: 0 }, uAway: { value: 0 } },
      BOARD,
    );
    this.face = this.portrait(stage);
    const map = plate();
    const r = seeded(33);
    const sheet = new THREE.PlaneGeometry(2.327, 1, 48, 20);
    const uPoint = { value: new THREE.Vector3() };
    const places: [number, number, number][] = [
      [0, 0, 0],
      [-1.35, 0.5, -1.0],
      [1.25, 0.75, -1.6],
      [-0.5, -0.95, 0.7],
      [1.55, -0.55, 0.5],
      [0.2, 1.25, -2.4],
      [-2.1, -0.4, -2.2],
      [2.3, 0.1, -2.8],
      [-1.0, 1.5, 0.4],
    ];
    places.forEach((at, i) => {
      const mesh = new THREE.Mesh(
        sheet,
        new THREE.ShaderMaterial({
          uniforms: {
            uPlate: { value: map },
            uFace: { value: this.face.texture },
            uT: { value: 0 },
            uSeed: { value: i ? r() * 5 : 0.3 },
            uBend: { value: i ? 1.2 : 0 },
            uBurn: { value: 0 },
            uOn: { value: 1 },
            uSharp: { value: EYE },
            uDim: { value: i ? 0.75 : 1 },
            uPoint,
          },
          vertexShader: NOTE_VERTEX,
          fragmentShader: NOTE,
          transparent: true,
          side: THREE.DoubleSide,
        }),
      );
      mesh.renderOrder = Math.round(at[2] * 2) - 1;
      this.scene.add(mesh);
      this.notes.push({
        mesh,
        at,
        turn: [(r() - 0.5) * 1.3, (r() - 0.5) * 1.2, (r() - 0.5) * 1.6],
        burn: 0.14 + r() * 0.06,
      });
    });
    SCRAPS.concat(SCRAPS.slice(0, 5)).forEach((text, i, all) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.71, 1, 16, 10),
        new THREE.ShaderMaterial({
          uniforms: {
            uPlate: { value: scrap(text, i) },
            uT: { value: 0 },
            uSeed: { value: i * 1.7 + 0.4 },
            uBend: { value: 1 },
            uOn: { value: 1 },
            uSharp: { value: 2.6 },
            uDim: { value: 1 },
          },
          vertexShader: NOTE_VERTEX,
          fragmentShader: SCRAP,
          transparent: true,
          side: THREE.DoubleSide,
        }),
      );
      const a = i * 2.4;
      const z = -1.5 - (i / all.length) * (DEPTH - 3.5);
      this.scraps.push({
        mesh,
        seed: i,
        at: new THREE.Vector3(Math.cos(a) * (0.75 + r() * 0.45), Math.sin(a) * (0.5 + r() * 0.35), z),
      });
      this.scene.add(mesh);
    });
    this.shreds = this.makeShreds();
    this.embers = this.makeEmbers();
    this.scene.add(this.back, this.rings, this.shreds, this.embers);
    this.words = new Words(2, this.scene, stage.renderer);
  }

  /** The story's own hand, sat for its portrait once. */
  private portrait(stage: Stage) {
    const target = new THREE.WebGLRenderTarget(764, 832, {
      samples: 4,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
    });
    const scene = new THREE.Scene();
    const hand = new Hand("flesh");
    hand.uniforms.uGrey.value = 1;
    hand.uniforms.uKeyDir.value.set(-0.55, 0.65, 0.45).normalize();
    hand.uniforms.uGain.value = 1.2;
    hand.group.position.set(0.02, -0.55, 0);
    hand.group.rotation.set(0, 1.5, -0.05, "ZXY");
    hand.group.scale.setScalar(0.5);
    hand.pose(POSES.rest, POSES.rest, 0);
    scene.add(hand.group);
    // The same picture the last act ends on, cut to the oval.
    const h = 0.72;
    const camera = new THREE.OrthographicCamera(-h * 0.918, h * 0.918, h, -h, 0.1, 9);
    camera.position.z = 4;
    stage.renderer.setClearColor(0, 0);
    stage.into(target, scene, camera);
    free(scene);
    return target;
  }

  private makeShreds() {
    const n = 420;
    const r = seeded(77);
    const strip = new THREE.PlaneGeometry(1, 1, 1, 26);
    const g = new THREE.InstancedBufferGeometry();
    g.index = strip.index;
    g.setAttribute("position", strip.attributes.position);
    g.setAttribute("uv", strip.attributes.uv);
    const at = new Float32Array(n * 4);
    const seed = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2;
      const d = 0.42 + r() ** 0.7 * 1.7;
      at.set([Math.cos(a) * d * 1.35, Math.sin(a) * d, -1.2 - r() * (DEPTH - 2.5), r()], i * 4);
      seed.set([r(), r(), r(), r()], i * 4);
    }
    g.setAttribute("aAt", new THREE.InstancedBufferAttribute(at, 4));
    g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 4));
    g.instanceCount = n;
    const mesh = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: { uT: { value: 0 }, uOn: { value: 0 } },
        vertexShader: /* glsl */ `
          attribute vec4 aAt, aSeed; uniform float uT; varying vec2 vUv; varying vec3 vN; varying float vD; varying float vS;
          mat3 turn(vec3 a) {
            vec3 c = cos(a), s = sin(a);
            return mat3(c.z, s.z, 0.0, -s.z, c.z, 0.0, 0.0, 0.0, 1.0) * mat3(c.y, 0.0, -s.y, 0.0, 1.0, 0.0, s.y, 0.0, c.y) * mat3(1.0, 0.0, 0.0, 0.0, c.x, s.x, 0.0, -s.x, c.x);
          }
          void main() {
            vUv = uv; vS = aSeed.w;
            float len = 0.45 + aSeed.x * 0.95;
            float wide = 0.035 + aSeed.y * 0.055;
            // A strip rolled up along its length and twisted a little: integrate the curl.
            float curl = (aSeed.z - 0.5) * 9.0 + sin(uT * 0.5 + aSeed.w * 20.0) * 0.5;
            float t = position.y;
            float a = curl * t;
            float s = abs(curl) < 0.05 ? t : sin(a) / curl;
            float c = abs(curl) < 0.05 ? 0.0 : (1.0 - cos(a)) / curl;
            float tw = t * (aSeed.x - 0.5) * 4.0;
            vec3 across = vec3(cos(tw), -sin(tw) * sin(a), sin(tw) * cos(a));
            vec3 p = vec3(0.0, s, c) * len + across * position.x * wide;
            vec3 n = normalize(cross(across, vec3(0.0, cos(a), sin(a))));
            mat3 m = turn(aSeed.zyx * 6.28 + uT * (aSeed.wzx - 0.5) * 0.35);
            vN = m * n;
            vec4 v = viewMatrix * vec4(m * p + aAt.xyz, 1.0);
            vD = -v.z;
            gl_Position = projectionMatrix * v;
          }`,
        fragmentShader: /* glsl */ `
          uniform float uOn; varying vec2 vUv; varying vec3 vN; varying float vD; varying float vS;
          void main() {
            vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
            float l = 0.16 + 0.84 * pow(clamp(dot(n, normalize(vec3(0.25, 0.8, 0.5))), 0.0, 1.0), 1.3);
            vec3 col = mix(vec3(0.50, 0.70, 0.52), vec3(0.82, 0.88, 0.80), vS) * l;
            float far = smoothstep(12.0, 2.5, vD);
            col = mix(vec3(0.004, 0.02, 0.012), col, far * 0.95);
            float near = smoothstep(0.35, 1.5, vD);
            float soft = 0.04 + (1.0 - near) * 0.45;
            float a = smoothstep(0.0, soft, min(vUv.x, 1.0 - vUv.x)) * smoothstep(0.1, 0.5, vD);
            gl_FragColor = vec4(col, a * uOn * smoothstep(13.0, 8.0, vD));
          }`,
        transparent: true,
        side: THREE.DoubleSide,
      }),
    );
    mesh.frustumCulled = false;
    mesh.renderOrder = 1;
    return mesh;
  }

  private makeEmbers() {
    const n = 170;
    const r = seeded(12);
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        Array.from({ length: n * 3 }, () => r()),
        3,
      ),
    );
    g.setAttribute(
      "aSeed",
      new THREE.Float32BufferAttribute(
        Array.from({ length: n }, () => r()),
        1,
      ),
    );
    const mesh = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        uniforms: {
          uT: { value: 0 },
          uH: { value: 1 },
          uFire: { value: 0 },
          uDust: { value: 0 },
          uAsp: { value: 1 },
        },
        vertexShader: /* glsl */ `
          attribute float aSeed; uniform float uT, uH, uAsp; varying float vS; varying float vB;
          void main() {
            vec3 q = fract(position + vec3(0.02 * sin(uT * 0.7 + aSeed * 40.0), uT * (0.03 + aSeed * 0.05), 0.0));
            vS = aSeed; vB = step(0.88, aSeed);
            float flick = 0.6 + 0.4 * sin(uT * 7.0 + aSeed * 60.0);
            gl_Position = vec4((q.xy * 2.0 - 1.0) * 1.1, 0.0, 1.0);
            gl_PointSize = uH * (vB > 0.5 ? 0.016 : 0.0035 + 0.003 * position.z) * flick;
          }`,
        fragmentShader: /* glsl */ `
          uniform float uFire, uDust; varying float vS; varying float vB;
          void main() {
            float d = length(gl_PointCoord - 0.5) * 2.0;
            float a = smoothstep(1.0, vB > 0.5 ? 0.0 : 0.4, d) * (vB > 0.5 ? 0.35 : 0.9);
            vec3 fire = mix(vec3(1.0, 0.36, 0.05), vec3(1.0, 0.8, 0.3), vS);
            vec3 col = mix(vec3(0.85, 0.95, 0.9), fire, uFire);
            gl_FragColor = vec4(col, a * max(uFire, uDust * step(0.55, vS)));
          }`,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    );
    mesh.frustumCulled = false;
    mesh.renderOrder = 8;
    return mesh;
  }

  update(f: Frame) {
    const { p, t, asp } = f;
    follow(this.back, f);
    follow(this.rings, f);
    const deep = ramp(p, 0.28, 0.4);
    const rings = ramp(p, 0.89, 0.99);
    const b = this.back.material.uniforms;
    b.uDeep.value = deep;
    b.uAway.value = p;
    b.uRings.value = rings;
    this.rings.material.uniforms.uOn.value = rings;
    this.rings.material.uniforms.uHold.value = f.hold;
    this.rings.visible = rings > 0;

    // Notes: the first starts so close that its oval is the window, then all of them drift up and burn.
    const [z, x, y, spin, tip] = track(
      [
        [0, 1.8, 0, 0.02, 0, 0],
        [0.04, 1.35, 0, 0.0, -0.05, 0.03],
        [0.12, 0.45, 0.05, 0.05, -0.1, -0.15],
        [0.2, 0.1, 0.15, 0.1, 0.2, -0.5],
        [0.32, -0.6, 0.25, 0.7, 0.6, -1.0],
      ],
      p,
    );
    const s = f.narrow ? 0.62 : 1;
    this.notes.forEach((o, i) => {
      const u = o.mesh.material.uniforms;
      const from = i ? o.burn : 0.19;
      const burn = p < from ? 0 : 0.24 + ((p - from) / 0.13) * 0.56;
      o.mesh.visible = burn < 0.8;
      if (!o.mesh.visible) return;
      u.uT.value = t;
      u.uBurn.value = burn;
      if (i === 0) {
        o.mesh.position.set(x + f.px * 0.02, y + f.py * 0.02, z);
        o.mesh.rotation.set(tip, tip * 0.4, spin);
        o.mesh.scale.setScalar(mix(1, s * 1.25, ramp(p, 0.02, 0.16)));
        u.uBend.value = ramp(p, 0.03, 0.14) * 1.3;
        u.uSharp.value = EYE - z;
        return;
      }
      const go = p - 0.12;
      o.mesh.position.set(
        o.at[0] * Math.min(asp, 1.8) * 0.72,
        o.at[1] + go * 3.2 - (1 - ramp(p, 0.02, 0.14)) * 0.8 * Math.sign(o.at[1]) * -1,
        o.at[2],
      );
      o.mesh.rotation.set(o.turn[0] + p * 2.4, o.turn[1] + t * 0.05, o.turn[2] + p * 1.6);
      o.mesh.scale.setScalar(s * 0.95);
      u.uSharp.value = EYE - 0.2;
      u.uOn.value = ramp(p, 0.03, 0.09);
    });

    // The fall.
    const down = ramp(p, 0.36, 0.46) * 0.1 + (Math.max(0, p - 0.4) / 0.5) * 0.9;
    const cam = this.camera;
    cam.aspect = asp;
    cam.updateProjectionMatrix();
    cam.position.set(f.px * 0.08, f.py * 0.06, EYE - (p > 0.34 ? down * (DEPTH + 1) : 0));
    cam.rotation.set(f.py * 0.03, -f.px * 0.03, p > 0.34 ? (p - 0.34) * 0.9 : 0);
    const on = ramp(p, 0.36, 0.45);
    this.shreds.visible = on > 0 && p < 0.97;
    this.shreds.material.uniforms.uT.value = t;
    this.shreds.material.uniforms.uOn.value = on;
    for (const o of this.scraps) {
      const d = cam.position.z - o.at.z;
      o.mesh.visible = on > 0 && d > 0.3 && d < 10;
      if (!o.mesh.visible) continue;
      const u = o.mesh.material.uniforms;
      u.uT.value = t;
      u.uOn.value = on * ramp(d, 0.35, 1.0) * ramp(d, 10, 7);
      u.uDim.value = mix(1, 0.25, ramp(d, 3, 9));
      o.mesh.position.set(o.at.x * (f.narrow ? 0.55 : 1), o.at.y, o.at.z);
      o.mesh.rotation.set(
        Math.sin(t * 0.3 + o.seed) * 0.35,
        Math.cos(t * 0.27 + o.seed * 2) * 0.45,
        Math.sin(o.seed * 5) * 0.4 - cam.rotation.z * 0.6,
      );
      o.mesh.scale.setScalar(0.72);
      o.mesh.renderOrder = 2 + 1 / (1 + d);
    }

    const e = this.embers.material.uniforms;
    e.uT.value = t;
    e.uH.value = f.h * Math.min(devicePixelRatio, 1.5);
    e.uFire.value = ramp(p, 0.1, 0.18) * (1 - ramp(p, 0.32, 0.4));
    e.uDust.value = ramp(p, 0.36, 0.44) * (1 - f.hold);
    this.notes[0].mesh.material.uniforms.uPoint.value.set(((f.px + 1) / 2) * asp, (f.py + 1) / 2, f.h);
    this.words.update(f);
  }

  draw(stage: Stage, target: THREE.WebGLRenderTarget) {
    const u = this.notes[0].mesh.material.uniforms.uPoint.value as THREE.Vector3;
    u.z = target.height;
    stage.into(target, this.scene, this.camera);
  }
  dispose() {
    free(this.scene);
    this.embers.geometry.dispose();
    this.embers.material.dispose();
    this.face.dispose();
  }
}
