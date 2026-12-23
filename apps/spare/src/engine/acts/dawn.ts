import * as THREE from "three";
import { track, ramp, seeded, mix } from "../ease";
import { Hand, POSES, poseAt } from "../hand";
import { backdrop, follow, free, type Act, type Frame, type Stage } from "../stage";
import { Words } from "../words";

// The first act, and the gate before it. White paper, a green hand among the things that fill a
// day, then the garden they were supposed to pay for, where another hand reaches back.

const GATE = /* glsl */ `
/** How much of the ring drawn so far lets the clean picture through, and its burning edge. */
uniform float uDrawn, uFrom, uBurst, uRing;
vec2 burnt(vec2 c, float t) {
  float r = length(c);
  float a = atan(c.y, c.x);
  float turn = mod(uFrom - a, 6.2831853) / 6.2831853;
  float ragged = fbm2(c * 7.0 + 3.0) - 0.5;
  float on = smoothstep(uDrawn, uDrawn - 0.05, turn + ragged * 0.04);
  // It starts as raggedly as it ends, until both ends meet.
  on *= mix(smoothstep(0.0, 0.05, turn + ragged * 0.04), 1.0, smoothstep(0.88, 1.0, uDrawn));
  float wide = 0.16 + ragged * 0.22 + 0.02 * sin(t * 3.0 + a * 5.0);
  float d = abs(r - uRing) - wide * on * min(1.0, uDrawn * 5.0) + (1.0 - on) * 0.3;
  d = min(d, r - uBurst * 3.4 - ragged * 0.5 * uBurst);
  if (uDrawn <= 0.0 && uBurst <= 0.0) d = 1.0;
  return vec2(smoothstep(0.012, -0.012, d), exp(-abs(d) * 34.0) + exp(-abs(d) * 9.0) * 0.35);
}`;

