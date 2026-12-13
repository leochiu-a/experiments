var Gs = 1440,
  Ks = new Set(),
  qs = () => document.documentElement.clientWidth || window.innerWidth,
  Y = {
    width: qs(),
    height: window.innerHeight,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    scale: qs() / Gs,
  };
function Js(e) {
  return (Ks.add(e), () => Ks.delete(e));
}
function Ys() {
  ((Y.width = qs()),
    (Y.height = window.innerHeight),
    (Y.dpr = Math.min(window.devicePixelRatio || 1, 2)),
    (Y.scale = Y.width / Gs),
    document.documentElement.style.setProperty(`--vw`, `${Y.width}px`),
    document.documentElement.style.setProperty(`--vh`, `${Y.height}px`));
}
function Xs() {
  Ys();
  let e,
    t = () => {
      (clearTimeout(e),
        (e = setTimeout(() => {
          (Y.width !== qs() || Y.height !== window.innerHeight) && (Ys(), Ks.forEach((e) => e(Y)));
        }, 100)));
    };
  (window.addEventListener(`resize`, t), new ResizeObserver(t).observe(document.documentElement));
}
var fc = 0.1,
  pc = 1,
  mc = { y: 0, velocity: 0, lenis: null };
function hc() {
  let e = new dc({ lerp: fc, wheelMultiplier: pc, smoothWheel: !0, autoRaf: !1 });
  return (
    (mc.lenis = e),
    e.on(`scroll`, (e) => {
      ((mc.y = e.scroll), (mc.velocity = U.utils.clamp(-1, 1, e.velocity / 60)), J.update());
    }),
    U.ticker.add((t) => e.raf(t * 1e3)),
    U.ticker.lagSmoothing(0),
    e
  );
}
function gc() {
  mc.lenis?.stop();
}
function _c() {
  mc.lenis?.start();
}
  wu = { gl: null, renderer: null, camera: null, scene: null, items: new Set(), supported: !1 };
function Tu() {
  if (wu.renderer || document.documentElement.classList.contains(`no-gl`)) return wu;
  let e;
  try {
    e = new ol({ alpha: !0, antialias: !1, dpr: Y.dpr, powerPreference: `high-performance` });
  } catch {
    return (document.documentElement.classList.add(`no-gl`), wu);
  }
  let t = e.gl;
  (t.canvas.classList.add(`stage`), (document.querySelector(`.page`) ?? document.body).prepend(t.canvas));
  let n = new iu(t, { near: -1e3, far: 1e3 }),
    r = new eu();
  return (
    Object.assign(wu, { gl: t, renderer: e, camera: n, scene: r, supported: !0 }),
    document.documentElement.classList.add(`has-gl`),
    Eu(),
    Js(Eu),
    U.ticker.add(Du),
    wu
  );
}
function Eu() {
  let { renderer: e, camera: t } = wu;
  e &&
    ((e.dpr = Y.dpr),
    e.setSize(Y.width, Y.height),
    t.orthographic({ left: -Y.width / 2, right: Y.width / 2, top: Y.height / 2, bottom: -Y.height / 2 }),
    wu.items.forEach((e) => e.resize?.()));
}
function Du(e) {
  let { renderer: t, scene: n, camera: r, items: i } = wu;
  (i.forEach((t) => t.update(e)), t.render({ scene: n, camera: r }));
}
function Ou(e) {
  return (wu.items.add(e), () => wu.items.delete(e));
}
var ku = `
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
`,
  Au = `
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
`,
  ju = {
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
  },
  Mu = null;
