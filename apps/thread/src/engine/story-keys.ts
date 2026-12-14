import { Vector3 } from "three";
import type { Vector3Tuple } from "three";
import type { Flight } from "./flight";
import type { AddStoryKey, StoryKeyOptions } from "./story-timeline";
import type { World } from "./world";
import type { Worlds } from "./worlds";

// Keys placed in plain world space rather than a world's frame.
const keyFrameSpace = {
  w: (e: number | Vector3Tuple, t?: number, n?: number) =>
    Array.isArray(e) ? new Vector3(...e) : new Vector3(e, t, n),
  dir: (e: number, t: number, n: number) => new Vector3(e, t, n),
};
const betweenOrigins = (e: World, t: World, n: number, r = 0) =>
  e.origin
    .clone()
    .lerp(t.origin, n)
    .add(new Vector3(0, r, 0))
    .toArray();
export function defineStoryKeys(e: AddStoryKey, t: Worlds, n: Flight) {
  let [r, i, a, o, s, c] = t;
  e(r, [0, 0.4, 38], [0, 0, 0], {
    fov: 28,
    par: 0.9,
  });
  e(r, [5, 1.2, 26], [0, 0.2, 0], {
    fov: 32,
    par: 0.8,
  });
  e(r, [-5.5, 2.4, 18], [0, 0, 0], {
    fov: 36,
    roll: -2,
  });
  e(r, [-2, 7.5, 11], [0, -1.5, 0], {
    fov: 40,
    roll: 1,
  });
  e(r, [1.5, 2, 5.5], [0, -9, -2], {
    fov: 46,
    roll: 4,
    dwell: false,
    f: 0.2,
  });
  e(r, [1.2, -16, -1], [0, -40, -18], {
    fov: 54,
    dwell: false,
    f: 0.4,
    roll: -3,
  });
  e(keyFrameSpace, betweenOrigins(r, i, 0.62, 18), i.w(0, 2, 0).toArray(), {
    fov: 50,
    dwell: false,
    f: 0.7,
    roll: 2,
  });
  e(i, [9, 7, 17], [0, 1.4, 0], {
    fov: 38,
    f: 0.95,
  });
  e(i, [4.5, 2.4, 10], [-0.6, 1.7, -0.4], {
    fov: 34,
  });
  e(i, [-1.2, 1.7, 7.8], [-1.6, 1.9, -1.2], {
    fov: 32,
    roll: -1,
  });
  e(i, [-6.8, 2.5, 6.4], [-4.2, 2.4, 0.9], {
    fov: 34,
    roll: 1,
  });
  e(i, [-4, 6, -2], [8, 4, -24], {
    fov: 42,
    dwell: false,
    f: 1.25,
  });
  e(keyFrameSpace, betweenOrigins(i, a, 0.55, 14), a.w(0, 3, 0).toArray(), {
    fov: 46,
    dwell: false,
    f: 1.55,
    roll: -3,
  });
  e(a, [15, 4.5, 30], [0, 3.5, 0], {
    fov: 34,
    f: 1.85,
  });
  e(a, [7, 2.1, 15], [0, 3.4, 0], {
    fov: 34,
  });
  e(a, [2.2, 1.4, 10], [0, 3.3, 0], {
    fov: 32,
    roll: -1,
  });
  e(a, [-4.8, 2.5, 8.8], [0, 3.9, 0], {
    fov: 34,
    roll: 1,
  });
  e(a, a.throughPoint(6).toArray(), a.throughPoint(-4).toArray(), {
    fov: 38,
  });
  e(a, a.throughPoint(1.4).toArray(), a.throughPoint(-6).toArray(), {
    fov: 44,
    dwell: false,
    f: 2.2,
    par: 0.25,
  });
  e(a, a.throughPoint(-2.5).toArray(), a.throughPoint(-12).toArray(), {
    fov: 52,
    dwell: false,
    f: 2.55,
    par: 0.25,
  });
  e(a, a.throughPoint(-14).toArray(), a.throughPoint(-30).toArray(), {
    fov: 46,
    dwell: false,
    f: 2.8,
  });
  e(o, [15, 10, 27], [0, 3.6, 0], {
    fov: 40,
    f: 3,
    flash: 0.08,
  });
  e(o, [7.8, 5.4, 12.6], [0, 3.5, 0], {
    fov: 34,
    par: 0.8,
  });
  [
    o.panelShot(0),
    o.orbitShot(1.73, 7.6, 0.25),
    o.panelShot(1),
    o.orbitShot(3.3, 4.7, 0.5),
    o.panelShot(2),
    o.orbitShot(4.87, 7.8, 0.1),
    o.panelShot(3),
  ].forEach((t, n) => {
    let r = e(o, t.pos, t.look, {
      focus: t.focus,
      fov: n % 2 ? (n === 3 ? 30 : 32) : 33,
      par: n % 2 ? 0.55 : 0.7,
      roll: n % 2 ? 0 : n % 4 ? 1 : -1,
    });
    t.k !== void 0 && (o.shotS[t.k] = r);
  });
  let l: number[] = [],
    u = 0;
  for (let e = 0; e < 6; e++) (l.push(u), (u += Math.max(1, t[e].thread.length)));
  let d = (e: World, t: number) => n.atPoint(l[e.index] + t),
    f = (e: number, t: number, n: number) => e + (t - e) * n,
    p = (e: number) => {
      let t = u - 1 + Math.floor(e),
        r = e % 1;
      return f(n.atPoint(t), n.atPoint(t + 1), r);
    },
    m = -0.19,
    h = e(o, [Math.sin(m) * 7.4, 4.3, Math.cos(m) * 7.4], [0, 3.5, 0], {
      fov: 34,
      par: 0.5,
    }),
    g = e(o, [-0.85, 3.9, 5.3], [0, 3.55, 0], {
      fov: 38,
      par: 0.2,
      flash: 0.06,
      flashColor: `#e6d8ff`,
    }),
    _ = e(o, [-0.4, 2.2, 1.7], [0, 3.3, 0], {
      fov: 84,
      par: 0.15,
      roll: -2,
      focus: [0, 2.6, 0.2],
    });
  e(o, [-0.3, 3.55, 1.45], [0, 4.2, 0], {
    fov: 72,
    par: 0.12,
    roll: 1,
    focus: [0, 3.8, 0.2],
  });
  e(o, [-0.15, 4.85, 1.3], [0, 4.85, 0], {
    fov: 58,
    par: 0.1,
    focus: [0, 4.85, 0.25],
    L: d(o, o.threadTouch) - 1.5,
  });
  o.eggS = {
    crack: [h - 0.5, g - 0.2],
    shatter: [g - 0.3, g + 0.6],
    awake: [g + 0.1, _ + 0.5],
    lead: [_ - 0.2, _ + 0.95],
  };
  let v = (t: { index: number }, r: number, i: StoryKeyOptions = {}) => {
      let a = n.chase(
        r,
        {
          back: i.back,
          lift: i.lift,
          side: i.side,
          ahead: i.ahead,
          hover: i.hover,
          flat: i.flat,
        },
        n.makeChase(),
      );
      return e(
        {
          index: t.index,
          w: keyFrameSpace.w,
          dir: keyFrameSpace.dir,
        },
        a.pos.toArray(),
        a.look.toArray(),
        {
          fov: 52,
          par: 0.3,
          ...i,
          L: r,
          fly: 1,
          focus: a.rider.toArray(),
          up: a.up.toArray(),
        },
      );
    },
    y = (e: number) => ({
      back: 1.05,
      lift: 0.78,
      side: e * 1.55,
      ahead: 10,
    }),
    b = d(o, o.threadTouch);
  v(o, b + 2, {
    f: 3.2,
    fov: 54,
    back: 2.4,
    lift: 1.1,
    side: 0.8,
    ahead: 4,
    dwell: false,
  });
  let x = d(s, 3),
    S = (e: number) => f(b + 2, x, e);
  v(o, S(0.05), {
    ...y(0.42),
    f: 3.28,
    fov: 52,
    dwell: false,
  });
  v(o, S(0.15), {
    ...y(0.42),
    f: 3.36,
    fov: 54,
    dwell: false,
  });
  v(s, S(0.33), {
    ...y(0.42),
    f: 3.46,
    fov: 57,
    dwell: false,
  });
  v(s, S(0.61), {
    ...y(0.42),
    f: 3.62,
    fov: 58,
    dwell: false,
  });
  let C = s.thread.length;
  v(s, x, {
    ...y(0.42),
    f: 4,
    fov: 50,
  });
  v(s, d(s, 5), {
    ...y(0.42),
    f: 4.1,
    fov: 50,
    hover: 0.9,
  });
  v(s, d(s, Math.min(8, C - 7)), {
    ...y(0.42),
    f: 4.2,
    fov: 50,
    hover: 0.8,
  });
  v(s, d(s, C - 6), {
    ...y(0.42),
    f: 4.3,
    fov: 46,
    hover: 0.8,
  });
  v(s, d(s, C - 3), {
    ...y(0.42),
    f: 4.4,
    fov: 52,
    hover: 0.5,
    dwell: false,
    flash: 0.25,
    flashColor: `#ff2a18`,
  });
  v(s, d(s, C - 1), {
    ...y(0.42),
    f: 4.6,
    fov: 56,
    dwell: false,
    flash: 0.5,
    flashColor: `#b01008`,
  });
  v(c, d(c, 0), {
    ...y(0.42),
    f: 4.85,
    fov: 54,
    dwell: false,
    flash: 0.2,
    flashColor: `#b01008`,
  });
  v(c, d(c, 1), {
    ...y(0.42),
    f: 5,
    fov: 50,
  });
  v(c, d(c, 3), {
    ...y(0.42),
    f: 5.1,
    fov: 48,
  });
  v(c, d(c, 5), {
    ...y(0.42),
    f: 5.25,
    fov: 50,
  });
  v(c, d(c, 7), {
    ...y(0.42),
    f: 5.45,
    fov: 54,
    dwell: false,
  });
  let w = {
    index: 6,
  };
  v(w, d(c, 9), {
    ...y(0.42),
    f: 5.75,
    fov: 56,
    dwell: false,
  });
  v(w, p(1), {
    f: 6,
    fov: 50,
    back: 13,
    lift: 7,
    side: 9,
    ahead: 3,
    lw: 0.25,
    keep: 0.3,
  });
  v(w, p(1.45), {
    f: 6,
    fov: 44,
    back: 19,
    lift: 13,
    side: 15,
    ahead: 3,
    lw: 0.55,
    keep: 0.26,
  });
  v(w, p(1.9), {
    f: 6,
    fov: 40,
    back: -2.8,
    lift: -0.2,
    side: 2.6,
    ahead: -1.2,
    lw: 0,
    keep: 0.3,
  });
}