const BACK = /* glsl */ `
uniform sampler2D uGarden; uniform float uOpen, uPlace, uGate;
${GATE}
float rays(vec2 c) {
  vec2 from = vec2(uAsp * 0.86, 1.5);
  vec2 d = c - from;
  float a = atan(d.x, -d.y);
  float s = noise2(vec2(a * 9.0, uT * 0.05)) * 0.6 + noise2(vec2(a * 23.0, 4.0 - uT * 0.07)) * 0.4;
  return pow(smoothstep(0.35, 0.95, s), 1.4) * exp(-length(d) * 0.55) * 1.5;
}
void main() {
  vec2 c = vec2((vUv.x - 0.5) * 2.0 * uAsp, vUv.y * 2.0 - 1.0);
  float r = length(c * vec2(min(1.0, 1.3 / uAsp), 1.0));
  float n = fbm2(c * 1.4 + uT * 0.05);
  // Paper: white, green rising at the lower corners.
  vec3 paper = mix(vec3(0.995), vec3(0.62, 0.80, 0.73), smoothstep(0.75, 1.75, r + (0.1 - c.y) * 0.35) * 0.9);
  // A pale teal morning, light falling from the upper right.
  vec3 air = mix(vec3(0.70, 0.88, 0.87), vec3(0.90, 0.97, 0.97), smoothstep(-0.9, 1.0, c.y + c.x * 0.35));
  air = mix(air, vec3(0.62, 0.84, 0.76), smoothstep(0.1, -1.1, c.y) * 0.55);
  air += rays(c) * 0.28;
  float hole = uOpen * 3.0 - 0.35;
  float open = smoothstep(0.1, -0.12, r - hole + (n - 0.5) * 0.9);
  vec3 col = mix(paper, air, open);
  // The garden, under a sky with some weather in it.
  if (uPlace > 0.0) {
    float cover = max(uAsp / 1.6, 1.0);
    vec2 g = vec2(c.x / 1.6, c.y) / cover * mix(0.93, 0.86, uPlace) + uPointer * vec2(0.006, 0.006);
    g = vec2(g.x * 0.5 + 0.5, g.y * 0.5 + 0.5);
    vec4 pic = texture2D(uGarden, g);
    vec2 sk = c * vec2(0.8, 1.7) + vec2(uT * 0.012, 0.0);
    float cl = fbm2(sk + fbm2(sk * 2.0) * 0.6);
    vec3 sky = mix(vec3(0.36, 0.60, 0.84), vec3(0.86, 0.94, 0.98), smoothstep(1.1, -0.2, c.y));
    sky = mix(sky, vec3(1.0, 0.995, 0.98), smoothstep(0.42, 0.72, cl));
    sky = mix(sky, vec3(0.70, 0.78, 0.86), smoothstep(0.60, 0.88, cl) * 0.35);
    vec3 land = pow(pic.rgb, vec3(0.80)) * vec3(1.16, 1.14, 1.06);
    vec3 place = mix(sky, land, pic.a);
    // Mist where the land meets the sky, and light over everything on the right.
    place = mix(place, vec3(1.0, 0.98, 0.92), exp(-pow((c.y + 0.10) * 4.2, 2.0)) * 0.42);
    place += rays(c) * vec3(0.72, 0.70, 0.62);
    place += vec3(1.0, 0.95, 0.80) * exp(-length(c - vec2(0.1, -0.04)) * 3.2) * 0.32;
    float edge = smoothstep(0.62, 1.05, abs(c.x) / uAsp) * 0.55 + smoothstep(-0.55, -1.0, c.y) * 0.7;
    vec3 soft = texture2D(uGarden, g, 4.5).rgb;
    place = mix(place, mix(vec3(0.74, 0.86, 0.80), soft, 0.35), clamp(edge, 0.0, 1.0) * 0.8);
    float inn = smoothstep(0.0, 1.0, uPlace * 1.7 - (fbm2(c * 2.0) * 0.7));
    col = mix(col, vec3(1.0), smoothstep(0.0, 0.35, uPlace) * (1.0 - inn));
    col = mix(col, place, inn);
  }
  // A warm light under the pointer.
  float pd = length(c - uPointer);
  col += vec3(1.0, 0.97, 0.78) * (exp(-pd * 5.0) * 0.55 + exp(-pd * 16.0) * 0.6) * (1.0 - uGate);
  if (uGate > 0.0) {
    // Behind frosted glass, before the ring is drawn.
    float frost = fbm2(c * vec2(5.0, 9.0) + fbm2(c * 3.0) * 2.4);
    float crack = pow(1.0 - abs(fbm2(c * 3.2 + 9.0) * 2.0 - 1.0), 9.0);
    vec3 ice = mix(vec3(0.42, 0.67, 0.55), vec3(0.93, 0.985, 0.965), smoothstep(0.25, 1.35, r + frost * 0.35));
    ice += (frost - 0.5) * 0.22 + crack * 0.10;
    vec2 b = burnt(c, uT);
    vec3 g = mix(ice, mix(vec3(0.80, 0.93, 0.90), vec3(1.0), smoothstep(1.0, 0.0, r)), b.x);
    col = mix(col, g, uGate);
  }
  gl_FragColor = vec4(col, 1.0);
}`;

// What burns is drawn over the hand as well.
const EMBER = /* glsl */ `
uniform float uGate, uHint, uFlash;
${GATE}
void main() {
  vec2 c = vec2((vUv.x - 0.5) * 2.0 * uAsp, vUv.y * 2.0 - 1.0);
  vec2 b = burnt(c, uT);
  vec3 col = mix(vec3(1.0, 0.93, 0.62), vec3(1.0), b.y) * b.y;
  float a = clamp(b.y, 0.0, 1.0);
  // The hint: a thin ring with a comet running round it.
  float r = length(c);
  float an = mod(-atan(c.y, c.x) - uT * 1.7, 6.2831853) / 6.2831853;
  float px = fwidth(r);
  float line = smoothstep(px * 1.5, 0.0, abs(r - uRing) - 0.003);
  float tail = pow(an, 3.0);
  float glow = exp(-abs(r - uRing) * 26.0) * pow(an, 6.0) * 0.55;
  float head = exp(-length(c - uRing * vec2(cos(-uT * 1.7), sin(-uT * 1.7))) * 46.0);
  float ring = (line * (0.28 + tail) + glow + head) * uHint;
  col = mix(col, vec3(1.0), clamp(ring, 0.0, 1.0));
  a = max(a, clamp(ring, 0.0, 1.0));
  a = max(a, uFlash);
  col = mix(col, vec3(1.0), uFlash);
  gl_FragColor = vec4(col, a * uGate);
}`;