function Nu() {
  if (!Mu) {
    let e = getComputedStyle(document.documentElement),
      t = (t, n) => {
        let r = (e.getPropertyValue(t).trim() || n).replace(`#`, ``),
          i = parseInt(r.length === 3 ? r.replace(/./g, `$&$&`) : r, 16);
        return [((i >> 16) & 255) / 255, ((i >> 8) & 255) / 255, (i & 255) / 255];
      };
    Mu = { bg: t(`--color-bg`, `ffffff`), rule: t(`--color-rule`, `e1e1e1`) };
  }
  return Mu;
}
var Pu = 16,
  Fu = class {
    constructor(e) {
      ((this.element = e),
        (this.image = e.querySelector(`img`)),
        (this.bounds = null),
        (this.picture = { left: 0, top: 0, width: 1, height: 1 }),
        (this.here = null),
        (this.glide = null),
        (this.last = null),
        (this.drops = []),
        (this.now = Math.random() * 90),
        this.build(),
        this.measure(),
        this.listen(),
        (this.detach = Ou(this)));
    }
    build() {
      let { gl: e, scene: t } = wu,
        n = new Su(e, { generateMipmaps: !1 }),
        r = new Image();
      ((r.crossOrigin = `anonymous`),
        (r.src = this.image.currentSrc || this.image.src),
        r.decode?.().catch(() => {}),
        (r.onload = () => {
          ((n.image = r), n.update(), this.element.classList.add(`is-loaded`));
        }),
        (this.program = new Xc(e, {
          vertex: ku,
          fragment: Au,
          transparent: !0,
          uniforms: {
            uTexture: { value: n },
            uPlaneSize: { value: [1, 1] },
            uPicOffset: { value: [0, 0] },
            uPicSize: { value: [1, 1] },
            uDrops: { value: Array.from({ length: Pu }, () => [0, 0, -99, 0]) },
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
        })),
        (this.mesh = new vu(e, { geometry: new Cu(e), program: this.program })),
        this.mesh.setParent(t));
    }
    measure() {
      let e = this.element.getBoundingClientRect();
      this.bounds = { width: e.width, height: e.height, left: e.left + window.scrollX, top: e.top + mc.y };
      let t = this.image;
      ((this.picture = {
        left: t.offsetLeft,
        top: t.offsetTop,
        width: t.offsetWidth,
        height: t.offsetHeight,
      }),
        this.mesh.scale.set(e.width, e.height, 1));
      let { uniforms: n } = this.program;
      ((n.uPlaneSize.value = [e.width, e.height]),
        (n.uPicSize.value = [this.picture.width, this.picture.height]));
    }
    resize() {
      this.measure();
    }
    drop(e, t, n) {
      (this.drops.push({ x: e, y: t, at: this.now, force: n }), this.drops.length > 15 && this.drops.shift());
    }
    listen() {
      (this.element.addEventListener(`pointerenter`, () => this.wake(1)),
        this.element.addEventListener(`pointerleave`, () => {
          ((this.here = null), (this.glide = null), (this.last = null), this.wake(0));
        }),
        this.element.addEventListener(`pointermove`, (e) => {
          let t = this.element.getBoundingClientRect(),
            n = { x: e.clientX - t.left, y: e.clientY - t.top };
          if (((this.here = n), !this.last)) {
            this.last = n;
            return;
          }
          let r = ju.every * Y.scale;
          Math.hypot(n.x - this.last.x, n.y - this.last.y) < r ||
            (this.drop(n.x, n.y, ju.size * Y.scale), (this.last = n));
        }));
    }
    wake(e) {
      U.to(this.program.uniforms.uHover, {
        value: e,
        duration: e ? ju.wake : ju.sleep,
        ease: e ? `power2.out` : `power2.inOut`,
        overwrite: !0,
      });
    }
    update() {
      let { bounds: e, mesh: t, program: n } = this,
        r = e.left + e.width / 2 - Y.width / 2,
        i = -(e.top - mc.y + e.height / 2 - Y.height / 2);
      ((t.position.x = r), (t.position.y = i));
      let a = e.height / 2 + Y.height / 2;
      if (((t.visible = Math.abs(i) < a + 100), !t.visible)) return;
      let o = Number(U.getProperty(this.image, `y`)) || 0,
        s = Number(this.element.dataset.open || 0) / 100;
      this.now += 1 / 60;
      let { uniforms: c } = n,
        l = Y.scale;
      ((c.uPicOffset.value = [this.picture.left, this.picture.top + o]),
        (c.uOpen.value = s),
        (c.uNow.value = this.now),
        (c.uRing.value = [ju.ringSpeed * l, ju.ringWave * l, ju.ringWidth * l, ju.ringFade]),
        (c.uRise.value = ju.ringRise),
        (c.uBend.value = ju.bend * l),
        (c.uSwell.value = ju.swell),
        (c.uSink.value = ju.sink),
        (c.uEdge.value = ju.edge),
        (c.uWobble.value = ju.wobble * l),
        (c.uWobbleSize.value = ju.wobbleSize * l),
        (c.uWobbleSpeed.value = ju.wobbleSpeed),
        (c.uCell.value = Math.max(2, Math.round(ju.cell * l))),
        (c.uLine.value = ju.line),
        (c.uSheet.value = Nu().bg),
        (c.uRule.value = Nu().rule),
        this.here &&
          ((this.glide ||= { ...this.here }),
          (this.glide.x += (this.here.x - this.glide.x) * ju.glide),
          (this.glide.y += (this.here.y - this.glide.y) * ju.glide)));
      let u = c.uDrops.value;
      u[0] = this.glide ? [this.glide.x, this.glide.y, this.now, ju.size * ju.hold * l] : [0, 0, -99, 0];
      for (let e = 1; e < Pu; e++) {
        let t = this.drops[e - 1];
        u[e] = t ? [t.x, t.y, t.at, t.force] : [0, 0, -99, 0];
      }
    }
    destroy() {
      (this.detach(), this.mesh.setParent(null));
    }
  };
function Iu(e = document) {
  let t = [...e.querySelectorAll(`[data-media]`)];
  if (!t.length || (Tu(), !wu.supported)) return [];
  let n = t.map((e) => new Fu(e));
  return (n.forEach(({ image: e }) => e.removeAttribute(`src`)), n);
}
var Lu = { width: 1296, height: 273 },
  Ru = [`G`, `R`, `I`, `D`, `S`],
  zu = [
    { id: `13:388`, letter: `G`, x: 43, y: 0, w: 187, h: 43 },
    { id: `13:389`, letter: `G`, x: 0, y: 43, w: 273, h: 49 },
    { id: `13:390`, letter: `G`, x: 0, y: 43, w: 92, h: 230 },
    { id: `13:392`, letter: `G`, x: 181, y: 138, w: 92, h: 135 },
    { id: `13:391`, letter: `G`, x: 92, y: 181, w: 181, h: 92 },
    { id: `13:401`, letter: `R`, x: 301, y: 0, w: 230, h: 43 },
    { id: `13:402`, letter: `R`, x: 301, y: 43, w: 273, h: 49 },
    { id: `13:406`, letter: `R`, x: 482, y: 43, w: 92, h: 95 },
    { id: `13:403`, letter: `R`, x: 301, y: 92, w: 92, h: 46 },
    { id: `13:405`, letter: `R`, x: 301, y: 138, w: 92, h: 135 },
    { id: `13:404`, letter: `R`, x: 393, y: 138, w: 89, h: 43 },
    { id: `13:407`, letter: `R`, x: 482, y: 181, w: 92, h: 92 },
    { id: `13:399`, letter: `I`, x: 602, y: 0, w: 92, h: 273 },
    { id: `13:396`, letter: `D`, x: 722, y: 0, w: 92, h: 273 },
    { id: `13:394`, letter: `D`, x: 765, y: 0, w: 187, h: 43 },
    { id: `13:395`, letter: `D`, x: 722, y: 43, w: 273, h: 49 },
    { id: `13:398`, letter: `D`, x: 952, y: 43, w: 43, h: 230 },
    { id: `13:397`, letter: `D`, x: 722, y: 181, w: 273, h: 92 },
    { id: `13:409`, letter: `S`, x: 1069, y: 0, w: 227, h: 92 },
    { id: `13:411`, letter: `S`, x: 1023, y: 43, w: 89, h: 69 },
    { id: `13:412`, letter: `S`, x: 1112, y: 112, w: 95, h: 49 },
    { id: `13:415`, letter: `S`, x: 1207, y: 161, w: 89, h: 69 },
    { id: `13:413`, letter: `S`, x: 1023, y: 181, w: 227, h: 92 },
  ];
function Bu(e, t) {
  let n = e / Lu.width,
    r = t / Lu.height;
  return zu.map((e) => {
    let t = Math.round(e.x * n),
      i = Math.round((e.x + e.w) * n),
      a = Math.round(e.y * r),
      o = Math.round((e.y + e.h) * r);
    return { x: t, y: a, w: i - t, h: o - a };
  });
}
var Vu = Ru.map((e) => {
    let t = zu.filter((t) => t.letter === e),
      n = Math.min(...t.map((e) => e.x)),
      r = Math.max(...t.map((e) => e.x + e.w));
    return { letter: e, left: n / Lu.width, right: r / Lu.width };
  }),
  Hu = () =>
    Ru.map((e) => ({
      letter: e,
      modules: zu.map((e, t) => ({ ...e, index: t })).filter((t) => t.letter === e),
    }));
function Uu(e, t, n, r, i = Math.round) {
  let a = Vu.find((e) => e.letter === t),
    o = a.left * Lu.width,
    s = (a.right - a.left) * Lu.width,
    c = r ?? ((e) => e);
  return e.map((e) => {
    let t = i(n.x + ((e.x - o) / s) * n.w),
      r = i(n.x + ((e.x + e.w - o) / s) * n.w),
      a = i(n.y + c(e.y / Lu.height) * n.h),
      l = i(n.y + c((e.y + e.h) / Lu.height) * n.h);
    return { x: t, y: a, w: r - t, h: l - a };
  });
}
function Wu(e, t) {
  if (!t) return (e) => e;
  let n = 1 / (1 + t),
    r = Math.min(0.999, Math.max(0.001, e));
  return (e) => (e <= r ? r * (e / r) ** n : r + (1 - r) * (1 - ((1 - e) / (1 - r)) ** n));
}
function Gu(e, t, n, r, i = !0) {
  let a = i ? 1 : 1 / (window.devicePixelRatio || 1),
    o = (e) => Math.round(e / a) * a,
    s = Vu,
    c = s.map((e) => ({ x: (e.left + e.right) / 2, y: 0.5 })).map((e) => Math.hypot(e.x - t.x, e.y - t.y)),
    l = c.reduce((e, t) => e + t, 0) / c.length,
    u = (e, t) => Math.max(0.15, 1 + t * (e - l)),
    d = s.map((e, t) => (t < s.length - 1 ? s[t + 1].left - e.right : 0)),
    f = s.map((e, t) => (e.right - e.left) * u(c[t], n)),
    p = d.map((e, t) => e * u(c[t], n)),
    m = f.reduce((e, t) => e + t, 0) + p.reduce((e, t) => e + t, 0),
    h = [],
    g = 0;
  f.forEach((t, n) => {
    (h.push(g), (g += (t / m) * e.w), h.push(g), (g += (p[n] / m) * e.w));
  });
  let _ = h.map((t) => o(e.x + t)),
    v = Wu(t.y, r),
    y = o(e.y),
    b = o(e.y + e.h) - y,
    x = [];
  return (
    Ku.forEach(({ letter: e, modules: t }, n) => {
      let r = _[n * 2],
        i = _[n * 2 + 1] - r;
      Uu(t, e, { x: r, y, w: i, h: b }, v, o).forEach((e, n) => {
        x.push({ index: t[n].index, ...e });
      });
    }),
    x
  );
}
var Ku = Hu(),
  qu = t({ groundPass: () => bd, groundStartsAt: () => xd, initPreloader: () => Cd, logoParts: () => Sd }),
  Ju = 1440,
  Yu = 121,
  Xu = 0.35,
  Zu = 1.1,
  Qu = `power2.out`,
  $u = `power3.inOut`,
  ed = [
    { x: 0.02, y: 0.02, spread: 1 },
    { x: 0.98, y: 0.02, spread: 1 },
    { x: 0.02, y: 0.98, spread: 1 },
  ],
  td = 0.12,
  nd = 0.7,
  rd = 0.28,
  id = 1.2,
  ad = `power3.inOut`,
  od = 1.6,
  sd = 1.4,
  cd = [],
  ld = null,
  ud = null,
  dd = () => Math.round((Y.width * Yu) / Ju),
  fd = () => Y.height;
function pd(e) {
  let t = document.createElement(`div`);
  ((t.className = `preloader__word`),
    (cd = Hu().map(({ letter: e, modules: n }) => ({
      letter: e,
      modules: n,
      els: n.map(() => {
        let n = document.createElement(`i`);
        return ((n.className = `preloader__module`), (n.dataset.letter = e), t.appendChild(n), n);
      }),
      top: 0,
      bottom: 0,
    }))),
    e.appendChild(t));
}
var md = { x: 0.5, y: 0.5, spread: 0, height: 0, top: 0, on: !1 },
  hd = (e, t) => {
    ((e.style.left = `${t.x}px`),
      (e.style.top = `${t.y}px`),
      (e.style.width = `${t.w}px`),
      (e.style.height = `${t.h}px`));
  };
function gd() {
  _d();
}
function _d() {
  let e = Y.width,
    t = Vu,
    n = t.map((e) => ({ x: (e.left + e.right) / 2, y: 0.5 })).map((e) => Math.hypot(e.x - md.x, e.y - md.y)),
    r = n.reduce((e, t) => e + t, 0) / n.length,
    i = (e, t) => Math.max(0.15, 1 + t * md.spread * (e - r)),
    a = t.map((e, n) => (n < t.length - 1 ? t[n + 1].left - e.right : 0)),
    o = t.map((e, t) => (e.right - e.left) * i(n[t], od)),
    s = a.map((e, t) => e * i(n[t], od)),
    c = o.reduce((e, t) => e + t, 0) + s.reduce((e, t) => e + t, 0),
    l = [0],
    u = 0;
  o.forEach((t, n) => {
    ((u += (t / c) * e), l.push(u), (u += (s[n] / c) * e), l.push(u));
  });
  let d = l.map((e) => Math.round(e)),
    f = Wu(md.y, sd * md.spread);
  cd.forEach(({ modules: e, els: t, letter: n, top: r, bottom: i }, a) => {
    let o = d[a * 2],
      s = d[a * 2 + 1] - o;
    Uu(e, n, { x: o, y: Math.round(r), w: s, h: Math.round(i - r) }, f).forEach((e, n) => hd(t[n], e));
  });
}
function vd() {
  let e = fd();
  (cd.forEach((t) => {
    ((t.top = e), (t.bottom = e));
  }),
    gd(),
    U.set(ld, { y: 0 }));
}
var yd = { at: 0, duration: 0, from: 0, to: 0 };
function bd(e) {
  let { duration: t, from: n, to: r } = yd;
  if (!t || e >= n) return 0;
  if (e <= r) return t;
  let i = (n - e) / (n - r),
    a = U.parseEase($u),
    o = 0,
    s = 1;
  for (let e = 0; e < 24; e += 1) {
    let e = (o + s) / 2;
    a(e) < i ? (o = e) : (s = e);
  }
  return ((o + s) / 2) * t;
}
var xd = () => yd.at,
  Sd = () => ({ ground: ld, modules: cd.flatMap((e) => e.els.map((e) => ({ el: e }))) });
function Cd() {
  let e = document.querySelector(`[data-preloader]`);
  if (!e) return U.timeline();
  ((ld = e.querySelector(`[data-ground]`)),
    (ud = e.querySelector(`[data-bar]`)),
    ud && (ud.style.display = `none`),
    pd(e),
    vd());
  let t = !0;
  Js(() => {
    t ||
      (cd.forEach((e) => {
        ((e.top = 0), (e.bottom = dd()));
      }),
      gd(),
      U.set(ld, { y: -(Y.height - dd()) }));
  });
  let n = U.timeline({
      onUpdate: gd,
      onComplete: () => {
        t = !1;
      },
    }),
    r = dd(),
    i = 0;
  (cd.forEach((e) => {
    e.bottom = Y.height;
  }),
    cd.forEach((e, t) => {
      let r = Xu + t * 0;
      (n.to(e, { top: 0, duration: Zu, ease: Qu }, r), (i = Math.max(i, r + Zu)));
    }),
    Object.assign(md, { x: 0.5, y: 0.5, spread: 0 }),
    (md.on = !0),
    n.to(md, { ...ed[0], duration: Zu, ease: Qu }, Xu));
  let a = i + td,
    o = { x: md.x, y: md.y, spread: md.spread };
  return (
    ed.slice(1).forEach((e, t) => {
      let r = (e, t) => (e + t) / 2 + (0.5 - (e + t) / 2) * rd * 2,
        i = { x: r(o.x, e.x), y: r(o.y, e.y) },
        s = nd / 2;
      (n
        .to(
          md,
          {
            x: i.x,
            y: i.y,
            spread: o.spread + (e.spread - o.spread) / 2,
            duration: s,
            ease: t === 0 ? `power2.out` : `power1.in`,
          },
          a,
        )
        .to(md, { x: e.x, y: e.y, spread: e.spread, duration: s, ease: `power1.out` }, a + s),
        (o = e),
        (a += 0.84));
    }),
    n.to(md, { x: 0.5, y: 0.5, spread: 0, duration: id, ease: ad }, a),
    cd.forEach((e) => {
      n.to(e, { bottom: r, duration: id, ease: ad }, a);
    }),
    n.to(ld, { y: -(Y.height - r), duration: id, ease: ad }, a),
    Object.assign(yd, { at: a, duration: id, from: Y.height, to: r }),
    n
  );
}
var wd = { title: [`Trailer:`, `About Grids, Season`, `and Contents...`], time: `01:59` },
  Td = [
    { title: [`Introduction:`, `About Grids, Season`, `and Contents...`], time: `03:35` },
    { title: [`Composition pt. 1:`, `Basics of Composition,`, `Form, Format...`], time: `09:50` },
    { title: [`Composition pt. 2:`, `Balance, Hierarchy,`, `Consistency...`], time: `14:52` },
    { title: [`Composition pt. 3:`, `Types of Composition,`, `Rhythm, Contrast...`], time: `13:01` },
    { title: [`Gestalt Principles:`, `Enclosure, Connection,`, `Proximity, Closure...`], time: `12:17` },
    { title: [`Leading Lines:`, `Phychology of Grid,`, `Theory of Lines...`], time: `22:46` },
    { title: [`Visual Tension:`, `Theory of Visual Tension`, `with Examples...`], time: `08:12` },
    { title: [`Grid:`, `What Grids Are, How`, `They Work, Layouts...`], time: `10:19` },
    { title: [`Types of Grids:`, `Column, Modular and`, `Other Grid Systems...`], time: `22:16` },
    { title: [`Trends and Inspiration:`, `Grid Systems Masters,`, `Trends and Evolution...`], time: `05:49` },
    { title: [`Books and Sources:`, `Essential Books and`, `Useful Tools for Grids...`], time: `05:11` },
    { title: [`Grid Mistakes:`, `Common Grid Mistakes`, `and How to Avoid...`], time: `07:15` },
    { title: [`Secret Techniques:`, `Our Secret Sauce`, `for Better Design...`], time: `26:08` },
    { title: [`Works Deconstruction:`, `Project Breakdowns,`, `Grids & Composition...`], time: `34:51` },
    { title: [`Working on Project pt.1:`, `Behind the Scenes`, `of This Project...`], time: `31:02` },
    { title: [`Working on Project pt.2:`, `Behind the Scenes`, `of This Project...`], time: `34:03` },
    { title: [`Homework Assignment:`, `Grid & Composition`, `Assignments...`], time: `02:08` },
    {
      title: [`Working on Project pt.3:`, `Behind the Scenes`, `of This Project (Coming...)`],
      time: `~30:00`,
    },
  ],
  Ed = [wd, ...Td.slice(0, 17)],
  Dd = () => 0,
  Od = (e) => {
    Dd = e.groundPass;
  },
  kd = 770,
  Ad = 128,
  jd = 375,
  Md = `https://des.obys.agency/grids/`,
  Nd = `Scroll to Explore`,
  Pd = 0.3,
  Fd = 0.42,
  Id = 0.62,
  Ld = 0.028,
  Rd = 3.4,
  zd = 0.15,
  Bd = 143,
  Vd = 14,
  Hd = 56,
  Ud = 493,
  Wd = 749,
  Gd = 90,
  Kd = 10,
  qd = Td.length,
  Jd = 8,
  Yd = 0.125,
  Xd = 0.1,
  Zd = 0.55,
  Qd = `power2.out`,
  $d = 0.8,
  ef = 0.04,
  tf = `power3.out`,
  nf = 0.9,
  rf = 0.86,
  af = 0.05,
  of = `power3.out`,
  sf = Td.map((e, t) => ({ ...e, n: String(t + 1).padStart(2, `0`), indent: t % 2 == 0 ? 40 : 81 })),
  cf = () => Math.max(1, Math.round(Vd * Y.scale)),
  lf = (e) => Math.round(e * Y.scale);
function uf(e) {
  let t = Math.ceil((Ad + qd * Hd - Bd) / Vd) + Jd,
    n = document.createElement(`div`);
  n.className = `intro__rules`;
  let r = Array.from({ length: t }, () => {
    let e = document.createElement(`i`);
    return ((e.className = `intro__rule`), n.appendChild(e), e);
  });
  return (e.appendChild(n), { field: n, rules: r });
}
function df(e, t) {
  let n = document.createElement(`span`);
  n.className = e ? `intro__mask-line ${e}` : `intro__mask-line`;
  let r = document.createElement(`i`);
  return ((r.textContent = t), n.appendChild(r), n);
}
function ff(e) {
  let t = document.createElement(`div`);
  t.className = `intro__list`;
  let n = sf.map((e, n) => {
    let r = document.createElement(`div`);
    r.className = `intro__entry`;
    let i = df(`intro__n`, e.n),
      a = document.createElement(`div`);
    a.className = `intro__title-lines`;
    let o = e.title.map((e) => {
        let t = df(``, e);
        return (a.appendChild(t), t);
      }),
      s = df(`intro__time`, e.time);
    return (
      r.append(i, a, s),
      t.appendChild(r),
      { row: r, title: a, indent: e.indent, parts: [i, ...o, s].map((e) => e.firstChild) }
    );
  });
  return (e.appendChild(t), { list: t, entries: n });
}
function pf(e) {
  let t = document.createElement(`h1`);
  t.className = `intro__title`;
  let n = (e, n) => {
      let r = document.createElement(`span`);
      ((r.className = `intro__word`), (r.dataset.left = n));
      let i = [...e].map((e) => {
        let t = document.createElement(`span`);
        t.className = `intro__mask`;
        let n = document.createElement(`i`);
        return ((n.textContent = e), t.appendChild(n), r.appendChild(t), n);
      });
      return (t.appendChild(r), i);
    },
    r = [...n(`Grids`, Ud), ...n(`S03`, Wd)];
  return (e.appendChild(t), { title: t, letters: r });
}
function mf(e) {
  let t = cf(),
    n = t * 4,
    r = lf(Ad),
    i = lf(kd),
    a = lf(1419) - i;
  (Object.assign(e.series.style, { left: `${lf(19)}px`, top: `${r}px`, lineHeight: `${t}px` }),
    Object.assign(e.about.style, { left: `${lf(jd)}px`, top: `${r}px`, lineHeight: `${t}px` }));
  let o = e.hint.getBoundingClientRect().height,
    s = (mf.canvas ??= document.createElement(`canvas`).getContext(`2d`));
  s.font = getComputedStyle(e.hint).font;
  let c = s.measureText(Nd),
    l =
      (o - (c.fontBoundingBoxAscent + c.fontBoundingBoxDescent)) / 2 +
      c.fontBoundingBoxDescent -
      c.actualBoundingBoxDescent;
  (Object.assign(e.hint.style, { left: `${lf(19)}px`, top: `${Math.round(Y.height - lf(10) - o + l)}px` }),
    Object.assign(e.field.style, { left: `${i}px`, top: `${r + t}px`, width: `${a}px` }),
    e.rules.forEach((e, n) => {
      e.style.top = `${n * t}px`;
    }));
  let u = r + t + (e.rules.length - 1) * t;
  ((e.root.style.height = `${u + 1}px`),
    Object.assign(e.list.style, { left: `${i}px`, top: `${r}px`, width: `${a}px`, lineHeight: `${t}px` }),
    e.entries.forEach((e, t) => {
      ((e.row.style.top = `${t * n}px`), (e.title.style.left = `${lf(e.indent)}px`));
    }),
    [...e.title.querySelectorAll(`.intro__word`)].forEach((e) => {
      e.style.left = `${lf(Number(e.dataset.left))}px`;
    }));
  let d = Math.ceil(Gd * 1.2 * Y.scale);
  e.title.querySelectorAll(`.intro__mask`).forEach((e) => {
    e.style.height = `${d}px`;
  });
  let f = e.title.querySelector(`.intro__mask i`);
  if (f) {
    let t = (mf.canvas ??= document.createElement(`canvas`).getContext(`2d`));
    t.font = getComputedStyle(f).font;
    let n = t.measureText(`GRIDS`),
      r =
        (d - (n.fontBoundingBoxAscent + n.fontBoundingBoxDescent)) / 2 +
        n.fontBoundingBoxAscent +
        n.actualBoundingBoxDescent;
    e.title.style.bottom = `${Math.round(Kd * Y.scale) - (d - r)}px`;
  }
}
function hf(e) {
  let t = document.createElement(`p`);
  t.className = `intro__hint`;
  let n = [...Nd].map((e) => {
    let n = document.createElement(`span`);
    n.className = `intro__hint-mask`;
    let r = document.createElement(`i`);
    return ((r.textContent = e === ` ` ? `\xA0` : e), n.appendChild(r), t.appendChild(n), r);
  });
  return (e.appendChild(t), { hint: t, hintLetters: n });
}
function gf(e) {
  let t = U.timeline({ repeat: -1, repeatDelay: Rd });
  return (
    t.to(e, { yPercent: 100, duration: Fd, ease: `power2.in`, stagger: Ld }),
    t.set(e, { yPercent: -100 }),
    t.to(e, { yPercent: 0, duration: Id, ease: `power3.out`, stagger: Ld }),
    t
  );
}
function _f(e) {
  U.to(e, {
    opacity: 0,
    ease: `none`,
    scrollTrigger: {
      trigger: document.body,
      start: `top top`,
      end: () => `+=${Math.round(Y.height * zd)}`,
      scrub: !0,
    },
  });
}
function vf() {
  let e = document.querySelector(`[data-intro]`);
  if (!e) return null;
  let t = e.querySelector(`[data-series]`),
    n = e.querySelector(`[data-about]`),
    r = e.querySelector(`[data-season]`);
  (r && !r.querySelector(`u`) && r.appendChild(document.createElement(`u`)),
    r && Md && ((r.href = Md), (r.target = `_blank`), (r.rel = `noreferrer`)));
  let { field: i, rules: a } = uf(e),
    { list: o, entries: s } = ff(e),
    { title: c, letters: l } = pf(e),
    { hint: u, hintLetters: d } = hf(e),
    f = { root: e, series: t, about: n, hint: u, field: i, rules: a, list: o, entries: s, title: c };
  (mf(f), Js(() => mf(f)));
  let p = U.timeline({ paused: !0 }),
    m = (e) => Dd(e.getBoundingClientRect().top) + Xd,
    h = m(c);
  (l.forEach((e, t) => {
    p.fromTo(e, { yPercent: nf * 100 }, { yPercent: 0, duration: rf, ease: of }, h + t * af);
  }),
    a.forEach((e) => {
      p.fromTo(e, { scaleX: 0 }, { scaleX: 1, duration: Zd, ease: Qd }, m(e));
    }));
  let g = { yPercent: 100, y: 0 };
  return (
    s.forEach((e) => {
      let t = m(e.row);
      e.parts.forEach((e, n) => {
        p.fromTo(e, g, { yPercent: 0, duration: $d, ease: tf }, t + n * ef);
      });
    }),
    p.fromTo(t.firstElementChild, g, { yPercent: 0, duration: $d, ease: tf }, m(t)),
    [...n.children].forEach((e, t) => {
      p.fromTo(e.firstElementChild, g, { yPercent: 0, duration: $d, ease: tf }, m(n) + t * ef);
    }),
    p.fromTo(f.hint, { opacity: 0 }, { opacity: Pd, duration: $d, ease: tf }, m(f.hint)),
    p.call(
      () => {
        (gf(d), _f(f.hint));
      },
      null,
      `>`,
    ),
    p
  );
}
var yf = 110,
  bf = 406,
  xf = 770,
  Sf = 1420,
  Cf = 421,
  wf = 15,
  Tf = 14,
  Ef = [406, 462, 518, 574],
  Df = 770,
  Of = [687, 730, 773],
  kf = 787,
  Af = 810,
  jf = 110,
  Mf = 12,
  Nf = 1.2,
  Pf = Ef.map((e) => Math.ceil((e + Mf * Nf - Cf) / Tf)),
  Ff = [
    `Grids began as the Obys project in 2021 and has since`,
    `been visited by more than 600,000 designers. It later`,
    `became part of Design Education Series, with Season`,
    `03 focused on grids, composition, visual tension, and`,
    `other key design principles.`,
    ``,
    `This website celebrates the release of Season 03`,
    `through an experimental and interactive experience,`,
    `continuing the original Grids idea: visually showing`,
    `how grids work and sharing Obys experience.`,
  ],
  If = { word: `Grids`, href: `https://grids.obys.agency/` },
  Lf = [
    {
      n: `01`,
      at: 810,
      wide: 133,
      lines: [`Grids S03:`, `17 lectures and 4+ hours`, `of content about grids.`],
      say: `More About Season`,
      href: `https://des.obys.agency/grids/`,
    },
    {
      n: `02`,
      at: 851,
      wide: 111,
      lines: [`All Season Pass:`, `Three DES Seasons`, `at a better price.`],
      say: `Enroll Now`,
      href: `https://des.obys.agency/grids/#cta`,
    },
    {
      n: `03`,
      at: 810,
      wide: 141,
      lines: [`Free Education:`, `A community for sharing`, `design experience.`],
      say: `Learn for Free`,
      href: `https://www.instagram.com/design_education_series/`,
    },
    {
      n: `04`,
      at: 851,
      wide: 164,
      lines: [`Creative Web Design Practice:`, `10 weeks, personalized`, `feedback and live sessions.`],
      say: `Enroll Now`,
      href: `https://des.obys.agency/creative-web-design-practice/`,
    },
  ],
  Rf = [
    [`Idea:`, `Olha Olianishyna`],
    [`Design:`, `Viacheslav Olianishyn`],
    [`Typography:`, `OTF Obys NG by Obys`],
  ],
  zf = `All rights reserved. ©2026 `,
  Bf = { word: `Obys`, href: `https://obys.agency/` },
  Vf = 0.7,
  Hf = 0.035,
  Uf = `power3.out`,
  Wf = `About`,
  Gf = 0.55,
  Kf = 150,
  qf = (e) => Math.round(e * Y.scale),
  Jf = () => 8.600000000000023,
  Yf = (e) => Y.height - qf(Af - e),
  X = null,
  Xf = null;
function Zf(e, t) {
  let n = document.createElement(`span`);
  n.className = t ? `about__line about__line--quiet` : `about__line`;
  let r = document.createElement(`i`);
  return ((r.textContent = e), n.appendChild(r), n);
}
function Qf({ say: e, href: t }, n) {
  let r = document.createElement(`a`);
  ((r.className = n ? `about__link about__link--ruled` : `about__link`),
    (r.href = t),
    (r.target = `_blank`),
    (r.rel = `noreferrer`));
  let i = document.createElement(`i`);
  i.textContent = e;
  let a = document.createElement(`u`);
  if (n) {
    let e = document.createElement(`span`);
    ((e.className = `about__line`), e.appendChild(i), r.append(e, a));
  } else r.append(i, a);
  return r;
}
function $f() {
  let e = document.querySelector(`.intro__title`);
  if (!e) return null;
  let t = e.querySelector(`.intro__word`);
  if (!t) return null;
  let n = document.createElement(`span`);
  return (
    (n.className = `intro__mask about__about`),
    {
      word: n,
      grids: t,
      letters: [...`${Wf} `].map((e) => {
        let t = document.createElement(`span`);
        t.className = `intro__mask`;
        let r = document.createElement(`i`);
        return ((r.textContent = e === ` ` ? `\xA0` : e), t.appendChild(r), n.appendChild(t), r);
      }),
      placed: !1,
    }
  );
}
function ep(e) {
  let t = document.createElement(`section`);
  t.className = `about`;
  let n = document.createElement(`div`);
  n.className = `about__stage`;
  let r = document.createElement(`div`);
  ((r.className = `about__copy`), r.appendChild(Zf(`About Project:`, !0)));
  let i = [];
  (Ff.forEach((e, t) => {
    if (e === ``) {
      let e = document.createElement(`span`);
      ((e.className = `about__line about__gap`), r.appendChild(e));
      return;
    }
    let n = Zf(e);
    if (t === 0) {
      let t = n.firstElementChild;
      ((t.textContent = e.slice(If.word.length)), t.prepend(Qf({ say: If.word, href: If.href })));
    }
    (r.appendChild(n), i.push(n.firstElementChild));
  }),
    n.appendChild(r));
  let a = document.createElement(`div`);
  a.className = `about__rules`;
  for (let e = 0; e < wf; e++) a.appendChild(document.createElement(`i`));
  n.appendChild(a);
  let o = document.createElement(`div`);
  o.className = `about__table`;
  let s = Lf.map((e) => {
    let t = document.createElement(`div`);
    ((t.className = `about__row`), (t.dataset.n = e.n));
    let n = document.createElement(`span`);
    ((n.className = `about__n`), n.appendChild(Zf(e.n)));
    let r = document.createElement(`div`);
    r.className = `about__said`;
    let i = e.lines.map((e) => {
        let t = Zf(e);
        return (r.appendChild(t), t.firstElementChild);
      }),
      a = document.createElement(`span`);
    ((a.className = `about__to`), a.appendChild(Qf(e, !0)));
    let s = document.createElement(`a`);
    return (
      (s.className = `about__hit`),
      (s.href = e.href),
      (s.target = `_blank`),
      (s.rel = `noreferrer`),
      s.setAttribute(`aria-label`, e.say),
      t.append(n, r, a, s),
      o.appendChild(t),
      { el: t, n, said: r, to: a, hit: s, lines: i }
    );
  });
  n.appendChild(o);
  let c = document.createElement(`div`);
  c.className = `about__credits`;
  let l = Rf.map(([e, t]) => {
    let n = document.createElement(`div`);
    n.className = `about__credit`;
    let r = Zf(e, !0),
      i = Zf(t);
    return (n.append(r, i), c.appendChild(n), [r.firstElementChild, i.firstElementChild]);
  });
  n.appendChild(c);
  let u = document.createElement(`div`);
  u.className = `about__rights`;
  let d = Zf(zf);
  (d.firstElementChild.appendChild(Qf({ say: Bf.word, href: Bf.href })),
    u.appendChild(d),
    n.appendChild(u),
    t.appendChild(n),
    e.appendChild(t),
    (X = {
      section: t,
      stage: n,
      copy: r,
      rules: a,
      table: o,
      rows: s,
      credits: c,
      rights: u,
      header: $f(),
      climbers: [
        r.firstElementChild.firstElementChild,
        ...i,
        ...s.flatMap((e) => [e.n.firstElementChild.firstElementChild, ...e.lines, e.to.querySelector(`i`)]),
        ...l.flat(),
        d.firstElementChild,
      ],
    }));
}
function tp() {
  let e = Y.height;
  ((X.section.style.height = `${e + qf(jf)}px`), (X.stage.style.height = `${e}px`));
  let t = Mf * Y.scale;
  (X.stage.style.setProperty(`--about-size`, `${t}px`),
    X.stage.style.setProperty(`--about-line`, `${t * Nf}px`),
    Object.assign(X.copy.style, { left: `${qf(yf)}px`, top: `${Yf(bf)}px`, width: `${qf(279)}px` }));
  let n = qf(xf);
  if (
    (Object.assign(X.rules.style, { left: `${n}px`, top: `${Yf(Cf)}px`, width: `${qf(1419) - n}px` }),
    X.rules.querySelectorAll(`i`).forEach((e, t) => {
      e.style.top = `${qf(t * Tf)}px`;
    }),
    X.rows.forEach(({ el: e, n: t, said: n, to: r }, i) => {
      ((e.style.top = `${Yf(Ef[i])}px`),
        (t.style.left = `${qf(xf)}px`),
        Object.assign(n.style, { left: `${qf(Lf[i].at)}px`, width: `${qf(Lf[i].wide)}px` }),
        (r.style.right = `${Y.width - qf(Sf)}px`));
      let a = r.querySelector(`u`),
        o = Yf(Ef[i]),
        s = Yf(Cf) + qf(Pf[i] * Tf);
      ((a.style.top = `${s - o}px`),
        Object.assign(X.rows[i].hit.style, {
          left: `${qf(xf)}px`,
          right: `${Y.width - qf(Sf)}px`,
          top: `0px`,
          height: `${Yf(Cf) + qf((Pf[i] + 2) * Tf) - o}px`,
        }));
    }),
    Object.assign(X.credits.style, { left: `${qf(Df)}px`, top: `${Yf(0)}px` }),
    [...X.credits.children].forEach((e, t) => {
      e.style.top = `${Yf(Of[t]) - Yf(0)}px`;
    }),
    Object.assign(X.rights.style, { right: `${Y.width - qf(Sf)}px`, top: `${Yf(kf)}px` }),
    X.header?.placed && ((X.push = rp(X.header.word)), Xf))
  ) {
    let e = Xf.progress();
    (Xf.invalidate(), Xf.progress(e));
  }
}
var np = { yPercent: 100, y: 0 };
function rp(e) {
  let t = e.style.width;
  e.style.width = `auto`;
  let n = e.getBoundingClientRect().width;
  return ((e.style.width = t || `0px`), n);
}
function ip() {
  (U.set(X.climbers, np),
    X.header &&
      (U.set(X.header.letters, np),
      (X.header.word.style.width = `0px`),
      (X.header.word.style.marginRight = `0px`)));
}
function ap() {
  let e = X.header;
  e &&
    !e.placed &&
    (e.grids.insertBefore(e.word, e.grids.firstChild), (e.placed = !0), (X.push = rp(e.word)));
}
function op() {
  ap();
  let e = U.timeline({ paused: !0 });
  return (
    e.fromTo(X.climbers, np, { yPercent: 0, duration: Vf, ease: Uf, stagger: Hf }, 0),
    X.header &&
      e
        .fromTo(
          X.header.word,
          { width: 0, marginRight: 0 },
          { width: () => X.push, marginRight: `-0.06em`, duration: Gf, ease: `power2.inOut` },
          0,
        )
        .fromTo(X.header.letters, np, { yPercent: 0, duration: Vf, ease: Uf, stagger: Hf }, Gf),
    e
  );
}
function sp() {
  ((Xf ||= op()), Xf.play());
}
function cp() {
  Xf && Xf.reverse();
}
function lp() {
  X.rows.forEach((e) => {
    let t = e.el.dataset.n;
    (e.hit.addEventListener(`mouseenter`, () => {
      X.stage.dataset.lit = t;
    }),
      e.hit.addEventListener(`mouseleave`, () => {
        delete X.stage.dataset.lit;
      }));
  });
}
function up(e) {
  (ep(e),
    tp(),
    ip(),
    lp(),
    Js(() => {
      (tp(), J.refresh());
    }));
  let t = J.create({ trigger: X.copy, start: `top 92%`, invalidateOnRefresh: !0, onEnter: sp }),
    n = J.create({
      trigger: X.copy,
      start: `top 85%`,
      invalidateOnRefresh: !0,
      onEnter: sp,
      onLeaveBack: cp,
    }),
    r = document.querySelector(`.intro__title`),
    i =
      r &&
      J.create({
        trigger: X.section,
        start: () => `bottom bottom-=${qf(Kf)}`,
        end: `max`,
        invalidateOnRefresh: !0,
        onUpdate: (e) => U.set(r, { y: Math.min(0, e.start - e.scroll()) }),
        onLeaveBack: () => U.set(r, { y: 0 }),
      });
  return { root: X.section, arriving: t, leaving: n, riding: i };
}
var dp = 10,
  fp = 90,
  pp = 1.6,
  mp = 1.4,
  hp = (e) => Math.round(e * Y.scale),
  gp = null,
  _p = null,
  vp = 0,
  yp = null,
  bp = { x: 0.5, y: 0.5 },
  xp = { x: 0.5, y: 0.5 },
  Sp = !1,
  Cp = (e, t) => {
    ((e.style.left = `${t.x}px`),
      (e.style.top = `${t.y}px`),
      (e.style.width = `${t.w}px`),
      (e.style.height = `${t.h}px`));
  };
function wp() {
  let e = hp(fp),
    t = Math.round(e + (Y.width - e) * vp),
    n = Y.height;
  (vp > 0 && yp === null && (yp = U.getProperty(gp.ground, `y`)),
    vp > 0 ? U.set(gp.ground, { y: 0 }) : yp !== null && (U.set(gp.ground, { y: yp }), (yp = null)),
    (gp.ground.style.width = `${t}px`),
    (gp.ground.style.height = `${n}px`),
    Gu({ x: 0, y: 0, w: t, h: n }, xp, pp * vp, mp * vp).forEach((e) => Cp(gp.modules[e.index].el, e)));
}
function Tp() {
  let e = 1 - 0.88 ** U.ticker.deltaRatio(),
    t = bp.x - xp.x,
    n = bp.y - xp.y;
  (Math.abs(t) < 5e-4 && Math.abs(n) < 5e-4) || ((xp.x += t * e), (xp.y += n * e), wp());
}
function Ep(e) {
  e !== Sp && ((Sp = e), e ? U.ticker.add(Tp) : U.ticker.remove(Tp));
}
var Dp = () => vp > 0;
function Op(e) {
  let t = vp;
  if (((vp = e), Ep(e > 0), e === 0)) {
    t > 0 && (wp(), $p());
    return;
  }
  wp();
}
function kp(e) {
  if (((gp = Sd()), !gp?.ground)) return null;
  ((_p = document.createElement(`section`)), (_p.className = `finale`), e.appendChild(_p));
  let t = () => {
    ((_p.style.marginTop = `${hp(dp - Jf())}px`), (_p.style.height = `${Y.height * 2}px`));
  };
  return (
    t(),
    window.addEventListener(
      `pointermove`,
      (e) => {
        ((bp.x = e.clientX / Y.width), (bp.y = e.clientY / Y.height));
      },
      { passive: !0 },
    ),
    Js(() => {
      (t(), vp > 0 && wp(), J.refresh());
    }),
    J.create({
      trigger: _p,
      start: `top top`,
      end: () => `+=${Y.height}`,
      invalidateOnRefresh: !0,
      onUpdate: (e) => Op(e.progress),
      onLeaveBack: () => Op(0),
      onLeave: () => Op(1),
      onRefresh: (e) => {
        e.progress > 0 && Op(e.progress);
      },
    })
  );
}
var Ap = null,
  jp = null,
  Mp = (e) => {
    Ap = e;
  },
  Np = 90,
  Pp = 10,
  Fp = 1024,
  Ip = 0.6,
  Lp = 0.5,
  Rp = 0.5,
  zp = 0.09,
  Bp = `power2.out`,
  Vp = `power2.in`,
  Hp = null,
  Up = null,
  Wp = null;
function Gp() {
  let e = Up.title.querySelector(`.intro__mask i`),
    t = document.createElement(`canvas`).getContext(`2d`);
  t.font = getComputedStyle(e).font;
  let n = t.measureText(`GRIDS`),
    r = e.closest(`.intro__mask`).getBoundingClientRect().top;
  return e.getBoundingClientRect().top + n.fontBoundingBoxAscent - n.actualBoundingBoxAscent - r;
}
function Kp() {
  let e = document.querySelectorAll(`.intro__entry`),
    t = e[16] ?? e[e.length - 1];
  return t ? t.getBoundingClientRect().top + window.scrollY : Fp * Y.scale;
}
function qp(e, t = 0) {
  let n = e.getBoundingClientRect(),
    r = Number(U.getProperty(e, `x`)) || 0,
    i = Number(U.getProperty(e, `y`)) || 0;
  return { left: n.left - r, right: n.right - r, top: n.top - i - t, width: n.width };
}
function Jp() {
  let e = Y.scale,
    t = Number(U.getProperty(Up.title, `y`)) || 0,
    n = qp(Up.grids, t),
    r = qp(Up.s03, t),
    i = qp(Up.title),
    a = Math.round(Pp * e) - Gp();
  Wp = {
    band: {
      fromWidth: Y.width,
      toWidth: Math.round(Np * e),
      fromHeight: Math.round((Y.width * 121) / 1440),
      toHeight: Y.height,
    },
    grids: { dx: Math.round(Np * e) + Math.round(18 * e) - n.left, dy: a - i.top },
    s03: { dx: Y.width - Math.round(18 * e) - r.right, dy: a - i.top },
    run: Math.max(1, Math.round(Kp())),
  };
}
var Yp = U.parseEase(Bp),
  Xp = U.parseEase(Vp);
function Zp(e, t) {
  if (!Dp()) {
    let { band: t } = Wp,
      n = t.fromWidth + (t.toWidth - t.fromWidth) * Yp(e),
      r = t.fromHeight + (t.toHeight - t.fromHeight) * Xp(e);
    ((Hp.ground.style.width = `${n}px`),
      (Hp.ground.style.height = `${r}px`),
      Bu(n, r).forEach((e, t) => {
        let n = Hp.modules[t].el;
        ((n.style.left = `${e.x}px`),
          (n.style.top = `${e.y}px`),
          (n.style.width = `${e.w}px`),
          (n.style.height = `${e.h}px`));
      }));
  }
  let n = U.utils.clamp(0, 1, e / Lp),
    r = U.utils.clamp(0, 1, (e - Rp) / 0.5),
    i = t * zp * (1 - n);
  (U.set(Up.grids, { x: Wp.grids.dx * r, y: Wp.grids.dy * n + i }),
    U.set(Up.s03, { x: Wp.s03.dx * r, y: Wp.s03.dy * n + i }));
}
function Qp() {
  let e = document.querySelector(`.intro__title`);
  if (!e) return null;
  let [t, n] = e.querySelectorAll(`.intro__word`);
  return (
    (Up = { title: e, grids: t, s03: n }),
    (Hp = Ap.logoParts()),
    Hp.ground
      ? (U.set(Hp.ground, { y: 0, width: Y.width, height: (Y.width * 121) / 1440 }),
        Jp(),
        Js(() => {
          (Jp(), J.refresh());
        }),
        (jp = J.create({
          trigger: document.body,
          start: 0,
          end: () => Wp.run,
          scrub: Ip,
          onUpdate: (e) => Zp(e.progress, e.scroll()),
          invalidateOnRefresh: !0,
        })),
        jp)
      : null
  );
}
function $p() {
  jp && Wp && Zp(jp.progress, jp.scroll());
}
var em = 20,
  tm = 28,
  nm = 293,
  rm = 2430,
  Z = { 1: 110, 2: 440, 3: 770, 4: 1100 },
  im = { 1: 430, 2: 760, 3: 1090, 4: 1420 },
  am = [
    {
      bar: [Z[3], 293, 650],
      title: Z[4],
      timeRight: im[4],
      image: [Z[4], 403, 320, 192],
      src: `/pictures/image-4196.webp`,
      crop: [331, 221, 10, 28],
      trailer: !0,
    },
    {
      bar: [Z[1], 605, 1310],
      title: Z[3],
      timeRight: im[4],
      image: [Z[3], 715, 650, 432],
      src: `/pictures/image-106.webp`,
      crop: [678, 847, 2, 216],
    },
    {
      bar: [Z[1], 1157, 650],
      title: Z[2],
      timeRight: im[2],
      image: [Z[2], 1267, 320, 601],
      src: `/pictures/image-63.webp`,
      crop: [397, 707, 46, 94],
    },
    {
      bar: [Z[3], 1157, 650],
      title: Z[4],
      timeRight: im[4],
      image: [Z[3], 1267, 650, 117],
      src: `/pictures/image-110.webp`,
      crop: [674, 337, 15, 170],
    },
    {
      bar: [Z[3], 1394, 650],
      title: Z[4],
      timeRight: im[4],
      image: [Z[4], 1504, 320, 364],
      src: `/pictures/image-108.webp`,
      crop: [324, 405, 3, 3],
    },
    {
      bar: [Z[1], 1878, 1310],
      title: Z[4],
      timeRight: im[4],
      image: [Z[4], 1988, 320, 432],
      src: `/pictures/image-104.webp`,
      crop: [335, 419, 7, -13],
    },
  ].map((e, t) => ({ ...e, n: String(t).padStart(2, `0`) })),
  om = { COLUMN: Z, RIGHT: im, BAR_HEIGHT: em, TEXT_TOP: tm },
  sm = Ed.slice(0, 6),
  cm = Ed.slice(6, 12),
  lm = Ed.slice(12, 18),
  um = `/pictures/image-118.webp`,
  dm = `/pictures/image-123.webp`,
  fm = `/pictures/image-122.webp`,
  pm = `/pictures/image-119.webp`,
  mm = `/pictures/image-121.webp`,
  hm = `/pictures/image-114.webp`,
  gm = 0,
  _m = 2377,
  vm = [
    {
      bar: [Z[1], 0, 1310],
      title: Z[3],
      timeRight: im[4],
      image: [Z[3], 110, 650, 432],
      src: um,
      crop: [654, 818, 2, 252],
    },
    {
      bar: [Z[1], 552, 650],
      title: Z[2],
      timeRight: im[2],
      image: [Z[1], 662, 650, 364],
      src: dm,
      crop: [654, 818, 2, 227],
    },
    {
      bar: [Z[3], 552, 650],
      title: Z[4],
      timeRight: im[4],
      image: [Z[4], 662, 320, 364],
      src: fm,
      crop: [335, 418, 10, 2],
    },
    {
      bar: [Z[1], 1036, 1310],
      title: Z[4],
      timeRight: im[4],
      image: [Z[4], 1146, 320, 432],
      src: pm,
      crop: [437, 546, 45, 57],
    },
    {
      bar: [Z[1], 1588, 1310],
      title: Z[3],
      timeRight: im[4],
      image: [Z[3], 1698, 650, 432],
      src: mm,
      crop: [656, 722, 3, 236],
    },
    {
      bar: [Z[3], 2140, 650],
      title: Z[4],
      timeRight: im[4],
      image: [Z[3], 2250, 650, 117],
      src: hm,
      crop: [900, 1125, 125, 235],
    },
  ].map((e, t) => ({ ...e, n: String(t + 6).padStart(2, `0`) })),
  ym = `/pictures/image-666.webp`,
  bm = `/pictures/image-667.webp`,
  xm = `/pictures/image-668.webp`,
  Sm = `/pictures/image-669.webp`,
  Cm = `/pictures/image-670.webp`,
  wm = `/pictures/image-671.webp`,
  Tm = 30,
  Em = 2072,
  Dm = [
    {
      bar: [Z[1], 0, 1310],
      title: Z[3],
      timeRight: im[4],
      image: [Z[3], 110, 650, 432],
      src: ym,
      crop: [658, 526, 4, 47],
    },
    {
      bar: [Z[1], 552, 650],
      title: Z[2],
      timeRight: im[2],
      image: [Z[1], 662, 650, 364],
      src: xm,
      crop: [660, 825, 5, 100],
    },
    {
      bar: [Z[3], 552, 650],
      title: Z[4],
      timeRight: im[4],
      image: [Z[4], 662, 320, 364],
      src: Cm,
      crop: [328, 410, 4, 23],
    },
    {
      bar: [Z[1], 1036, 1310],
      title: Z[4],
      timeRight: im[4],
      image: [Z[4], 1146, 320, 432],
      src: bm,
      crop: [342, 454, 2, 11],
    },
    {
      bar: [Z[1], 1588, 650],
      title: Z[2],
      timeRight: im[2],
      image: [Z[2], 1698, 320, 364],
      src: wm,
      crop: [324, 394, 2, 0],
    },
    {
      bar: [Z[3], 1588, 650],
      title: Z[4],
      timeRight: im[4],
      image: [Z[3], 1698, 650, 364],
      src: Sm,
      crop: [668, 629, 9, 235],
    },
  ].map((e, t) => ({ ...e, n: String(t + 12).padStart(2, `0`) })),
  Om = 0.14,
  km = 0.5,
  Am = 0.6,
  jm = 22,
  Mm = 2.2,
  Nm = `expo.out`,
  Pm = `top 97%`,
  Fm = {
    one: { entries: am, cards: sm, firstBar: nm, lastBar: rm },
    two: { entries: vm, cards: cm, firstBar: gm, lastBar: _m, closes: !1 },
    three: { entries: Dm, cards: lm, firstBar: Tm, lastBar: Em, opens: !1, closes: !0 },
  },
  Im = (e) => Math.round(e * Y.scale);
function Lm(e, t) {
  let n = document.createElement(`section`);
  n.className = `grid-block`;
  let r = t.entries.map((e, r) => {
      let i = document.createElement(`div`);
      i.className = `grid-entry`;
      let a = null;
      (r !== 0 || t.opens !== !1) && ((a = document.createElement(`i`)), (a.className = `grid-entry__bar`));
      let o = document.createElement(`span`);
      ((o.className = `grid-entry__n`), (o.textContent = e.n));
      let s = document.createElement(`div`);
      ((s.className = `grid-entry__title`),
        t.cards[r].title.forEach((e) => {
          let t = document.createElement(`span`);
          ((t.textContent = e), s.appendChild(t));
        }));
      let c = document.createElement(`span`);
      ((c.className = `grid-entry__time`), (c.textContent = t.cards[r].time));
      let l = document.createElement(`div`);
      ((l.className = `grid-entry__frame`),
        e.src && (l.dataset.media = ``),
        e.trailer && (l.dataset.trailer = ``));
      let u = document.createElement(`img`);
      return (
        (u.className = `grid-entry__picture`),
        (u.alt = ``),
        e.src && ((u.src = e.src), (u.loading = r > 1 ? `lazy` : `eager`), l.appendChild(u)),
        i.append(...[a, o, s, c, l].filter(Boolean)),
        n.appendChild(i),
        { row: i, bar: a, n: o, title: s, time: c, frame: l, picture: u, entry: e }
      );
    }),
    i = null;
  return (
    t.closes && ((i = document.createElement(`i`)), (i.className = `grid-entry__bar`), n.appendChild(i)),
    e.appendChild(n),
    { root: n, items: r, closing: i }
  );
}
function Rm({ root: e, items: t, closing: n, firstBar: r, lastBar: i }) {
  ((e.style.height = `${Im(i - r)}px`),
    n &&
      Object.assign(n.style, {
        left: `${Im(Z[1])}px`,
        top: `${Im(i - r)}px`,
        width: `${Im(im[4]) - Im(Z[1])}px`,
        height: `${Im(em)}px`,
      }),
    t.forEach(({ bar: e, n: t, title: n, time: i, frame: a, picture: o, entry: s }) => {
      let [c, l, u] = s.bar,
        [d, f, p, m] = s.image,
        h = (e) => Im(e - r);
      (e &&
        Object.assign(e.style, {
          left: `${Im(c)}px`,
          top: `${h(l)}px`,
          width: `${Im(c + u) - Im(c)}px`,
          height: `${Im(em)}px`,
        }),
        Object.assign(t.style, { left: `${Im(c)}px`, top: `${h(l + tm)}px` }),
        Object.assign(n.style, { left: `${Im(s.title)}px`, top: `${h(l + tm)}px` }),
        Object.assign(i.style, {
          left: `auto`,
          right: `${Y.width - Im(s.timeRight)}px`,
          top: `${h(l + tm)}px`,
        }));
      let g = Im(f + m) - Im(f);
      Object.assign(a.style, {
        left: `${Im(d)}px`,
        top: `${h(f)}px`,
        width: `${Im(d + p) - Im(d)}px`,
        height: `${g}px`,
      });
      let _ = Math.round(g * Om * km),
        v,
        y;
      if (s.crop) {
        let [e, t, n, r] = s.crop,
          i = m + 20;
        if (t < i) {
          let a = i / t,
            o = (n + p / 2) / e;
          ((e *= a), (t *= a), (n = o * e - p / 2), (r = (t - m) / 2));
        }
        let a = Im(d - n) - Im(d),
          c = Im(d - n + e) - Im(d - n),
          l = Im(f - r) - Im(f),
          u = Im(f - r + t) - Im(f - r);
        ((u < g || l > 0) && ((l = 0), (u = Math.max(u, g))),
          l + u < g && (u = g - l),
          Object.assign(o.style, { left: `${a}px`, width: `${c}px`, top: `${l}px`, height: `${u}px` }),
          (v = Math.min(_, -l)),
          (y = Math.min(_, l + u - g)));
      } else {
        let e = Math.round(g * Om);
        (Object.assign(o.style, { left: `0px`, width: `100%`, height: `${g + e * 2}px`, top: `${-e}px` }),
          (v = _),
          (y = _));
      }
      ((o.dataset.up = v), (o.dataset.down = y));
    }));
}
function zm(e, t) {
  let { root: n, items: r, closing: i } = Lm(e, t),
    a = { ...t, root: n, items: r, closing: i };
  return (
    Rm(a),
    Js(() => {
      (Rm(a), J.refresh());
    }),
    r.forEach(({ frame: e, picture: t }) => {
      let n = { at: jm },
        r = () => {
          ((e.style.clipPath = `inset(${n.at}% ${n.at}% ${n.at}% ${n.at}%)`), (e.dataset.open = n.at));
        };
      (r(),
        U.to(n, {
          at: 0,
          duration: Mm,
          ease: Nm,
          onUpdate: r,
          scrollTrigger: { trigger: e, start: Pm, once: !0 },
        }));
      let i = Number(t.dataset.up),
        a = Number(t.dataset.down);
      i + a < 1 ||
        U.fromTo(
          t,
          { y: i },
          {
            y: -a,
            ease: `none`,
            scrollTrigger: { trigger: e, start: `top bottom`, end: `bottom top`, scrub: Am },
          },
        );
    }),
    { root: n, items: r }
  );
}
function Bm(e) {
  return zm(e, Fm.one);
}
function Vm(e) {
  return zm(e, Fm.two);
}
function Hm(e) {
  return zm(e, Fm.three);
}
var Um = null;
function Wm() {
  let e = [1, 2, 3, 4].flatMap((e) => [
    [om.COLUMN[e], 0],
    [om.RIGHT[e], -1],
  ]);
  [...Um.children].forEach((t, n) => {
    let [r, i] = e[n];
    t.style.left = `${Math.round(r * Y.scale) + i}px`;
  });
}
function Gm(e, { from: t, until: n }) {
  ((Um = document.createElement(`div`)), (Um.className = `grid-lines`));
  for (let e = 0; e < 8; e++) Um.appendChild(document.createElement(`i`));
  (e.prepend(Um),
    Wm(),
    Js(() => {
      (Wm(), J.refresh());
    }));
  let r = (e) => Um.classList.toggle(`is-on`, e.scroll() >= e.start);
  return (
    J.create({ trigger: t, start: `top top`, end: `max`, onToggle: r, onUpdate: r, onRefresh: r }),
    U.to(Um, {
      opacity: 0,
      ease: `none`,
      scrollTrigger: { trigger: n, start: `bottom bottom`, end: `bottom top`, scrub: !0 },
    }),
    Um
  );
}
var Km = 20,
  qm = 320,
  Jm = 10,
  Ym = 20,
  Xm = 10,
  Zm = 90,
  Qm = 90,
  $m = 12,
  eh = 0.3,
  th = [`Set Up Columns`, `Choose Gutter`, `Add Margin`],
  nh = [
    [`4-Column`, `Grid`],
    [`10 px`, `Gutter`],
    [`20 px`, `Margin`],
  ],
  rh = 1.6,
  ih = 1.6,
  ah = 1.15,
  oh = 4.35,
  sh = { one: [0, rh / oh], two: [rh / oh, 3.2 / oh], three: [3.2 / oh, 1] },
  ch = { window: [0, 0.12], stagger: 0, grow: [0.06, 1], growStagger: 0.07 },
  lh = [0.16, 0.61],
  uh = 0.05,
  dh = [0.43, 0.7],
  fh = [0.49, 0.85],
  ph = 0.05,
  mh = [0, 0.26],
  hh = [0.62, 0.88],
  gh = 0.06,
  _h = [0.06, 0.26],
  vh = [0.24, 0.54],
  yh = [0.06, 0.26],
  bh = [0.24, 0.54],
  xh = 20,
  Sh = `power1.inOut`,
  Ch = `power2.inOut`,
  wh = `power2.inOut`,
  Th = `power3.out`,
  Eh = `power2.in`,
  Dh = `power2.inOut`,
  Oh = [0.2, 0.55],
  kh = 7,
  Ah = 0.5,
  jh = 10,
  Mh = 0.3,
  Nh = 0.7,
  Ph = `power2.inOut`,
  Q = null,
  Fh = (e) => Math.round(e * Y.scale),
  Ih = null;
function Lh() {
  if (!Ih) {
    let e = getComputedStyle(document.documentElement);
    Ih = {
      ink: e.getPropertyValue(`--color-ink`).trim() || `#000000`,
      ground: e.getPropertyValue(`--color-ground`).trim() || `#dedfd9`,
    };
  }
  return Ih;
}
var Rh = (e, t) => U.utils.clamp(0, 1, (t - e[0]) / (e[1] - e[0]));
function zh(e) {
  let t = document.createElement(`section`);
  t.className = `story`;
  let n = document.createElement(`div`);
  n.className = `story__stage`;
  let r = Array.from({ length: 4 }, () => {
      let e = document.createElement(`i`);
      e.className = `story__col`;
      let t = document.createElement(`i`);
      return ((t.className = `story__fill`), e.appendChild(t), n.appendChild(e), { col: e, fill: t });
    }),
    i = (e) => {
      let t = document.createElement(`i`);
      return ((t.className = `story__band story__band--${e}`), n.appendChild(t), t);
    },
    a = Array.from({ length: 3 }, () => i(`gutter`)),
    o = Array.from({ length: 2 }, () => i(`margin`)),
    s = (e) => {
      let t = document.createElement(`span`);
      t.className = `story__num`;
      let r = document.createElement(`i`);
      return ((r.textContent = e), t.appendChild(r), n.appendChild(t), { mask: t, inner: r });
    },
    c = [0, 1, 2, 3].map((e) => s(String(e + 1).padStart(2, `0`))),
    l = [0, 1, 2].map(() => s(String(Jm))),
    u = [0, 1].map(() => {
      let e = s(String(xh));
      return (e.mask.classList.add(`story__num--edge`), e);
    }),
    d = document.createElement(`div`);
  d.className = `story__steps`;
  let f = document.createElement(`i`);
  ((f.className = `story__dot`), d.appendChild(f));
  let p = th.map((e) => {
    let t = document.createElement(`span`);
    t.className = `story__step`;
    let n = document.createElement(`i`);
    return ((n.textContent = e), t.appendChild(n), d.appendChild(t), { line: t, inner: n });
  });
  n.appendChild(d);
  let m = (e, t) => {
      let r = document.createElement(`h2`);
      r.className = `story__caption story__caption--${t}`;
      let i = [...e].map((e) => {
        let t = document.createElement(`span`);
        t.className = `story__mask`;
        let n = document.createElement(`i`);
        return ((n.textContent = e === ` ` ? `\xA0` : e), t.appendChild(n), r.appendChild(t), n);
      });
      return (n.appendChild(r), { el: r, letters: i });
    },
    h = nh.map(([e, t]) => {
      let n = m(e, `left`),
        r = m(t, `right`);
      return { left: n, right: r, letters: [...n.letters, ...r.letters] };
    });
  (t.appendChild(n),
    e.appendChild(t),
    (Q = {
      section: t,
      stage: n,
      columns: r,
      gutters: a,
      margins: o,
      numbers: c,
      gutterNumbers: l,
      marginNumbers: u,
      steps: d,
      dot: f,
      stepLines: p,
      captions: h,
    }));
}
function Bh() {
  let e = (e) => Math.round(e * Y.scale),
    t = [0, 1, 2, 3].map((t) => e(110 + t * 330)),
    n = [0, 1, 2, 3].map((t) => e(110 + t * 330 + qm)),
    r = 1310;
  return {
    left: t,
    right: n,
    frameLeft: e(Zm),
    frameRight: e(1440),
    together: [0, 1, 2, 3].map((t) => e(110 + (t * r) / 4)),
    togetherEnd: [0, 1, 2, 3].map((t) => e(110 + ((t + 1) * r) / 4)),
  };
}
function Vh() {
  let e = Bh(),
    t = Y.height;
  ((Q.section.style.height = `${Math.round(t * 5.35)}px`), (Q.stage.style.height = `${t}px`));
  let n = Fh($m) * 1.2,
    r = Math.ceil(n);
  ((Q.lineBox = r),
    (Q.pitch = n),
    [...Q.numbers, ...Q.gutterNumbers, ...Q.marginNumbers].forEach(({ mask: e }) => {
      ((e.style.top = `${Math.round(t / 2)}px`), (e.style.height = `${r}px`));
    }),
    Object.assign(Q.steps.style, { left: `${e.left[2]}px`, top: `${Fh(Ym)}px` }),
    Object.assign(Q.dot.style, { width: `${Fh(kh)}px`, height: `${Fh(kh)}px` }),
    Q.stage.style.setProperty(`--caption-size`, `${Fh(Qm)}px`),
    Q.stage.style.setProperty(`--small-size`, `${Fh($m)}px`),
    Q.stage.style.setProperty(`--edge`, `${Fh(18)}px`),
    Q.stage.style.setProperty(`--logo-edge`, `${Fh(Zm) + Fh(18)}px`));
  let i = Math.ceil(Fh(Qm) * 1.2);
  Q.stage.querySelectorAll(`.story__mask`).forEach((e) => {
    e.style.height = `${i}px`;
  });
  let a = Q.stage.querySelector(`.story__mask i`);
  if (a) {
    let e = (Vh.canvas ??= document.createElement(`canvas`).getContext(`2d`));
    e.font = getComputedStyle(a).font;
    let t = e.measureText(`GRIDCOLUMN`),
      n =
        (i - (t.fontBoundingBoxAscent + t.fontBoundingBoxDescent)) / 2 +
        t.fontBoundingBoxAscent +
        t.actualBoundingBoxDescent,
      o = Math.round(Fh(Xm) - (i - n));
    Q.captions.forEach(({ left: e, right: t }) => {
      ((e.el.style.bottom = `${o}px`), (t.el.style.bottom = `${o}px`));
    });
    let s = (Vh.canvasSmall ??= document.createElement(`canvas`).getContext(`2d`));
    s.font = getComputedStyle(Q.stepLines[0].inner).font;
    let c = s.measureText(`Set Up Columns`),
      l =
        (r - (c.fontBoundingBoxAscent + c.fontBoundingBoxDescent)) / 2 +
        c.fontBoundingBoxAscent -
        c.actualBoundingBoxAscent;
    Q.steps.style.top = `${Math.round(Fh(Xm) - l)}px`;
    let u = (r - (c.fontBoundingBoxAscent + c.fontBoundingBoxDescent)) / 2 + c.fontBoundingBoxAscent,
      d = s.measureText(`H`).actualBoundingBoxAscent;
    Q.dot.style.top = `${u - d / 2 - Fh(kh) / 2 + Ah}px`;
  }
}
function Hh(e, t, n) {
  let r = Bh(),
    i = Fh(Km),
    a = Math.max(0, Q.stage.getBoundingClientRect().top),
    o = Y.height - a;
  r.left.forEach((a, s) => {
    let c = Math.round(i + (o - i) * t[s]),
      l = e[s],
      u = Math.round(r.together[s] + (r.left[s] - r.together[s]) * l),
      d = Math.round(r.togetherEnd[s] + (r.right[s] - r.togetherEnd[s]) * l),
      { col: f, fill: p } = Q.columns[s];
    ((p.style.background = n),
      (f.style.left = `${u}px`),
      (f.style.width = `${d - u}px`),
      (f.style.top = `0px`),
      (f.style.height = `${c}px`));
  });
}
function Uh(e) {
  let t = e.scroll(),
    n = t >= e.start && t < e.end,
    r = t >= e.end;
  (Q.stage.classList.toggle(`is-held`, n), Q.stage.classList.toggle(`is-done`, r));
}
function Wh(e) {
  let t = ch.window[1] - ch.window[0] - 3 * ch.stagger,
    n = Q.columns.map((n, r) => {
      let i = ch.window[0] + r * ch.stagger;
      return U.parseEase(Sh)(U.utils.clamp(0, 1, (e - i) / t));
    }),
    r = ch.growStagger ?? 0,
    i = Q.columns.map((t, n) => U.parseEase(Ch)(Rh([ch.grow[0] + n * r, ch.grow[1]], e))),
    { ink: a, ground: o } = Lh();
  Hh(n, i, U.utils.interpolate(a, o, U.parseEase(`power1.inOut`)(Rh(Oh, e))));
}
var Gh = { at: 0 },
  Kh = 0;
function qh() {
  let e = Gh.at;
  (Q.stepLines.forEach(({ line: t, inner: n }, r) => {
    let i = U.utils.clamp(0, 1, 1 - Math.abs(r - e));
    ((t.style.opacity = `${eh + 0.7 * i}`), U.set(n, { x: Fh(jh) * i }));
  }),
    U.set(Q.dot, { y: e * Q.pitch }));
}
function Jh(e) {
  Kh !== e &&
    ((Kh = e), U.to(Gh, { at: e, duration: Nh, ease: Ph, overwrite: !0, onUpdate: qh, onComplete: qh }));
}
function Yh(e, t, n) {
  let r = (e, t) => U.utils.clamp(0, 1, (e - t) / (1 - t));
  e.forEach((i, a) => {
    let o = (a * ph) / (e.length * ph + 1),
      s = U.parseEase(Th)(r(t, o)),
      c = U.parseEase(Eh)(r(n, o));
    U.set(i, { yPercent: (1 - s) * 100 - c * 100 });
  });
}
function Xh(e) {
  let t = Bh(),
    n = Y.height,
    r = Rh(sh.one, e),
    i = Rh(sh.two, e),
    a = Rh(sh.three, e) * (ah / ih);
  Hh([1, 1, 1, 1], [1, 1, 1, 1], Lh().ground);
  let o = Q.columns.map(({ fill: e }, t) => {
    let n = U.utils.clamp(0, 1, (r - (lh[0] + t * uh)) / (lh[1] - lh[0] - 3 * uh)),
      i = U.parseEase(wh)(n);
    return ((e.style.clipPath = `inset(0 0 0 ${i * 100}%)`), i);
  });
  Q.steps.style.opacity = `${U.parseEase(Th)(Rh(dh, r))}`;
  let s = (e, t, r, i = !0) => {
    e.forEach((e, a) => {
      let o = a * gh,
        s = U.parseEase(Dh)(Rh([mh[0] + o, mh[1]], t)),
        c = i ? U.parseEase(Dh)(Rh([hh[0] + o, hh[1]], t)) : 0,
        l = Math.round(n * c),
        u = Math.round(n * s),
        [d, f] = r(a);
      ((e.style.left = `${d}px`),
        (e.style.width = `${f - d}px`),
        (e.style.top = `${l}px`),
        (e.style.height = `${Math.max(0, u - l)}px`));
    });
  };
  (s(Q.gutters, i, (e) => [t.right[e], t.left[e + 1]]),
    s(Q.margins, a, (e) => (e === 0 ? [t.frameLeft, t.left[0]] : [t.right[3], t.frameRight]), !1));
  let c = Rh(yh, i);
  Q.numbers.forEach(({ mask: e, inner: n }, r) => {
    ((e.style.left = `${Math.round((t.left[r] + t.right[r]) / 2)}px`),
      (e.style.opacity = `${eh * o[r]}`),
      U.set(n, { yPercent: -U.parseEase(Eh)(c) * 100 }));
  });
  let l = U.parseEase(Th)(Rh(bh, i)),
    u = U.parseEase(Eh)(Rh(yh, a));
  Q.gutterNumbers.forEach(({ mask: e, inner: n }, r) => {
    ((e.style.left = `${Math.round((t.right[r] + t.left[r + 1]) / 2)}px`),
      (e.style.opacity = `${eh}`),
      U.set(n, { yPercent: (1 - l) * 100 - u * 100 }));
  });
  let d = U.parseEase(Th)(Rh(bh, a));
  (Q.marginNumbers.forEach(({ mask: e, inner: n }, r) => {
    (r === 0
      ? ((e.style.left = `auto`), (e.style.right = `${Y.width - (t.left[0] + 1)}px`))
      : (e.style.left = `${t.right[3] - 1}px`),
      (e.style.opacity = `${eh}`),
      U.set(n, { yPercent: (1 - d) * 100 }));
  }),
    Jh(a >= Mh ? 2 : +(i >= Mh)),
    Yh(Q.captions[0].letters, Rh(fh, r), Rh(_h, i)),
    Yh(Q.captions[1].letters, Rh(vh, i), Rh(_h, a)),
    Yh(Q.captions[2].letters, Rh(vh, a), 0));
}
function Zh(e) {
  (zh(e),
    Vh(),
    Xh(0),
    Wh(0),
    qh(),
    Js(() => {
      (Vh(), J.refresh());
    }));
  let t = J.create({
      trigger: Q.section,
      start: () => `top 80%`,
      end: `top top`,
      scrub: !0,
      invalidateOnRefresh: !0,
      onUpdate: (e) => Wh(e.progress),
    }),
    n = J.create({
      trigger: Q.section,
      start: `top top`,
      end: () => `+=${Math.round(Y.height * oh)}`,
      scrub: 0.6,
      invalidateOnRefresh: !0,
      onToggle: Uh,
      onRefresh: Uh,
      onUpdate: (e) => {
        (Uh(e), Xh(e.progress));
      },
    });
  return (J.addEventListener(`scrollEnd`, () => Uh(n)), { opening: t, telling: n });
}
var Qh = 765,
  $h = 20,
  eg = `GRIDS`,
  tg = `ARE`,
  ng = `JUST`,
  rg = `TOOLS`,
  ig = `POWERFUL`,
  ag = 1,
  og = 100,
  sg = 30,
  cg = 80,
  lg = 80,
  ug = 659,
  dg = 21,
  fg = 14,
  pg = 266,
  mg = [
    { x: 0, rule: 1, say: `...but` },
    { x: 297, rule: 10, say: `these tools` },
    { right: 0, rule: 19, say: `are...` },
  ],
  hg = 2,
  gg = 326,
  _g = 378,
  vg = -0.06,
  yg = 266,
  bg = 10,
  xg = 10,
  Sg = 40,
  Cg = 40,
  wg = 1,
  Tg = 1.15,
  Eg = 7.95,
  Dg = { one: [0, Tg / Eg], two: [(Tg / Eg) * 0.65, 2.95 / Eg] },
  Og = [0.516, 1],
  kg = 0.1,
  Ag = 0.16,
  jg = `none`,
  Mg = [0, 0.243],
  Ng = `power1.inOut`,
  Pg = [0, 0.65],
  Fg = `sine.inOut`,
  Ig = 0.19,
  Lg = 0.43,
  Rg = 0.06,
  zg = 110,
  Bg = 1470,
  Vg = 0.42,
  Hg = 640,
  Ug = 1350,
  Wg = [85, 92, 88],
  Gg = 0.07,
  Kg = 30,
  qg = 900,
  Jg = 140,
  Yg = 0.3,
  Xg = 0.04,
  Zg = [
    { vx: -140, vy: 560, spin: -40, at: 3.2 },
    { vx: -90, vy: 640, spin: 34, at: 2.2 },
    { vx: -40, vy: 700, spin: -28, at: 1.2 },
    { vx: 60, vy: 780, spin: 38, at: 0 },
    { vx: 120, vy: 860, spin: -46, at: 0 },
  ],
  Qg = 30,
  $g = 200,
  e_ = 0.06,
  t_ = 0.05,
  n_ = 90,
  r_ = 180,
  i_ = 0.06,
  a_ = 0.12,
  o_ = 0.8,
  s_ = 430,
  c_ = 520,
  l_ = 80,
  u_ = 1,
  d_ = 1440,
  f_ = 1.6,
  p_ = [
    { vx: -760, vy: 200, spin: -95, at: 2 },
    { vx: -900, vy: -1250, spin: -58, at: 1 },
    { vx: -80, vy: 240, spin: 36, at: 0 },
    { vx: 930, vy: -1200, spin: 72, at: 1 },
    { vx: 810, vy: 160, spin: 120, at: 2 },
  ],
  m_ = (e) => Math.round(e * Y.scale),
  h_ = (e, t) => U.utils.clamp(0, 1, (t - e[0]) / (e[1] - e[0])),
  g_ = (e, t) => U.parseEase(e)(t),
  __ = (e, t, n) => e + (t - e) * n,
  $ = null;
function v_(e) {
  let t = document.createElement(`section`);
  t.className = `interlude`;
  let n = document.createElement(`div`);
  n.className = `interlude__stage`;
  let r = (e, t) => {
      let n = document.createElement(`div`);
      return (
        (n.className = t),
        {
          root: n,
          letters: [...e].map((e) => {
            let t = document.createElement(`span`);
            t.className = `interlude__letter`;
            let r = document.createElement(`i`);
            return ((r.textContent = e), t.appendChild(r), n.appendChild(t), { glyph: e, flight: t, ink: r });
          }),
        }
      );
    },
    i = r(eg, `interlude__word`),
    a = r(tg, `interlude__word interlude__word--are`),
    o = r(ng, `interlude__word interlude__word--are`),
    s = r(rg, `interlude__word interlude__word--are`),
    c = r(ig, `interlude__word interlude__word--are`),
    l = document.createElement(`i`);
  l.className = `interlude__rule`;
  let u = document.createElement(`div`);
  u.className = `interlude__band`;
  for (let e = 0; e < dg; e++) u.appendChild(document.createElement(`i`));
  mg.forEach(({ say: e }) => {
    let t = document.createElement(`span`);
    ((t.textContent = e), u.appendChild(t));
  });
  let d = i.root,
    f = i.letters,
    p = document.createElement(`i`);
  ((p.className = `interlude__block`),
    n.append(d, a.root, o.root, s.root, c.root, l, u, p),
    t.appendChild(n),
    e.appendChild(t),
    ($ = {
      section: t,
      stage: n,
      word: d,
      letters: f,
      block: p,
      rule: l,
      are: a.root,
      areLetters: a.letters,
      just: o.root,
      justLetters: o.letters,
      tools: s.root,
      toolsLetters: s.letters,
      power: c.root,
      powerLetters: c.letters,
      band: u,
    }));
}
function y_(e, t, n) {
  let r = (y_.ctx ??= document.createElement(`canvas`).getContext(`2d`));
  r.font = getComputedStyle(e[0].ink).font;
  let i = 0,
    a = e.map(({ glyph: e }) => {
      let t = i;
      return ((i += r.measureText(e).width + n), t);
    }),
    o = e.map(({ glyph: e }, t) => a[t] - r.measureText(e).actualBoundingBoxLeft),
    s = r.measureText(e[0].glyph),
    c = r.measureText(e[e.length - 1].glyph),
    l = a[0] - s.actualBoundingBoxLeft,
    u = a[a.length - 1] + c.actualBoundingBoxRight,
    d = r.measureText(`H`);
  return {
    pens: a,
    inks: o,
    inkLeft: l,
    inkRight: u,
    baseline: (t - (d.fontBoundingBoxAscent + d.fontBoundingBoxDescent)) / 2 + d.fontBoundingBoxAscent,
  };
}
var b_ = (e) => Math.round((Qh + e) * Y.scale) - Math.round((Qh - e) * Y.scale);
function x_() {
  let e = Y.height,
    t = _g * Y.scale,
    n = m_(xg);
  (($.stage.style.height = `${e}px`), $.stage.style.setProperty(`--size`, `${t}px`));
  let r = m_(306),
    i = m_(Cg);
  (Object.assign($.word.style, { top: `${e - r}px`, height: `${r + i}px` }), ($.box = r + i));
  let { pens: a, inkLeft: o, inkRight: s, baseline: c } = y_($.letters, t, vg * t),
    l = Math.round(Qh * Y.scale - (o + s) / 2),
    u = Math.round(r - n - c);
  $.letters.forEach(({ flight: e }, t) => {
    Object.assign(e.style, { left: `${Math.round(l + a[t])}px`, top: `${u}px` });
  });
  let d = y_($.areLetters, t, vg * t);
  (Object.assign($.are.style, { top: `${e - r}px`, height: `${r}px` }),
    ($.areInk = d.inks.map((e) => (e - d.inkLeft) / Y.scale)),
    $.areLetters.forEach(({ flight: e }, t) => {
      Object.assign(e.style, {
        left: `${Math.round(Bg * Y.scale - d.inkLeft + d.pens[t])}px`,
        top: `${u}px`,
      });
    }));
  let f = (d.inkRight - d.inkLeft) / Y.scale;
  $.ruleAt = f + og;
  let p = $.ruleAt + yg + sg,
    m = (n, i, a) => {
      let o = y_(n, t, vg * t);
      return (
        Object.assign(i.style, { top: `${e - r}px`, height: `${r}px` }),
        n.forEach(({ flight: e }, t) => {
          Object.assign(e.style, {
            left: `${Math.round((Bg + a) * Y.scale - o.inkLeft + o.pens[t])}px`,
            top: `${u}px`,
          });
        }),
        { wide: (o.inkRight - o.inkLeft) / Y.scale, inks: o.inks.map((e) => (e - o.inkLeft) / Y.scale) }
      );
    },
    h = p + m($.justLetters, $.just, p).wide + cg,
    g = h + m($.toolsLetters, $.tools, h).wide + lg,
    _ = Math.round((Bg + g) * Y.scale);
  (Object.assign($.band.style, {
    left: `${_}px`,
    top: `${e - n - m_(pg)}px`,
    width: `${Math.round((Bg + g + ug) * Y.scale) - _}px`,
    height: `${m_(280)}px`,
  }),
    $.band.querySelectorAll(`i`).forEach((e, t) => {
      e.style.top = `${m_(t * fg)}px`;
    }));
  let v = $.band.querySelectorAll(`span`);
  if (v.length) {
    let e = (y_.ctx ??= document.createElement(`canvas`).getContext(`2d`)),
      t = getComputedStyle(v[0]);
    e.font = t.font;
    let n = e.measureText(`H`),
      r =
        (parseFloat(t.lineHeight) - (n.fontBoundingBoxAscent + n.fontBoundingBoxDescent)) / 2 +
        n.fontBoundingBoxAscent;
    v.forEach((e, t) => {
      let { x: n, right: i, rule: a } = mg[t];
      Object.assign(e.style, {
        left: i === void 0 ? `${m_(n)}px` : `auto`,
        right: i === void 0 ? `auto` : `${m_(i)}px`,
        top: `${Math.round(m_(a * fg - hg) - r)}px`,
      });
    });
  }
  (($.powerAt = g + ug + gg),
    ($.powerInk = m($.powerLetters, $.power, $.powerAt).inks),
    ($.landAt = g - Kg - yg),
    ($.restAt = g + ug + Kg),
    ($.bandTop = m_(pg)));
  let y = Math.round((Bg + $.ruleAt) * Y.scale);
  (($.ruleFoot = e - n),
    Object.assign($.rule.style, {
      left: `${y}px`,
      width: `${Math.round((Bg + $.ruleAt + yg) * Y.scale) - y}px`,
    }));
  let b = b_(yg / 2);
  (($.side = b),
    ($.line = m_($h)),
    ($.floor = e - n),
    ($.capTop = $.floor - b),
    ($.pin = Math.max(n, Math.min(m_(bg), $.capTop - m_(Sg) - b))),
    ($.waitBottom = $.pin + b),
    ($.section.style.height = `${Math.round(e * 8.95) - $.pin}px`),
    ($.catchFrom = e * wg),
    ($.contact = Pg[1]));
  let x = $.floor - $.waitBottom;
  for (let e = 0; e <= 400; e++) {
    let t = __(Pg[0], Pg[1], e / 400);
    if ($.waitBottom + x * g_(Fg, h_(Pg, t)) >= $.capTop) {
      $.contact = t;
      break;
    }
  }
  (($.throwSpan = U.utils.clamp(Ig, Lg, 1 - $.contact - 2 * Rg)),
    ($.spellTo = Math.max(0.16, $.contact - kg)),
    ($.blockLanded = Qh - yg / 2),
    ($.pickUp = 928),
    ($.wallRight = 376),
    ($.areSpan = Bg - (zg - $.ruleAt)),
    ($.landTwo = (Bg + $.landAt - qg) / $.areSpan));
  let S = $.floor + m_(Jg),
    C = m_(yg);
  (($.riseTwo = (Bg + $.landAt - $g) / $.areSpan), ($.stopTwo = (Bg + $.restAt - zg) / $.areSpan));
  let w = 1044,
    T = $.powerInk[$.powerInk.length - 1] - $.powerInk[0];
  (($.growTwo = Math.max($.stopTwo + i_, (Bg + $.powerAt + $.powerInk[0] - zg - yg) / $.areSpan)),
    ($.pushFor = Math.max(0.2, (T - o_ * w) / ($.areSpan * o_))),
    ($.powerHit = $.powerInk.map(
      (e) => (Bg + $.powerAt + e - zg - yg + (w * $.growTwo) / $.pushFor) / (w / $.pushFor + $.areSpan),
    )),
    ($.dropTwo = (Bg + $.restAt - 400) / $.areSpan),
    ($.touchTwo = $.landTwo));
  for (let e = 500; e >= 250; e--) {
    let t = e / 500;
    if (S * Math.sin(t * Math.PI) >= C + m_(Qg)) {
      $.touchTwo = 1 + t * ($.landTwo - 1);
      break;
    }
  }
  $.areStruck = $.areInk.map((e) => (Bg - ($.wallRight - e)) / $.areSpan);
  let E = (1 - Og[0]) * ($.catchFrom - $.pin),
    D = $.spellTo * e * Tg;
  $.spellLead = E / Math.max(1, E + D);
}
function S_(e) {
  let t = Ag,
    n = 1 - t * ($.letters.length - 1);
  ($.letters.forEach(({ ink: r }, i) => {
    let a = g_(jg, U.utils.clamp(0, 1, (e - i * t) / n));
    r.style.transform = `translateY(${(1 - a) * $.box}px)`;
  }),
    $.word.classList.toggle(`is-open`, e >= 1));
}
function C_(e, t, n, r = 0, i = 0, a = 0, o = 0) {
  let s = Math.round((Qh - e) * Y.scale),
    c = Math.round((Qh + e) * Y.scale);
  (Object.assign($.block.style, {
    left: `${s}px`,
    top: `${Math.round(n)}px`,
    width: `${c - s}px`,
    height: `${Math.round(t)}px`,
  }),
    ($.block.style.transform = `translate(${m_(i) + a}px, ${r}px) rotate(${o.toFixed(2)}deg)`));
}
function w_(e) {
  let t = __($.catchFrom, $.pin, e),
    n = $.stage.classList.contains(`is-held`) ? 0 : t;
  (C_(655, $.line, t - n),
    ($.word.style.transform = `translateY(${-n}px)`),
    S_($.spellLead * h_(Og, e)),
    $.letters.forEach(({ flight: e }) => {
      e.style.transform = `translate(0px, 0px) rotate(0deg)`;
    }),
    E_(0, Bg, 0));
}
function T_(e) {
  let t = h_(Dg.one, e),
    n = Math.max(0, (e - Dg.two[0]) / (Dg.two[1] - Dg.two[0])),
    r = g_(Ng, h_(Mg, t)),
    i = g_(Fg, h_(Pg, t)),
    a = $.stage.classList,
    o = a.contains(`is-held`) || a.contains(`is-done`) ? 0 : $.pin,
    s = Bg - $.areSpan * n,
    c = Math.sin(U.utils.clamp(0, 1, (n - 1) / Gg) * Math.PI),
    l = U.utils.clamp(0, 1, (n - 1) / ($.landTwo - 1)),
    u = Math.max(zg, Math.min($.blockLanded, $.blockLanded - ($.pickUp - s))),
    d = h_([$.riseTwo, $.riseTwo + e_], n),
    f = h_([$.dropTwo, $.dropTwo + t_], n),
    p =
      n <= 1
        ? u
        : n < $.landTwo
          ? __(zg, qg, l)
          : n < $.riseTwo
            ? s + $.landAt
            : n < $.dropTwo
              ? __($g, 400, h_([$.riseTwo, $.dropTwo], n))
              : Math.max(zg, s + $.restAt),
    m = $.bandTop * (d - f);
  h_([$.stopTwo, $.stopTwo + i_], n);
  let h = h_([$.growTwo, $.growTwo + $.pushFor], n),
    g = h_([$.growTwo + $.pushFor, $.growTwo + $.pushFor + a_], n),
    _ = __(yg, 1310, h),
    v = __($.side, $.line, g),
    y = p + _,
    b = ($.floor + m_(Jg)) * Math.sin(l * Math.PI),
    x = n >= $.stopTwo,
    S = x ? v : __($.line, $.side, r);
  (C_(
    x ? _ / 2 : __(655, yg / 2, r),
    S,
    $.pin - o,
    x ? $.floor - $.pin - S : ($.floor - $.waitBottom) * i - b - m,
    x ? p + _ / 2 - Qh : p - $.blockLanded,
    0,
    r_ * l + n_ * (d + f),
  ),
    $.powerLetters.forEach(({ flight: e }, t) => {
      let r = s + $.powerAt + $.powerInk[t],
        i = Math.max(0, (y - r) / s_),
        a = i > 0 ? $.areSpan * (n - $.powerHit[t]) : 0;
      e.style.transform = `translate(${((a + c_ * i) * Y.scale).toFixed(2)}px, ${(-1150 * i * Y.scale).toFixed(2)}px) rotate(${(l_ * i).toFixed(2)}deg)`;
    }),
    $.toolsLetters.forEach(({ flight: e }, t) => {
      let r = Zg[t] ?? Zg[Zg.length - 1],
        i = $.touchTwo + r.at * Xg,
        a = Math.max(0, (n - i) / Yg),
        o = r.vx * (1 - (1 - Math.min(1, a)) ** f_),
        s = r.vy * a + d_ * a * a * 0.5;
      e.style.transform = `translate(${(o * Y.scale).toFixed(2)}px, ${(s * Y.scale).toFixed(2)}px) rotate(${(r.spin * a).toFixed(2)}deg)`;
    }),
    ($.word.style.transform = `translateY(${-o}px)`),
    S_($.spellLead + (1 - $.spellLead) * h_([0, $.spellTo], t)),
    $.letters.forEach(({ flight: e }, n) => {
      let r = p_[n] ?? p_[p_.length - 1],
        i = $.contact + r.at * Rg,
        a = h_([i, i + $.throwSpan], t),
        o = r.vx * (1 - (1 - a) ** f_),
        s = r.vy * a + d_ * a * a * 0.5,
        c = (o * Y.scale).toFixed(2),
        l = (s * Y.scale).toFixed(2);
      e.style.transform = `translate(${c}px, ${l}px) rotate(${(r.spin * a).toFixed(2)}deg)`;
    }),
    E_(n, s, c));
}
function E_(e, t, n = 0) {
  $.areLetters.forEach(({ flight: n }, r) => {
    let i = Math.max(0, (e - $.areStruck[r]) / Vg),
      a = i > 0 ? Bg - $.areSpan * $.areStruck[r] : t,
      o = Hg * i,
      s = Ug * i,
      c = (a - Bg + o) * Y.scale,
      l = -s * Y.scale;
    n.style.transform = `translate(${c.toFixed(2)}px, ${l.toFixed(2)}px) rotate(${(Wg[r] * i ** u_).toFixed(2)}deg)`;
  });
  let r = `translateX(${((t - Bg) * Y.scale).toFixed(2)}px)`,
    i = Math.max(1, Math.round((ag + 25 * n) * Y.scale));
  (($.rule.style.height = `${i}px`),
    ($.rule.style.top = `${$.ruleFoot - i}px`),
    ($.rule.style.transform = r),
    ($.just.style.transform = r),
    ($.tools.style.transform = r),
    ($.band.style.transform = r),
    ($.power.style.transform = r));
}
function D_(e) {
  let t = e.scroll(),
    n = t >= e.start && t < e.end,
    r = t >= e.end;
  ($.stage.classList.toggle(`is-held`, n),
    $.stage.classList.toggle(`is-done`, r),
    (n || r) && T_(e.progress));
}
function O_(e) {
  (v_(e),
    x_(),
    w_(0),
    Js(() => {
      (x_(), w_(0), J.refresh());
    }));
  let t = J.create({
      trigger: $.section,
      start: () => `top 100%`,
      end: () => `top ${$.pin}px`,
      scrub: !0,
      invalidateOnRefresh: !0,
      onUpdate: (e) => w_(e.progress),
    }),
    n = J.create({
      trigger: $.section,
      start: () => `top ${$.pin}px`,
      end: () => `+=${Math.round(Y.height * Eg)}`,
      scrub: !0,
      invalidateOnRefresh: !0,
      onToggle: D_,
      onRefresh: D_,
      onUpdate: D_,
    });
  return (J.addEventListener(`scrollEnd`, () => D_(n)), { root: $.section, catching: t, holding: n });
}
var k_ = 1200,
  A_ = `(hover: none) and (pointer: coarse)`,
  j_ = 1.6,
  M_ = 1.4,
  N_ = [
    { x: 0.02, y: 0.02 },
    { x: 0.98, y: 0.02 },
    { x: 0.98, y: 0.98 },
    { x: 0.02, y: 0.98 },
  ],
  P_ = 0.7,
  F_ = [
    `Sorry, this experience is designed for desktop.`,
    { turn: !0 },
    `Meanwhile visit `,
    { word: `DES`, href: `https://des.obys.agency/grids/` },
    ` and `,
    { word: `Obys`, href: `https://obys.agency/` },
    `.`,
  ],
  I_ = () =>
    window.matchMedia(A_).matches || (document.documentElement.clientWidth || window.innerWidth) < k_,
  L_ = null,
  R_ = !1,
  z_ = null,
  B_ = { ...N_[0] };
function V_() {
  let e = document.createElement(`div`);
  e.className = `stub`;
  let t = document.createElement(`div`);
  t.className = `stub__word`;
  let n = zu.map(() => {
      let e = document.createElement(`i`);
      return (t.appendChild(e), e);
    }),
    r = document.createElement(`p`);
  ((r.className = `stub__note`),
    F_.forEach((e) => {
      if (typeof e == `string`) {
        r.appendChild(document.createTextNode(e));
        return;
      }
      if (e.turn) {
        r.appendChild(document.createElement(`br`));
        return;
      }
      let t = document.createElement(`a`);
      ((t.href = e.href),
        (t.target = `_blank`),
        (t.rel = `noreferrer`),
        (t.textContent = e.word),
        r.appendChild(t));
    }),
    e.append(t, r),
    document.body.appendChild(e),
    (L_ = { root: e, word: t, els: n }));
}
function H_() {
  let e = L_.root.getBoundingClientRect();
  Gu({ x: 0, y: 0, w: Math.round(e.width), h: Math.round(e.height) }, B_, j_, M_, !1).forEach(
    ({ index: e, x: t, y: n, w: r, h: i }) => {
      let a = L_.els[e];
      ((a.style.left = `${t}px`),
        (a.style.top = `${n}px`),
        (a.style.width = `${r}px`),
        (a.style.height = `${i}px`));
    },
  );
}
function U_() {
  let e = U.timeline({ repeat: -1 });
  return (
    [...N_.slice(1), N_[0]].forEach((t) => {
      e.to(B_, { x: t.x, y: t.y, duration: P_, ease: `none` });
    }),
    e
  );
}
function W_(e) {
  e !== R_ &&
    ((R_ = e), (z_ ||= U_()), e ? (U.ticker.add(H_), z_.play()) : (U.ticker.remove(H_), z_.pause()));
}
function G_() {
  (L_ || V_(),
    document.documentElement.classList.add(`is-stub`, `is-up`),
    (L_.root.hidden = !1),
    W_(!0),
    H_());
}
function K_() {
  L_ && (document.documentElement.classList.remove(`is-stub`), (L_.root.hidden = !0), W_(!1));
}
function q_(e, t) {
  let n = !1,
    r = () => {
      let r = I_();
      r !== n && ((n = r), r ? (G_(), e?.()) : (K_(), t?.()));
    };
  (window.addEventListener(`resize`, r, { passive: !0 }), r());
}
function J_() {
  (G_(),
    window.addEventListener(`resize`, H_, { passive: !0 }),
    window.visualViewport?.addEventListener(`resize`, H_, { passive: !0 }));
}
var Y_ = `/video/trailer.mp4`,
  X_ = 0.7,
  Z_ = `power3.inOut`,
  Q_ = 14,
  $_ = 10,
  ev = null,
  tv = !1;
function nv() {
  let e = document.createElement(`div`);
  ((e.className = `trailer`), (e.hidden = !0));
  let t = document.createElement(`video`);
  ((t.className = `trailer__film`),
    (t.src = Y_),
    (t.playsInline = !0),
    (t.preload = `none`),
    e.appendChild(t));
  let n = document.createElement(`span`);
  ((n.className = `trailer__cursor`),
    (n.hidden = !0),
    document.body.append(e, n),
    (ev = { stage: e, film: t, word: n }));
}
function rv(e) {
  U.set(ev.word, { x: e.clientX + Q_, y: e.clientY + $_ });
}
function iv(e, t) {
  ((ev.word.textContent = e), ev.word.classList.toggle(`trailer__cursor--white`, !!t));
}
function av(e) {
  ((ev.word.hidden = !e),
    e ? window.addEventListener(`pointermove`, rv) : window.removeEventListener(`pointermove`, rv));
}
function ov() {
  tv ||
    ((tv = !0),
    (ev.stage.hidden = !1),
    gc(),
    (ev.film.currentTime = 0),
    (ev.film.muted = !1),
    ev.film.play().catch(() => {}),
    iv(`(Close)`, !0),
    U.fromTo(ev.stage, { yPercent: -100, y: 0 }, { yPercent: 0, duration: X_, ease: Z_ }));
}
function sv() {
  tv &&
    ((tv = !1),
    ev.film.pause(),
    iv(`(Play)`, !1),
    U.to(ev.stage, {
      yPercent: -100,
      duration: X_,
      ease: Z_,
      onComplete: () => {
        ((ev.stage.hidden = !0), (ev.film.currentTime = 0), _c(), ev.over || av(!1));
      },
    }));
}
function cv() {
  let e = document.querySelector(`[data-trailer]`);
  return e
    ? (nv(),
      e.addEventListener(`pointerenter`, () => {
        ((ev.over = !0), !tv && (iv(`(Play)`, !1), av(!0)));
      }),
      e.addEventListener(`pointerleave`, () => {
        ((ev.over = !1), tv || av(!1));
      }),
      e.addEventListener(`click`, ov),
      ev.stage.addEventListener(`click`, (e) => {
        if (e.target === ev.film) {
          (ev.film.paused ? ev.film.play().catch(() => {}) : ev.film.pause(),
            iv(ev.film.paused ? `(Play)` : `(Pause)`, !0));
          return;
        }
        sv();
      }),
      ev.film.addEventListener(`pointerenter`, () => {
        tv && iv(ev.film.paused ? `(Play)` : `(Pause)`, !0);
      }),
      ev.film.addEventListener(`pointerleave`, () => {
        tv && iv(`(Close)`, !0);
      }),
      window.addEventListener(`keydown`, (e) => {
        e.key === `Escape` && sv();
      }),
      { stage: ev.stage })
    : null;
}
(Mp(qu),
  Od(qu),
  `scrollRestoration` in history && J.clearScrollMemory(`manual`),
  window.scrollTo(0, 0),
  Xs(),
  I_() ? J_() : lv());
function lv() {
  (hc(),
    document.fonts.ready.then(() => {
      (window.scrollTo(0, 0), mc.lenis?.scrollTo(0, { immediate: !0 }), gc());
      let e = Cd(),
        t = vf();
      (t && e.add(t.paused(!1), xd() + Yd),
        document.documentElement.classList.add(`is-up`),
        performance.mark?.(`grids:up`));
      let n = document.querySelector(`.page`);
      Bm(n);
      let r = Zh(n),
        i = Vm(n);
      (O_(n),
        Hm(n),
        up(n),
        kp(n),
        J.refresh(),
        Iu(),
        cv(),
        Gm(n, { from: r.telling.trigger, until: i.root }),
        e.then(() => {
          (Qp(), _c(), q_(gc, _c));
        }));
    }));
}
