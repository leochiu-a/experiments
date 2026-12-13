import { gsap } from "gsap";
import { Mesh, Plane, Program, Texture } from "ogl";
import { keepAwakeWhile } from "./frames.js";
import { addToStage, createStage, stage } from "./gl.js";
import { scroll } from "./scroll.js";
import { viewport } from "./viewport.js";

const MEDIA_VERTEX = `
precision highp float;

attribute vec3 position;
attribute vec2 uv;

uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;

varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;
const MEDIA_FRAGMENT = `
precision highp float;

const int DROPS = 16;

uniform sampler2D uTexture;
uniform vec2 uPlaneSize;
uniform vec2 uPicOffset;
uniform vec2 uPicSize;

uniform vec4 uDrops[DROPS];
uniform float uNow;
uniform float uHover;
uniform float uOpen;

uniform vec4 uRing;

uniform float uRise;
uniform float uBend;

uniform float uSwell;
uniform float uSink;
uniform float uEdge;
uniform float uWobble;
uniform float uWobbleSize;
uniform float uWobbleSpeed;

uniform float uCell;
uniform float uLine;
uniform vec3 uSheet;
uniform vec3 uRule;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

vec2 intoPicture(vec2 framePx) {
  vec2 uv = (framePx - uPicOffset) / uPicSize;
  return vec2(uv.x, 1.0 - uv.y);
}

