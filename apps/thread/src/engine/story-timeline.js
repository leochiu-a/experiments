import { CatmullRomCurve3, Color, Vector3 } from "three";

const StoryTimeline = class {
  constructor(e, t) {
    this.keys = e;
    this.count = e.length;
    this.ranges = t;
    this.posCurve = new CatmullRomCurve3(
      e.map((e) => e.pos),
      false,
      `centripetal`,
      0.5,
    );
    this.lookCurve = new CatmullRomCurve3(
      e.map((e) => e.look),
      false,
      `centripetal`,
      0.5,
    );
    this.focusCurve = new CatmullRomCurve3(
      e.map((e) => e.focus || e.look),
      false,
      `centripetal`,
      0.5,
    );
    this.upCurve = new CatmullRomCurve3(
      e.map((e) => e.up),
      false,
      `catmullrom`,
      0.5,
    );
    let n = e.map((e) => e.L),
      r = n.slice(1).map((e, t) => e - n[t]);
    this.mL = n.map((e, t) => {
      if (t === 0) return r[0] ?? 0;
      if (t === n.length - 1) return r[t - 1];
      let i = r[t - 1],
        a = r[t];
      return i * a <= 0 ? 0 : 2 / (1 / i + 1 / a);
    });
  }
  pchipL(e, t) {
    let n = this.keys,
      r = t * t,
      i = r * t;
    return (
      (2 * i - 3 * r + 1) * n[e].L +
      (i - 2 * r + t) * this.mL[e] +
      (-2 * i + 3 * r) * n[e + 1].L +
      (i - r) * this.mL[e + 1]
    );
  }
  createState() {
    return {
      pos: new Vector3(),
      look: new Vector3(),
      focus: new Vector3(),
      up: new Vector3(0, 1, 0),
      fov: 35,
      roll: 0,
      sceneF: 0,
      flash: 0,
      flashColor: new Color(1, 1, 1),
      par: 0.5,
      letterbox: 0,
      s: 0,
      fly: 0,
      L: 0,
      back: 6,
      lift: 2,
      side: 0,
      ahead: 4,
      hover: 0.6,
      lw: 0,
      flat: 0,
      keep: 0.3,
    };
  }
  cr(e, t, n) {
    let r = this.keys,
      i = r[Math.max(0, t - 1)][e],
      a = r[t][e],
      o = r[Math.min(r.length - 1, t + 1)][e],
      s = r[Math.min(r.length - 1, t + 2)][e],
      c = n * n,
      l = c * n;
    return 0.5 * (2 * a + (-i + o) * n + (2 * i - 5 * a + 4 * o - s) * c + (-i + 3 * a - 3 * o + s) * l);
  }
  sample(e, t) {
    let n = this.count;
    e = Math.min(Math.max(e, 0), n - 1);
    let r = e / (n - 1);
    this.posCurve.getPoint(r, t.pos);
    this.lookCurve.getPoint(r, t.look);
    this.focusCurve.getPoint(r, t.focus);
    this.upCurve.getPoint(r, t.up).normalize();
    let i = Math.min(Math.floor(e), n - 2),
      a = e - i,
      o = this.keys[i],
      s = this.keys[i + 1];
    t.fov = this.cr(`fov`, i, a);
    t.roll = this.cr(`roll`, i, a);
    t.par = o.par + (s.par - o.par) * a;
    t.sceneF = o.f + (s.f - o.f) * a;
    t.flash = o.flash + (s.flash - o.flash) * a;
    t.letterbox = o.letterbox + (s.letterbox - o.letterbox) * a;
    t.flashColor.copy(o.flash >= s.flash ? o.flashColor : s.flashColor);
    t.fly = o.fly + (s.fly - o.fly) * a;
    t.L = this.pchipL(i, a);
    for (let e of CHASE_PARAMS) t[e] = this.cr(e, i, a);
    return ((t.s = e), t);
  }
  local(e, t) {
    let n = this.ranges[e];
    return n ? Math.min(1, Math.max(0, (t - n[0]) / Math.max(0.001, n[1] - n[0]))) : 0;
  }
};
const CHASE_PARAMS = [`back`, `lift`, `side`, `ahead`, `hover`, `lw`, `flat`, `keep`];
const CHASE_DEFAULTS = {
  back: 6,
  lift: 2,
  side: 0,
  ahead: 4,
  hover: 0.6,
  lw: 0,
  flat: 0,
  keep: 0.3,
};
export function buildStoryTimeline(e, t) {
  let n = [],
    r = [];
  t((e, t, i, a = {}) => {
    let o = n.length;
    if (typeof e.index == `number` && a.dwell !== false) {
      let t = r[e.index] || [o, o];
      t[0] = Math.min(t[0], o);
      t[1] = Math.max(t[1], o);
      r[e.index] = t;
    }
    return (
      n.push({
        pos: e.w(t),
        look: e.w(i),
        focus: a.focus ? e.w(a.focus) : null,
        up: a.up ? e.dir(...a.up).normalize() : new Vector3(0, 1, 0),
        fov: a.fov ?? 35,
        roll: ((a.roll ?? 0) * Math.PI) / 180,
        f: a.f ?? e.index,
        flash: a.flash ?? 0,
        flashColor: new Color(a.flashColor ?? `#ffffff`),
        par: a.par ?? 0.5,
        letterbox: a.lb ?? 0,
        fly: a.fly ?? 0,
        L: a.L ?? null,
        ...Object.fromEntries(CHASE_PARAMS.map((e) => [e, a[e] ?? CHASE_DEFAULTS[e]])),
      }),
      o
    );
  }, e);
  let i = n.find((e) => e.L !== null)?.L ?? 0;
  for (let e of n) e.L === null ? (e.L = i) : (i = e.L);
  return new StoryTimeline(n, r);
}
