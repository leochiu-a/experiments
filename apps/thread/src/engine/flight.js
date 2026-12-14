import { Vector3 } from "three";
import { smoothstep } from "./math.js";

export function createFlight(e, { samples: t = 5e3 } = {}) {
  e.arcLengthDivisions = 1e4;
  e.updateArcLengths();
  let n = e.getLength(),
    r = e.getLengths(),
    i = t,
    a = [],
    o = [],
    s = [],
    c = new Vector3(0, 1, 0),
    l = new Vector3(),
    u = null;
  for (let t = 0; t <= i; t++) {
    let n = t / i,
      r = e.getPointAt(n),
      d = e.getTangentAt(n).normalize(),
      f = u ? u.clone() : new Vector3(1, 0, 0);
    f.addScaledVector(d, -d.dot(f));
    f.lengthSq() < 1e-8 && f.set(0, 0, 1).addScaledVector(d, -d.z);
    f.normalize();
    l.copy(c).addScaledVector(d, -d.y);
    let p = l.length();
    p > 0.001 && (l.divideScalar(p), f.lerp(l, (u ? 0.045 : 1) * smoothstep(0.12, 0.55, p)).normalize());
    a.push(r);
    o.push(d);
    s.push(f);
    u = f;
  }
  let d = new Vector3(),
    f = new Vector3(),
    p = new Vector3(),
    m = (e) => ((e % n) + n) % n;
  function h(
    e,
    t = {
      pos: new Vector3(),
      T: new Vector3(),
      U: new Vector3(),
      S: new Vector3(),
    },
  ) {
    let r = (m(e) / n) * i,
      c = Math.min(i - 1, Math.floor(r)),
      l = r - c;
    return (
      t.pos.lerpVectors(a[c], a[c + 1], l),
      t.T.lerpVectors(o[c], o[c + 1], l).normalize(),
      t.U.lerpVectors(s[c], s[c + 1], l),
      t.U.addScaledVector(t.T, -t.T.dot(t.U)).normalize(),
      t.S.crossVectors(t.T, t.U).normalize(),
      t
    );
  }
  let g = (e, t = new Vector3()) => {
      let r = (m(e) / n) * i,
        o = Math.min(i - 1, Math.floor(r));
      return t.lerpVectors(a[o], a[o + 1], r - o);
    },
    _ = (e, t, n = new Vector3()) => n.subVectors(g(e + t, d), g(e - t * 0.6, f)).normalize();
  function v(e, t = 0, r = n) {
    let a = 1 / 0,
      o = t,
      s = n / i;
    for (let n = t; n <= t + r; n += s) {
      let t = g(n, p).distanceToSquared(e);
      t < a && ((a = t), (o = n));
    }
    return o;
  }
  let y = (t) => r[Math.round((t / e.points.length) * (r.length - 1))],
    b = {
      pos: new Vector3(),
      T: new Vector3(),
      U: new Vector3(),
      S: new Vector3(),
    },
    x = new Vector3(),
    S = new Vector3(),
    C = new Vector3(),
    w = new Vector3(),
    T = new Vector3(),
    E = new Vector3();
  function D(e, t, n, r = null) {
    h(e, b);
    _(e, 3.5, x);
    let i = l.copy(b.pos).addScaledVector(b.U, t.hover ?? 0.6),
      a = r || i;
    n.rider.copy(i);
    S.copy(x);
    C.copy(b.U);
    let o = t.flat ?? 0;
    if (o > 0) {
      w.set(x.x, 0, x.z);
      let e = w.length(),
        t = o * smoothstep(0.05, 0.3, e);
      t > 0 && (S.lerp(w.divideScalar(e), t).normalize(), C.lerp(c, t).normalize());
    }
    if (
      (n.pos
        .copy(i)
        .addScaledVector(S, -(t.back ?? 6))
        .addScaledVector(C, t.lift ?? 2)
        .addScaledVector(b.S, t.side ?? 0),
      n.look
        .copy(a)
        .addScaledVector(S, t.ahead ?? 4)
        .addScaledVector(C, t.lookLift ?? 0.4),
      t.lw && n.lookTo)
    ) {
      n.look.lerp(n.lookTo, t.lw);
      let e = t.keep ?? 0.3;
      w.subVectors(a, n.pos).normalize();
      T.subVectors(n.look, n.pos);
      let r = T.length();
      T.divideScalar(r);
      w.angleTo(T) > e &&
        (E.crossVectors(w, T).normalize(),
        n.look.copy(n.pos).addScaledVector(T.copy(w).applyAxisAngle(E, e), r));
    }
    return (n.up.copy(C), n);
  }
  return {
    curve: e,
    length: n,
    frameAt: h,
    pointAt: g,
    smoothForward: _,
    nearest: v,
    atPoint: y,
    chase: D,
    makeChase: () => ({
      pos: new Vector3(),
      look: new Vector3(),
      up: new Vector3(),
      rider: new Vector3(),
      lookTo: null,
    }),
    wrap: m,
  };
}