void main() {

  vec2 dom = vec2(vUv.x, 1.0 - vUv.y);

  if (dom.x < uOpen || dom.x > 1.0 - uOpen || dom.y < uOpen || dom.y > 1.0 - uOpen) {
    discard;
  }

  vec2 px = dom * uPlaneSize;

  if (uHover <= 0.001) {
    gl_FragColor = vec4(texture2D(uTexture, intoPicture(px)).rgb, 1.0);
    return;
  }

  vec2 cells = max(vec2(1.0), floor(uPlaneSize / uCell + 0.5));
  vec2 cell = uPlaneSize / cells;

  vec2 onto = mod(px, cell);
  float ruled = max(
    max(step(onto.x, uLine), step(onto.y, uLine)),
    max(step(uPlaneSize.x - uLine, px.x), step(uPlaneSize.y - uLine, px.y))
  );
  vec3 sheet = mix(uSheet, uRule, ruled);

  vec2 n = px / uWobbleSize;
  vec2 drift = vec2(
    noise(n + vec2(uNow * uWobbleSpeed, uNow * uWobbleSpeed * 0.7)),
    noise(n + vec2(4.7, 8.3) - vec2(uNow * uWobbleSpeed * 0.8, uNow * uWobbleSpeed * 0.5))
  ) - 0.5;
  drift += (vec2(
    noise(n * 2.4 - vec2(uNow * uWobbleSpeed * 1.3, 0.0)),
    noise(n * 2.4 + vec2(9.1, 2.2) + vec2(0.0, uNow * uWobbleSpeed * 1.1))
  ) - 0.5) * 0.5;

  vec2 at = px + drift * uWobble;

  float field = 0.0;
  vec2 slope = vec2(0.0);

  for (int i = 0; i < DROPS; i++) {
    vec4 drop = uDrops[i];
    float age = uNow - drop.z;
    if (drop.w <= 0.0 || age < 0.0) continue;

    vec2 away = at - drop.xy;
    float d = length(away);

    if (i == 0) {

      field += (drop.w * drop.w) / max(dot(away, away), 1.0);
    } else if (age < uSink) {
      float swell = min(1.0, age / uSwell);
      float sink = 1.0 - age / uSink;
      float r = drop.w * swell * sink * sink;
      field += (r * r) / max(dot(away, away), 1.0);
    }

    if (i > 0 && d > 0.001 && age < 4.0) {
      float ring = age * uRing.x;
      float off = d - ring;
      float bell = exp(-(off * off) / (uRing.z * uRing.z));
      float life = (1.0 - exp(-age / uRise)) * exp(-age * uRing.w);

      float turns = 6.2831853 / uRing.y;
      float dh = (turns * cos(off * turns)
        - sin(off * turns) * 2.0 * off / (uRing.z * uRing.z)) * bell;

      slope += (away / d) * dh * life * uBend;
    }
  }

  float inside = smoothstep(1.0 - uEdge, 1.0 + uEdge, field) * uHover;

  vec3 photograph = texture2D(uTexture, intoPicture(px + slope * uHover)).rgb;

  gl_FragColor = vec4(mix(photograph, sheet, inside), 1.0);
}
`;
const DROP = {
  cell: 20,
  line: 1,
  size: 96,
  hold: 0.62,
  every: 10,
  glide: 0.17,
  swell: 0.22,
  sink: 1.5,
  edge: 0.035,
  ringSpeed: 300,
  ringWave: 105,
  ringWidth: 75,
  ringFade: 1.15,
  ringRise: 0.1,
  bend: 26,
  wobble: 44,
  wobbleSize: 105,
  wobbleSpeed: 0.5,
  wake: 0.3,
  sleep: 0.55,
};
let sheetColors = null;
function readSheetColors() {
  if (!sheetColors) {
    let e = getComputedStyle(document.documentElement),
      t = (t, n) => {
        let r = (e.getPropertyValue(t).trim() || n).replace("#", ""),
          i = parseInt(r.length === 3 ? r.replace(/./g, "$&$&") : r, 16);
        return [((i >> 16) & 255) / 255, ((i >> 8) & 255) / 255, (i & 255) / 255];
      };
    sheetColors = { bg: t("--color-bg", "ffffff"), rule: t("--color-rule", "e1e1e1") };
  }
  return sheetColors;
}
const DROPS = 16;
const MediaPlane = class {
  constructor(e) {
    this.element = e;
    this.image = e.querySelector("img");
    this.bounds = null;
    this.picture = { left: 0, top: 0, width: 1, height: 1 };
    this.here = null;
    this.glide = null;
    this.last = null;
    this.drops = [];
    this.now = Math.random() * 90;
    this.build();
    this.measure();
    this.listen();
    this.detach = addToStage(this);
    // A hovered picture ripples on its own clock (uNow), so frames keep coming while it is lit.
    this.release = keepAwakeWhile(() => this.mesh.visible && this.program.uniforms.uHover.value > 0.001);
  }
  build() {
    let { gl: e, scene: t } = stage,
      n = new Texture(e, { generateMipmaps: false }),
      r = new Image();
    r.crossOrigin = "anonymous";
    r.src = this.image.currentSrc || this.image.src;
    r.decode?.().catch(() => {});
    r.onload = () => {
      n.image = r;
      n.update();
      this.element.classList.add("is-loaded");
    };
    this.program = new Program(e, {
      vertex: MEDIA_VERTEX,
      fragment: MEDIA_FRAGMENT,
      transparent: true,
      uniforms: {
        uTexture: { value: n },
        uPlaneSize: { value: [1, 1] },
        uPicOffset: { value: [0, 0] },
        uPicSize: { value: [1, 1] },
        uDrops: { value: Array.from({ length: DROPS }, () => [0, 0, -99, 0]) },
        uNow: { value: 0 },
        uHover: { value: 0 },
        uOpen: { value: 0 },
        uRing: { value: [1, 1, 1, 1] },
        uRise: { value: 1 },
        uBend: { value: 1 },
        uSwell: { value: 1 },
        uSink: { value: 1 },
        uEdge: { value: 1 },
        uWobble: { value: 1 },
        uWobbleSize: { value: 1 },
        uWobbleSpeed: { value: 1 },
        uCell: { value: 1 },
        uLine: { value: 1 },
        uSheet: { value: [1, 1, 1] },
        uRule: { value: [1, 1, 1] },
      },
    });
    this.mesh = new Mesh(e, { geometry: new Plane(e), program: this.program });
    this.mesh.setParent(t);
  }
  measure() {
    let e = this.element.getBoundingClientRect();
    this.bounds = { width: e.width, height: e.height, left: e.left + window.scrollX, top: e.top + scroll.y };
    let t = this.image;
    this.picture = { left: t.offsetLeft, top: t.offsetTop, width: t.offsetWidth, height: t.offsetHeight };
    this.mesh.scale.set(e.width, e.height, 1);
    let { uniforms: n } = this.program;
    n.uPlaneSize.value = [e.width, e.height];
    n.uPicSize.value = [this.picture.width, this.picture.height];
  }
  resize() {
    this.measure();
  }
  drop(e, t, n) {
    this.drops.push({ x: e, y: t, at: this.now, force: n });
    this.drops.length > 15 && this.drops.shift();
  }
  listen() {
    this.element.addEventListener("pointerenter", () => this.wake(1));
    this.element.addEventListener("pointerleave", () => {
      this.here = null;
      this.glide = null;
      this.last = null;
      this.wake(0);
    });
    this.element.addEventListener("pointermove", (e) => {
      let t = this.element.getBoundingClientRect(),
        n = { x: e.clientX - t.left, y: e.clientY - t.top };
      if (((this.here = n), !this.last)) {
        this.last = n;
        return;
      }
      let r = DROP.every * viewport.scale;
      Math.hypot(n.x - this.last.x, n.y - this.last.y) < r ||
        (this.drop(n.x, n.y, DROP.size * viewport.scale), (this.last = n));
    });
  }
  wake(e) {
    gsap.to(this.program.uniforms.uHover, {
      value: e,
      duration: e ? DROP.wake : DROP.sleep,
      ease: e ? "power2.out" : "power2.inOut",
      overwrite: true,
    });
  }
  update() {
    let { bounds: e, mesh: t, program: n } = this,
      r = e.left + e.width / 2 - viewport.width / 2,
      i = -(e.top - scroll.y + e.height / 2 - viewport.height / 2);
    t.position.x = r;
    t.position.y = i;
    let a = e.height / 2 + viewport.height / 2;
    if (((t.visible = Math.abs(i) < a + 100), !t.visible)) return;
    let o = Number(gsap.getProperty(this.image, "y")) || 0,
      s = Number(this.element.dataset.open || 0) / 100;
    this.now += 1 / 60;
    let { uniforms: c } = n,
      l = viewport.scale;
    c.uPicOffset.value = [this.picture.left, this.picture.top + o];
    c.uOpen.value = s;
    c.uNow.value = this.now;
    c.uRing.value = [DROP.ringSpeed * l, DROP.ringWave * l, DROP.ringWidth * l, DROP.ringFade];
    c.uRise.value = DROP.ringRise;
    c.uBend.value = DROP.bend * l;
    c.uSwell.value = DROP.swell;
    c.uSink.value = DROP.sink;
    c.uEdge.value = DROP.edge;
    c.uWobble.value = DROP.wobble * l;
    c.uWobbleSize.value = DROP.wobbleSize * l;
    c.uWobbleSpeed.value = DROP.wobbleSpeed;
    c.uCell.value = Math.max(2, Math.round(DROP.cell * l));
    c.uLine.value = DROP.line;
    c.uSheet.value = readSheetColors().bg;
    c.uRule.value = readSheetColors().rule;
    this.here &&
      ((this.glide ||= { ...this.here }),
      (this.glide.x += (this.here.x - this.glide.x) * DROP.glide),
      (this.glide.y += (this.here.y - this.glide.y) * DROP.glide));
    let u = c.uDrops.value;
    u[0] = this.glide ? [this.glide.x, this.glide.y, this.now, DROP.size * DROP.hold * l] : [0, 0, -99, 0];
    for (let e = 1; e < DROPS; e++) {
      let t = this.drops[e - 1];
      u[e] = t ? [t.x, t.y, t.at, t.force] : [0, 0, -99, 0];
    }
  }
  destroy() {
    this.detach();
    this.release();
    this.mesh.setParent(null);
  }
};
export function initMedia(e = document) {
  let t = [...e.querySelectorAll("[data-media]")];
  if (!t.length || (createStage(), !stage.supported)) return [];
  let n = t.map((e) => new MediaPlane(e));
  return (n.forEach(({ image: e }) => e.removeAttribute("src")), n);
}
