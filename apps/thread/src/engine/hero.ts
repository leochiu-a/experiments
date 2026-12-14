import { Box3, Euler, Group, Matrix4, Quaternion, Vector3 } from "three";
import type { Camera, Raycaster } from "three";
import type { Chase, Flight } from "./flight";
import type { Pointer } from "./input";
import type { StoryState } from "./story-timeline";
import type { WorkWorld } from "./world-work";
import { createCharge } from "./charge";
import { createEgg } from "./egg";
import { createFigure } from "./figure";
import { clamp, damp, lerp, smoothstep } from "./math";

const HERO_FLIGHT_SCALE = 0.62;

/** How far the egg has got: each 0–1 across its stretch of the work chapter. */
export interface EggPhase {
  crack: number;
  shatter: number;
  awake: number;
  lead: number;
  fly: number;
}

export interface HeroFrame {
  t: number;
  dt: number;
  st: StoryState;
  phase: EggPhase;
  raycaster: Raycaster;
  input: Pointer;
  camera: Camera;
}

/** A chase camera once the hero has placed it: it always has a focus point. */
export type HeroChase = Chase & { focus: Vector3 };

type ChaseParams = Pick<StoryState, "back" | "lift" | "side" | "ahead" | "hover" | "lw" | "flat" | "keep">;

