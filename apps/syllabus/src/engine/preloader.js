import { gsap } from "gsap";
import { bendY, fitLetter, letterSpans, modulesByLetter } from "./logo.js";
import { onResize, viewport } from "./viewport.js";

export const preloader = {
  groundPass: (e) => groundPass(e),
  groundStartsAt: () => groundStartsAt(),
  initPreloader: () => initPreloader(),
  logoParts: () => logoParts(),
};
const PRE_DESIGN_WIDTH = 1440;
const BAND_HEIGHT = 121;
const RISE_AT = 0.35;
const RISE_DURATION = 1.1;
const RISE_EASE = "power2.out";
const SETTLE_EASE = "power3.inOut";
const LENS_STOPS = [
  { x: 0.02, y: 0.02, spread: 1 },
  { x: 0.98, y: 0.02, spread: 1 },
  { x: 0.02, y: 0.98, spread: 1 },
];
const LENS_PAUSE = 0.12;
const LENS_HOP = 0.7;
const LENS_PULL = 0.28;
const SETTLE_DURATION = 1.2;
const SETTLE_EASE_2 = "power3.inOut";
const LENS_WIDTH_GAIN = 1.6;
const LENS_HEIGHT_GAIN = 1.4;
let letters = [];
let ground = null;
let bar = null;
const bandHeight = () => Math.round((viewport.width * BAND_HEIGHT) / PRE_DESIGN_WIDTH);
const fullHeight = () => viewport.height;
function buildWord(e) {
  let t = document.createElement("div");
  t.className = "preloader__word";
  letters = modulesByLetter().map(({ letter: e, modules: n }) => ({
    letter: e,
    modules: n,
    els: n.map(() => {
      let n = document.createElement("i");
      return ((n.className = "preloader__module"), (n.dataset.letter = e), t.appendChild(n), n);
    }),
    top: 0,
    bottom: 0,
  }));
  e.appendChild(t);
}
const lens = { x: 0.5, y: 0.5, spread: 0, height: 0, top: 0, on: false };
const place = (e, t) => {
  e.style.left = `${t.x}px`;
  e.style.top = `${t.y}px`;
  e.style.width = `${t.w}px`;
  e.style.height = `${t.h}px`;
};
function drawWord() {
  layoutWord();
}
function layoutWord() {
  let e = viewport.width,
    t = letterSpans,
    n = t
      .map((e) => ({ x: (e.left + e.right) / 2, y: 0.5 }))
      .map((e) => Math.hypot(e.x - lens.x, e.y - lens.y)),
    r = n.reduce((e, t) => e + t, 0) / n.length,
    i = (e, t) => Math.max(0.15, 1 + t * lens.spread * (e - r)),
    a = t.map((e, n) => (n < t.length - 1 ? t[n + 1].left - e.right : 0)),
    o = t.map((e, t) => (e.right - e.left) * i(n[t], LENS_WIDTH_GAIN)),
    s = a.map((e, t) => e * i(n[t], LENS_WIDTH_GAIN)),
    c = o.reduce((e, t) => e + t, 0) + s.reduce((e, t) => e + t, 0),
    l = [0],
    u = 0;
  o.forEach((t, n) => {
    u += (t / c) * e;
    l.push(u);
    u += (s[n] / c) * e;
    l.push(u);
  });
  let d = l.map((e) => Math.round(e)),
    f = bendY(lens.y, LENS_HEIGHT_GAIN * lens.spread);
  letters.forEach(({ modules: e, els: t, letter: n, top: r, bottom: i }, a) => {
    let o = d[a * 2],
      s = d[a * 2 + 1] - o;
    fitLetter(e, n, { x: o, y: Math.round(r), w: s, h: Math.round(i - r) }, f).forEach((e, n) =>
      place(t[n], e),
    );
  });
}
function resetWord() {
  let e = fullHeight();
  letters.forEach((t) => {
    t.top = e;
    t.bottom = e;
  });
  drawWord();
  gsap.set(ground, { y: 0 });
}
const groundMove = { at: 0, duration: 0, from: 0, to: 0 };
function groundPass(e) {
  let { duration: t, from: n, to: r } = groundMove;
  if (!t || e >= n) return 0;
  if (e <= r) return t;
  let i = (n - e) / (n - r),
    a = gsap.parseEase(SETTLE_EASE),
    o = 0,
    s = 1;
  for (let e = 0; e < 24; e += 1) {
    let e = (o + s) / 2;
    a(e) < i ? (o = e) : (s = e);
  }
  return ((o + s) / 2) * t;
}
export const groundStartsAt = () => groundMove.at;
export const logoParts = () => ({
  ground: ground,
  modules: letters.flatMap((e) => e.els.map((e) => ({ el: e }))),
});
export function initPreloader() {
  let e = document.querySelector("[data-preloader]");
  if (!e) return gsap.timeline();
  ground = e.querySelector("[data-ground]");
  bar = e.querySelector("[data-bar]");
  bar && (bar.style.display = "none");
  buildWord(e);
  resetWord();
  let t = true;
  onResize(() => {
    t ||
      (letters.forEach((e) => {
        e.top = 0;
        e.bottom = bandHeight();
      }),
      drawWord(),
      gsap.set(ground, { y: -(viewport.height - bandHeight()) }));
  });
  let n = gsap.timeline({
      onUpdate: drawWord,
      onComplete: () => {
        t = false;
      },
    }),
    r = bandHeight(),
    i = 0;
  letters.forEach((e) => {
    e.bottom = viewport.height;
  });
  letters.forEach((e, t) => {
    let r = RISE_AT + t * 0;
    n.to(e, { top: 0, duration: RISE_DURATION, ease: RISE_EASE }, r);
    i = Math.max(i, r + RISE_DURATION);
  });
  Object.assign(lens, { x: 0.5, y: 0.5, spread: 0 });
  lens.on = true;
  n.to(lens, { ...LENS_STOPS[0], duration: RISE_DURATION, ease: RISE_EASE }, RISE_AT);
  let a = i + LENS_PAUSE,
    o = { x: lens.x, y: lens.y, spread: lens.spread };
  return (
    LENS_STOPS.slice(1).forEach((e, t) => {
      let r = (e, t) => (e + t) / 2 + (0.5 - (e + t) / 2) * LENS_PULL * 2,
        i = { x: r(o.x, e.x), y: r(o.y, e.y) },
        s = LENS_HOP / 2;
      n.to(
        lens,
        {
          x: i.x,
          y: i.y,
          spread: o.spread + (e.spread - o.spread) / 2,
          duration: s,
          ease: t === 0 ? "power2.out" : "power1.in",
        },
        a,
      ).to(lens, { x: e.x, y: e.y, spread: e.spread, duration: s, ease: "power1.out" }, a + s);
      o = e;
      a += 0.84;
    }),
    n.to(lens, { x: 0.5, y: 0.5, spread: 0, duration: SETTLE_DURATION, ease: SETTLE_EASE_2 }, a),
    letters.forEach((e) => {
      n.to(e, { bottom: r, duration: SETTLE_DURATION, ease: SETTLE_EASE_2 }, a);
    }),
    n.to(ground, { y: -(viewport.height - r), duration: SETTLE_DURATION, ease: SETTLE_EASE_2 }, a),
    Object.assign(groundMove, { at: a, duration: SETTLE_DURATION, from: viewport.height, to: r }),
    n
  );
}