const COINS = ["mail", "clock", "calendar", "phone", "check", "chat", "chart", "alarm"] as const;
const INKS = ["#d8452e", "#118a67", "#2b6fb3", "#c58a1c", "#118a67", "#7a4bb0", "#2b6fb3", "#d8452e"];

/** The things that fill a day, drawn as one sheet of eight. */
function coinSheet() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const c = canvas.getContext("2d")!;
  c.lineCap = c.lineJoin = "round";
  COINS.forEach((name, i) => {
    c.save();
    c.translate((i % 4) * 256 + 128, Math.floor(i / 4) * 256 + 128);
    c.fillStyle = "#fbfbf8";
    c.fillRect(-128, -128, 256, 256);
    c.strokeStyle = c.fillStyle = INKS[i];
    c.lineWidth = 13;
    c.beginPath();
    if (name === "mail") {
      c.roundRect(-56, -38, 112, 78, 9);
      c.moveTo(-50, -30);
      c.lineTo(0, 10);
      c.lineTo(50, -30);
    } else if (name === "clock" || name === "alarm") {
      c.arc(0, 0, 50, 0, 7);
      c.moveTo(0, -28);
      c.lineTo(0, 0);
      c.lineTo(20, 14);
      if (name === "alarm") {
        c.moveTo(-62, -40);
        c.lineTo(-40, -60);
        c.moveTo(62, -40);
        c.lineTo(40, -60);
      }
    } else if (name === "calendar") {
      c.roundRect(-52, -46, 104, 98, 9);
      c.moveTo(-52, -14);
      c.lineTo(52, -14);
      c.moveTo(-24, -60);
      c.lineTo(-24, -36);
      c.moveTo(24, -60);
      c.lineTo(24, -36);
      c.fillRect(10, 8, 24, 24);
    } else if (name === "phone") {
      c.roundRect(-32, -58, 64, 116, 12);
      c.moveTo(-8, 40);
      c.lineTo(8, 40);
    } else if (name === "check") {
      c.lineWidth = 20;
      c.moveTo(-46, 4);
      c.lineTo(-12, 38);
      c.lineTo(50, -34);
    } else if (name === "chat") {
      c.roundRect(-56, -48, 112, 76, 22);
      c.moveTo(-22, 28);
      c.lineTo(-30, 54);
      c.lineTo(4, 28);
      for (const x of [-26, 0, 26]) c.fillRect(x - 6, -16, 12, 12);
    } else {
      c.lineWidth = 20;
      for (const [x, h] of [
        [-42, 30],
        [-14, 58],
        [14, 44],
        [42, 88],
      ]) {
        c.moveTo(x, 44);
        c.lineTo(x, 44 - h);
      }
    }
    c.stroke();
    c.restore();
  });
  return new THREE.CanvasTexture(canvas);
}

export class Dawn implements Act {
  readonly scene = new THREE.Scene();
  private back;
  private ember;
  private green = new Hand("jelly");
  private pink = new Hand("flesh");
  private coins: THREE.Group;
  private petals;
  private words: Words;
  private gate = {
    uDrawn: { value: 0 },
    uFrom: { value: 0 },
    uBurst: { value: 0 },
    uRing: { value: 0.4 },
    uGate: { value: 1 },
  };