export function createHero({ work: e, flight: t }: { work: WorkWorld; flight: Flight }) {
  let n = createFigure({
      scale: 2,
    }),
    r = createEgg(),
    i = createCharge(),
    a = new Group();
  a.name = `hero`;
  let o = new Group();
  o.add(n.group);
  a.add(o, r.group, i.group);
  r.group.visible = true;
  let s = e.center,
    c = new Quaternion().setFromEuler(new Euler(0, e.group.rotation.y, 0)),
    l = {
      x: -0.18,
      z: 0.28,
    },
    u = {
      center: new Vector3(0, 0, 0),
      r: 1.3,
      fitted: false,
    },
    d = new Quaternion(),
    f = new Quaternion(),
    p = new Quaternion(),
    m = new Euler(0, 0, 0, `YXZ`),
    h = new Matrix4(),
    g = new Vector3();
  new Vector3();
  let _ = new Vector3(),
    v = new Vector3(),
    y = new Vector3(),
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
    T = new Quaternion(),
    E = new Quaternion(),
    D = {
      lat: 0,
      vert: 0,
      latPrev: 0,
      vertPrev: 0,
      latV: 0,
      vertV: 0,
      bank: 0,
      pitch: 0.16,
      sx: 0,
      sy: 0,
      started: false,
    },
    O = new Vector3(),
    k = new Vector3(),
    A = new Vector3(),
    j = new Vector3(),
    M = new Vector3(),
    N = 0,
    ee = 0,
    P = -1,
    te = new Quaternion(),
    ne = new Vector3(),
    re = new Vector3(),
    ie = {
      L: 0,
      fly: 0,
      awake: 0,
      scale: 1,
      rider: O,
      bank: 0,
      beat: 0,
      beatPhase: 0,
    };
  function ae() {
    let e = n.bonePoints(a);
    if (e.length < 8) return;
    new Box3().setFromPoints(e).getCenter(u.center);
    let t = 0;
    for (let n of e) t = Math.max(t, n.distanceTo(u.center));
    u.r = t + 0.34;
    u.fitted = true;
  }
  function oe(e: number, n: number, r: number, i: number, a: Pointer) {
    t.frameAt(e, b);
    t.smoothForward(e, 3.5, x);
    t.smoothForward(e + 6, 3.5, S);
    D.sx = damp(D.sx, a.target.x, 2.2, r);
    D.sy = damp(D.sy, a.target.y, 2.2, r);
    let o = Math.sin(i * 0.72) * 0.26 + Math.sin(i * 1.63 + 1) * 0.07,
      s = ie.scale / HERO_FLIGHT_SCALE,
      c = (o + D.sx * 0.5) * s,
      l = (Math.sin(i * 1.1) * 0.08 + D.sy * 0.26) * s;
    D.started ||= ((D.latPrev = c), (D.vertPrev = l), true);
    D.latV = damp(D.latV, (c - D.latPrev) / Math.max(r, 0.001), 6, r);
    D.vertV = damp(D.vertV, (l - D.vertPrev) / Math.max(r, 0.001), 6, r);
    D.latPrev = c;
    D.vertPrev = l;
    D.lat = c;
    D.vert = l;
    let u = g.subVectors(S, x).dot(b.S);
    D.bank = damp(D.bank, clamp(-D.latV * 0.5 - D.sx * 0.3 - u * 2.2, -0.9, 0.9), 2.2, r);
    D.pitch = damp(D.pitch, 0.16 + clamp(D.vertV * 0.08, -0.3, 0.3), 3, r);
    w.copy(b.pos)
      .addScaledVector(b.U, n + l)
      .addScaledVector(b.S, c);
    v.copy(x).multiplyScalar(Math.cos(D.pitch)).addScaledVector(b.U, Math.sin(D.pitch)).normalize();
    y.copy(b.U).addScaledVector(v, -v.dot(b.U)).normalize().negate();
    _.crossVectors(v, y).normalize();
    h.makeBasis(_, v, y);
    T.setFromRotationMatrix(h);
    T.premultiply(p.setFromAxisAngle(v, D.bank));
    ie.bank = D.bank;
  }
  function se({ t, dt: p, st: h, phase: g, raycaster: _, input: v, camera: y }: HeroFrame) {
    let { crack: b, shatter: x, awake: S, fly: A } = g,
      j = smoothstep(0, 1, S),
      M = smoothstep(0, 1, A);
    ie.awake = S;
    ie.fly = A;
    ie.L = h.L;
    let se = Math.sin(t * 0.5) * 0.12 * (1 - j);
    C.copy(e.w(s.x, s.y + se + j * 0.45, s.z));
    let ce = -0.16 + Math.PI / 2 + Math.sin(t * 0.07) * 0.22 * (1 - smoothstep(0.2, 0.9, x)),
      F = smoothstep(0.3, 0.85, S);
    m.set(lerp(l.x, 0, j), lerp(ce, -0.16, F * F * (3 - 2 * F)), lerp(l.z + Math.sin(t * 0.11) * 0.06, 0, j));
    d.setFromEuler(m);
    E.copy(c).multiply(d);
    let le = M * M * M * (M * (M * 6 - 15) + 10);
    if (((ie.scale = lerp(1, HERO_FLIGHT_SCALE, le)), A > 0)) {
      oe(h.L, h.hover * (ie.scale / HERO_FLIGHT_SCALE), p, t, v);
      k.copy(C).lerp(w, 0.35);
      k.y = Math.max(C.y, w.y) + 1.4;
      let e = le,
        n = 1 - e;
      a.position
        .set(0, 0, 0)
        .addScaledVector(C, n * n)
        .addScaledVector(k, 2 * n * e)
        .addScaledVector(w, e * e);
      a.quaternion.slerpQuaternions(E, T, smoothstep(0.1, 0.9, M));
    } else ((D.started = false), a.position.copy(C), a.quaternion.copy(E));
    if (
      (a.scale.setScalar(ie.scale), o.quaternion.identity(), O.copy(a.position), r.group.visible || x < 1)
    ) {
      f.copy(a.quaternion).invert().multiply(c);
      r.group.quaternion.copy(f);
      r.group.position.copy(u.center);
      r.group.scale.setScalar(u.r / 1);
      N += p * 2.3 * (1 + b * 1.6);
      let e = Math.max(0, Math.sin(N)) ** 10 + 0.55 * Math.max(0, Math.sin(N - 0.55)) ** 10;
      ie.beat = e;
      ie.beatPhase = N;
      r.set({
        crack: b,
        shatter: x,
        beat: e,
        glow: 1 + b * 0.8,
        scanY: Math.sin(t * 0.55) * 1.15,
        t,
      });
    }
    n.uniforms.uRim.value = smoothstep(0.1, 0.9, S) * 0.18;
    n.uniforms.uShade.value = lerp(0.16, 1, smoothstep(0.1, 0.6, x));
    n.update({
      t,
      dt: p,
      raycaster: _,
      input: v,
      camera: y,
      awake: S,
      fly: A,
      stir: 1 - smoothstep(0, 0.6, b),
    });
    let ue = smoothstep(0.3, 1, x) * 0.7,
      de = smoothstep(0.05, 0.6, S),
      fe = smoothstep(0.8, 1, S),
      pe = Math.max(ue, de) * (1 - fe * 0.7) * (1 - smoothstep(0, 0.35, A));
    ee += p * (1 + pe * 2.5);
    n.uniforms.uCharge.value = pe;
    n.uniforms.uChargeT.value = ee;
    S > 0.85 &&
      A === 0 &&
      P < 0 &&
      ((P = 0),
      dispatchEvent(
        new CustomEvent(`sfx`, {
          detail: {
            name: `release`,
          },
        }),
      ));
    S < 0.6 && (P = -1);
    P >= 0 && (P += p);
    let me = P >= 0 ? Math.min(1, P / 2.4) : 0,
      he = e.grass && e.grass.uniforms;
    if (n.state.ready && (pe > 0.002 || (me > 0 && me < 1))) {
      i.group.position.set(0, 0, 0);
      i.group.quaternion.copy(te.copy(a.quaternion).invert().multiply(c));
      let e = n.bonePoints(i.group),
        t = 1 / 0,
        r = -1 / 0;
      re.set(0, 0, 0);
      for (let n of e) ((t = Math.min(t, n.y)), (r = Math.max(r, n.y)), re.add(n));
      re.divideScalar(Math.max(1, e.length));
      let o = 0;
      for (let t of e) o = Math.max(o, Math.hypot(t.x - re.x, t.z - re.z));
      let s = Math.max(0.5, r - t);
      i.set({
        charge: pe,
        lead: g.lead ?? 0,
        shock: me,
        foot: t - s * 0.05,
        head: r + s * 0.12,
        x: re.x,
        z: re.z,
        r: Math.min(0.85, o * 0.7 + 0.15),
        t: ee,
      });
      he &&
        (i.group.localToWorld(ne.set(re.x, t, re.z)),
        he.uShock.value.set(ne.x, ne.y, ne.z, i.shockRadius(me)),
        (he.uShockA.value = me > 0 && me < 1 ? (1 - me) ** 1.2 : 0));
    } else
      (i.set({
        charge: 0,
      }),
        he && (he.uShockA.value = 0));
    n.state.ready && !u.fitted && S === 0 && A === 0 && (a.updateMatrixWorld(true), ae());
  }
  function ce(e: number, n: ChaseParams, r: Chase): HeroChase {
    let i = ie.scale / HERO_FLIGHT_SCALE,
      a = {
        back: n.back * i,
        lift: n.lift * i,
        side: n.side * i,
        ahead: n.ahead * i,
        hover: n.hover * i,
        lookLift: 0.35 * i,
        lw: n.lw,
        flat: n.flat,
        keep: n.keep,
      };
    t.chase(e, a, r, O);
    t.frameAt(e, b);
    M.subVectors(r.pos, r.rider);
    j.copy(r.rider)
      .addScaledVector(b.S, D.lat * 0.45)
      .addScaledVector(b.U, D.vert * 0.45);
    A.copy(O).lerp(j, smoothstep(0.55, 1, ie.fly));
    r.look.sub(O).add(A);
    r.pos.copy(A).add(M);
    let focus = (r.focus = r.focus || new Vector3());
    focus.copy(O);
    return Object.assign(r, { focus });
  }
  return {
    group: a,
    figure: n,
    egg: r,
    charge: i,
    state: ie,
    update: se,
    chase: ce,
    lean: l,
    eggFit: u,
  };
}
