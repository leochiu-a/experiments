// The modular word, on the original's grid of modules (letters 273 high, strokes of 92, 49 and 43,
// 28 apart), spelling our own word. `letter` names each letter's group of modules.
const LOGO_BOX = { width: 1382, height: 273 };
const LOGO_LETTERS = ["M", "O1", "T", "I", "O2", "N"];
export const LOGO_MODULES = [
  { letter: "M", x: 0, y: 0, w: 230, h: 43 },
  { letter: "M", x: 0, y: 0, w: 92, h: 273 },
  { letter: "M", x: 138, y: 0, w: 92, h: 273 },
  { letter: "M", x: 92, y: 43, w: 46, h: 95 },
  { letter: "O1", x: 258, y: 0, w: 230, h: 92 },
  { letter: "O1", x: 258, y: 0, w: 92, h: 273 },
  { letter: "O1", x: 445, y: 0, w: 43, h: 273 },
  { letter: "O1", x: 258, y: 181, w: 230, h: 92 },
  { letter: "T", x: 516, y: 0, w: 230, h: 92 },
  { letter: "T", x: 585, y: 92, w: 92, h: 181 },
  { letter: "I", x: 774, y: 0, w: 92, h: 273 },
  { letter: "O2", x: 894, y: 0, w: 230, h: 92 },
  { letter: "O2", x: 894, y: 0, w: 92, h: 273 },
  { letter: "O2", x: 1081, y: 0, w: 43, h: 273 },
  { letter: "O2", x: 894, y: 181, w: 230, h: 92 },
  { letter: "N", x: 1152, y: 0, w: 92, h: 273 },
  { letter: "N", x: 1290, y: 0, w: 92, h: 273 },
  { letter: "N", x: 1244, y: 43, w: 23, h: 95 },
  { letter: "N", x: 1267, y: 138, w: 23, h: 95 },
];
export function logoModules(e, t) {
  let n = e / LOGO_BOX.width,
    r = t / LOGO_BOX.height;
  return LOGO_MODULES.map((e) => {
    let t = Math.round(e.x * n),
      i = Math.round((e.x + e.w) * n),
      a = Math.round(e.y * r),
      o = Math.round((e.y + e.h) * r);
    return { x: t, y: a, w: i - t, h: o - a };
  });
}
export const letterSpans = LOGO_LETTERS.map((e) => {
  let t = LOGO_MODULES.filter((t) => t.letter === e),
    n = Math.min(...t.map((e) => e.x)),
    r = Math.max(...t.map((e) => e.x + e.w));
  return { letter: e, left: n / LOGO_BOX.width, right: r / LOGO_BOX.width };
});
export const modulesByLetter = () =>
  LOGO_LETTERS.map((e) => ({
    letter: e,
    modules: LOGO_MODULES.map((e, t) => ({ ...e, index: t })).filter((t) => t.letter === e),
  }));
export function fitLetter(e, t, n, r, i = Math.round) {
  let a = letterSpans.find((e) => e.letter === t),
    o = a.left * LOGO_BOX.width,
    s = (a.right - a.left) * LOGO_BOX.width,
    c = r ?? ((e) => e);
  return e.map((e) => {
    let t = i(n.x + ((e.x - o) / s) * n.w),
      r = i(n.x + ((e.x + e.w - o) / s) * n.w),
      a = i(n.y + c(e.y / LOGO_BOX.height) * n.h),
      l = i(n.y + c((e.y + e.h) / LOGO_BOX.height) * n.h);
    return { x: t, y: a, w: r - t, h: l - a };
  });
}
export function bendY(e, t) {
  if (!t) return (e) => e;
  let n = 1 / (1 + t),
    r = Math.min(0.999, Math.max(0.001, e));
  return (e) => (e <= r ? r * (e / r) ** n : r + (1 - r) * (1 - ((1 - e) / (1 - r)) ** n));
}
export function logoLens(e, t, n, r, i = true) {
  let a = i ? 1 : 1 / (window.devicePixelRatio || 1),
    o = (e) => Math.round(e / a) * a,
    s = letterSpans,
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
    h.push(g);
    g += (t / m) * e.w;
    h.push(g);
    g += (p[n] / m) * e.w;
  });
  let _ = h.map((t) => o(e.x + t)),
    v = bendY(t.y, r),
    y = o(e.y),
    b = o(e.y + e.h) - y,
    x = [];
  return (
    LETTER_MODULES.forEach(({ letter: e, modules: t }, n) => {
      let r = _[n * 2],
        i = _[n * 2 + 1] - r;
      fitLetter(t, e, { x: r, y, w: i, h: b }, v, o).forEach((e, n) => {
        x.push({ index: t[n].index, ...e });
      });
    }),
    x
  );
}
const LETTER_MODULES = modulesByLetter();