  constructor(stage: Stage, garden: THREE.Texture) {
    this.back = backdrop(
      {
        uGarden: { value: garden },
        uOpen: { value: 0 },
        uPlace: { value: 0 },
        ...this.gate,
      },
      BACK,
    );
    this.ember = backdrop({ ...this.gate, uHint: { value: 0 }, uFlash: { value: 0 } }, EMBER, 30);
    this.coins = this.makeCoins();
    this.petals = this.makePetals();
    this.scene.add(this.back, this.ember, this.green.group, this.pink.group, this.coins, this.petals);
    this.words = new Words(0, this.scene, stage.renderer);
  }

  private makeCoins() {
    const group = new THREE.Group();
    const map = coinSheet();
    map.colorSpace = THREE.NoColorSpace;
    const shape = new THREE.CylinderGeometry(1, 1, 0.14, 48).rotateX(Math.PI / 2);
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: map },
          uCell: { value: new THREE.Vector2(i % 4, i < 4 ? 1 : 0) },
          uOn: { value: 1 },
        },
        vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vO;
          void main() { vO = normal; vN = mat3(modelMatrix) * normal; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `uniform sampler2D uMap; uniform vec2 uCell; uniform float uOn; varying vec3 vP; varying vec3 vN; varying vec3 vO;
          void main() {
            vec3 n = normalize(vN);
            float l = 0.80 + 0.26 * dot(n, normalize(vec3(0.5, 0.75, 0.6)));
            vec3 col = vec3(0.86, 0.90, 0.88);
            if (abs(vO.z) > 0.5) {
              vec2 q = vP.xy * vec2(sign(vO.z), 1.0) * 0.47 + 0.5;
              col = texture2D(uMap, (q + uCell) / vec2(4.0, 2.0)).rgb;
              col *= mix(0.90, 1.0, smoothstep(0.99, 0.90, length(vP.xy)));
            }
            col *= min(l, 1.04);
            gl_FragColor = vec4(col, uOn);
          }`,
        transparent: true,
      });
      const coin = new THREE.Mesh(shape, mat);
      coin.renderOrder = 2;
      group.add(coin);
    }
    return group;
  }

  private makePetals() {
    const n = 46;
    const r = seeded(5);
    const g = new THREE.InstancedBufferGeometry();
    const leaf = new THREE.PlaneGeometry(1, 1, 8, 8);
    g.index = leaf.index;
    g.setAttribute("position", leaf.attributes.position);
    g.setAttribute("uv", leaf.attributes.uv);
    const seeds = new Float32Array(n * 4);
    for (let i = 0; i < seeds.length; i++) seeds[i] = r();
    g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 4));
    g.instanceCount = n;
    const mesh = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: { uT: { value: 0 }, uAsp: { value: 1 }, uOn: { value: 0 } },
        vertexShader: /* glsl */ `
          attribute vec4 aSeed; uniform float uT, uAsp; varying vec2 vUv; varying float vBlur; varying float vL; varying float vTone;
          mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
          void main() {
            vUv = uv;
            float z = mix(-3.2, 1.9, aSeed.z * aSeed.z);
            float reach = (3.732 - z) / 3.732;
            float fall = fract(aSeed.y + uT * (0.035 + 0.03 * aSeed.w));
            vec3 p = position;
            // A cupped, notched petal.
            p.x *= 0.72 * (0.35 + 0.9 * sin(3.0 * clamp(uv.y, 0.02, 0.98)));
            p.z = (p.x * p.x * 1.5 + p.y * p.y * 0.55) * 0.9;
            float a = uT * (0.6 + aSeed.x) + aSeed.w * 30.0;
            vec3 n = normalize(vec3(-p.x * 2.6, -p.y, 1.0));
            p.xy = rot(a * 0.7) * p.xy; n.xy = rot(a * 0.7) * n.xy;
            p.yz = rot(a) * p.yz; n.yz = rot(a) * n.yz;
            p *= 0.085 + 0.05 * aSeed.x;
            vec3 at = vec3((aSeed.x * 2.0 - 1.0) * uAsp * 1.15 + sin(uT * 0.6 + aSeed.w * 9.0) * 0.12, 1.25 - fall * 2.5, 0.0);
            at.xy *= reach; at.z = z;
            vBlur = smoothstep(0.4, 1.9, z) + smoothstep(-1.5, -3.2, z) * 0.35;
            vL = abs(n.y) * 0.35 + 0.72 + n.x * 0.12;
            vTone = aSeed.w;
            gl_Position = projectionMatrix * viewMatrix * vec4(p + at, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform float uOn; varying vec2 vUv; varying float vBlur; varying float vL; varying float vTone;
          void main() {
            vec2 q = vUv - 0.5;
            float d = max(abs(q.x), abs(q.y)) * 2.0;
            float notch = length(q - vec2(0.0, 0.54)) * 7.0;
            float w = 0.05 + vBlur * 0.6;
            float a = smoothstep(1.0, 1.0 - w, d) * smoothstep(0.7, 0.7 + w * 2.0, notch);
            vec3 col = mix(vec3(0.94, 0.52, 0.66), vec3(0.98, 0.76, 0.82), vUv.y * 0.7 + vTone * 0.3) * vL;
            col = mix(col, vec3(0.78, 0.25, 0.42), smoothstep(0.25, 0.0, vUv.y) * 0.5);
            gl_FragColor = vec4(col, a * uOn * mix(1.0, 0.72, vBlur));
          }`,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    mesh.frustumCulled = false;
    mesh.renderOrder = 12;
    return mesh;
  }

  /** The gate: how much of the ring is drawn, from which angle; then the burst that opens the page. */
  ring(ready: number, from: number, drawn: number, burst: number, radius: number) {
    this.gate.uGate.value = burst >= 1 ? 0 : 1;
    this.gate.uFrom.value = from;
    this.gate.uDrawn.value = drawn;
    this.gate.uBurst.value = ramp(burst, 0, 0.75);
    this.gate.uRing.value = radius;
    const u = this.ember.material.uniforms;
    u.uHint.value = ready * (1 - Math.min(1, drawn * 4)) * (burst ? 0 : 1);
    u.uFlash.value = ramp(burst, 0.45, 0.8);
    this.ember.visible = burst < 1;
  }

  update(f: Frame) {
    const { p, t, asp } = f;
    follow(this.back, f);
    follow(this.ember, f);
    const u = this.back.material.uniforms;
    u.uOpen.value = ramp(p, 0.045, 0.17);
    u.uPlace.value = ramp(p, 0.42, 0.58);
    const gate = this.gate.uGate.value > 0;
    const s = f.narrow ? 0.7 : 1;
    const X = Math.min(asp, 1.8);

    // The green hand: palm up to the reader, then reaching across, then held out over the garden.
    const [x, y, z, rz, rx, ry, k] = track(
      [
        [0.03, 0, -0.75, 0, 0.05, 0.1, -0.5, 0.42],
        [0.16, -0.02, -0.55, 0, 0.0, 0.0, -0.2, 0.5],
        [0.26, -0.12, -0.42, 0.1, -0.75, 0.1, 0.35, 0.52],
        [0.4, -0.12, -0.3, 0.15, -1.0, 0.1, 0.75, 0.52],
        [0.52, -0.62, 0.22, 0.1, -1.55, 0.0, 1.0, 0.5],
        [0.64, -0.62, 0.16, 0, -1.78, 0.0, 1.15, 0.46],
        [1, -0.5, 0.14, 0, -1.8, 0.0, 1.2, 0.46],
      ],
      p,
    );
    const g = this.green;
    const beat = f.hold * Math.sin(t * 38) * 0.004;
    if (gate) {
      g.group.position.set(0, -0.62, 0);
      g.group.rotation.set(0.05, -0.35 + Math.sin(t * 0.4) * 0.06, 0.06, "ZXY");
      g.group.scale.setScalar(0.5 * s);
      g.pose(POSES.point, POSES.rest, 0.12, t);
    } else {
      const go = f.hold * 0.05;
      g.group.position.set(
        (x - go - (f.narrow ? ramp(p, 0.4, 0.56) * 0.35 : 0)) * X + f.px * 0.02 + beat,
        y + f.py * 0.015,
        z,
      );
      g.group.rotation.set(rx + f.py * 0.05, ry + f.px * 0.08, rz + Math.sin(t * 0.5) * 0.02, "ZXY");
      g.group.scale.setScalar(k * s);
      poseAt(
        g,
        [
          [0.05, POSES.claw],
          [0.22, POSES.open],
          [0.4, POSES.rest],
          [0.62, POSES.reach],
          [1, POSES.reach],
        ],
        p,
        t,
      );
      if (f.hold > 0) g.pose(POSES.reach, POSES.fist, ramp(f.hold, 0, 0.5), t);
    }
    const hand = g.uniforms;
    hand.uRagged.value = gate
      ? (1 - this.gate.uDrawn.value * 0.6) * (1 - Math.min(1, this.gate.uBurst.value * 4))
      : 0;
    hand.uOpacity.value = gate ? 1 : ramp(p, 0.06, 0.13);
    hand.uPoint.value.set(f.px * asp, f.py, 0.55);
    hand.uKeyDir.value.set(0.45, 0.8, 0.45).normalize();
    g.group.visible = gate || p > 0.05;

    // The one that reaches back.
    const b = this.pink;
    const come = ramp(p, 0.54, 0.78);
    b.group.visible = come > 0;
    b.group.position.set(
      mix(1.35, f.narrow ? 0.62 : 0.5, come) * X + f.hold * 0.05 * X - beat,
      mix(-0.95, f.narrow ? -0.46 : -0.4, come),
      0.05,
    );
    b.group.rotation.set(
      0.05 + f.py * 0.04,
      -0.75 + f.px * 0.06,
      1.02 + Math.sin(t * 0.45 + 2) * 0.02,
      "ZXY",
    );
    b.group.scale.setScalar(0.42 * s);
    b.pose(
      POSES.reach,
      f.hold > 0 ? POSES.fist : POSES.rest,
      f.hold > 0 ? ramp(f.hold, 0, 0.5) : 0.35,
      t + 3,
    );
    b.uniforms.uKeyDir.value.set(-0.35, 0.85, 0.5).normalize();
    b.uniforms.uFill.value.setRGB(0.42, 0.56, 0.6);
    b.uniforms.uPoint.value.copy(hand.uPoint.value);

    // Coins, circling the hand.
    const on = ramp(p, 0.12, 0.22) * (1 - ramp(p, 0.42, 0.52));
    this.coins.visible = on > 0;
    this.coins.children.forEach((coin, i) => {
      const a = i * 0.785 + t * 0.16 + p * 7;
      const [rad, tall] = [0.62 + 0.1 * Math.sin(i * 2.1) + (1 - on) * 0.9, 0.55 + 0.1 * Math.cos(i * 1.7)];
      coin.position.set(
        Math.cos(a) * rad * Math.min(X, 1.4) * (f.narrow ? 1.35 : 1) - 0.1 * X,
        Math.sin(a) * tall * 1.15 - 0.08,
        Math.sin(a * 1.0 + 1) * 0.55 + 0.1,
      );
      coin.rotation.set(
        Math.sin(t * 0.7 + i) * 0.7,
        Math.cos(t * 0.6 + i * 2) * 0.8,
        Math.sin(t * 0.3 + i) * 0.4,
      );
      coin.scale.setScalar((0.085 + 0.012 * (i % 3)) * (f.narrow ? 0.85 : 1));
      (coin as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>).material.uniforms.uOn.value = on;
    });

    const pu = this.petals.material.uniforms;
    pu.uT.value = t;
    pu.uAsp.value = asp;
    pu.uOn.value = ramp(p, 0.44, 0.6);
    this.petals.visible = pu.uOn.value > 0;
    this.words.update(f, gate ? 0 : 1);
  }

  draw(stage: Stage, target: THREE.WebGLRenderTarget) {
    stage.into(target, this.scene, stage.camera);
  }
  dispose() {
    free(this.scene);
  }
}
