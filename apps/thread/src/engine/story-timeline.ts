import { CatmullRomCurve3, Color, Vector3 } from "three";
import type { ColorRepresentation, Vector3Tuple } from "three";

type ChaseParam = "back" | "lift" | "side" | "ahead" | "hover" | "lw" | "flat" | "keep";

/** One camera keyframe of the story, in world space. */
export interface StoryKey extends Record<ChaseParam, number> {
  pos: Vector3;
  look: Vector3;
  focus: Vector3 | null;
  up: Vector3;
  fov: number;
  /** Radians. */
  roll: number;
  /** Which world's look this key shows (fractional between worlds). */
  f: number;
  flash: number;
  flashColor: Color;
  par: number;
  letterbox: number;
  fly: number;
  /** Arc length along the thread. */
  L: number;
}

/** What `story.sample(t, state)` fills: the camera and grading for one scroll position. */
export interface StoryState extends Record<ChaseParam, number> {
  pos: Vector3;
  look: Vector3;
  focus: Vector3;
  up: Vector3;
  fov: number;
  roll: number;
  sceneF: number;
  flash: number;
  flashColor: Color;
  par: number;
  letterbox: number;
  /** The sampled story position. */
  s: number;
  fly: number;
  L: number;
}

/** Anything a key can be placed in: a world's local frame, or plain world space. */
export interface StoryKeySpace {
  index?: number;
  w(x: number | Vector3Tuple, y?: number, z?: number): Vector3;
  dir(x: number, y: number, z: number): Vector3;
}

/** The options a key is written with; `roll` in degrees, positions in the space's frame. */
export interface StoryKeyOptions extends Partial<Record<ChaseParam, number>> {
  focus?: Vector3Tuple;
  up?: Vector3Tuple;
  fov?: number;
  roll?: number;
  f?: number;
  flash?: number;
  flashColor?: ColorRepresentation;
  par?: number;
  lb?: number;
  fly?: number;
  L?: number;
  /** `false` keeps the key out of its world's dwell range. */
  dwell?: boolean;
}

/** Adds a key and returns its index in the timeline. */
export type AddStoryKey = (
  space: StoryKeySpace,
  pos: Vector3Tuple,
  look: Vector3Tuple,
  options?: StoryKeyOptions,
) => number;

/** Each world's dwell range of key indices; holes for worlds without keys. */
export type StoryRanges = Array<[number, number]>;

type StoryKeyNumber = "fov" | "roll" | ChaseParam;

export class StoryTimeline {
  keys: StoryKey[];
  count: number;
  ranges: StoryRanges;
  posCurve: CatmullRomCurve3;
  lookCurve: CatmullRomCurve3;
  focusCurve: CatmullRomCurve3;
  upCurve: CatmullRomCurve3;
  mL: number[];

  constructor(e: StoryKey[], t: StoryRanges) {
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
  pchipL(e: number, t: number) {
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
  createState(): StoryState {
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
  cr(e: StoryKeyNumber, t: number, n: number) {
    let r = this.keys,
      i = r[Math.max(0, t - 1)][e],
      a = r[t][e],
      o = r[Math.min(r.length - 1, t + 1)][e],
      s = r[Math.min(r.length - 1, t + 2)][e],
      c = n * n,
      l = c * n;
    return 0.5 * (2 * a + (-i + o) * n + (2 * i - 5 * a + 4 * o - s) * c + (-i + 3 * a - 3 * o + s) * l);
  }
  sample(e: number, t: StoryState) {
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
  local(e: number, t: number) {
    let n = this.ranges[e];
    return n ? Math.min(1, Math.max(0, (t - n[0]) / Math.max(0.001, n[1] - n[0]))) : 0;
  }
}
const CHASE_PARAMS: ChaseParam[] = [`back`, `lift`, `side`, `ahead`, `hover`, `lw`, `flat`, `keep`];
const CHASE_DEFAULTS: Record<ChaseParam, number> = {
  back: 6,
  lift: 2,
  side: 0,
  ahead: 4,
  hover: 0.6,
  lw: 0,
  flat: 0,
  keep: 0.3,
};
/** A key before its thread position is known: `L` is filled from the keys around it. */
type PendingStoryKey = Omit<StoryKey, "L"> & { L: number | null };

export function buildStoryTimeline<W>(e: W, t: (addKey: AddStoryKey, worlds: W) => void) {
  let n: PendingStoryKey[] = [],
    r: StoryRanges = [];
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
        // a key in plain world space always names its world (`f`) itself
        f: a.f ?? e.index ?? NaN,
        flash: a.flash ?? 0,
        flashColor: new Color(a.flashColor ?? `#ffffff`),
        par: a.par ?? 0.5,
        letterbox: a.lb ?? 0,
        fly: a.fly ?? 0,
        L: a.L ?? null,
        ...(Object.fromEntries(CHASE_PARAMS.map((e) => [e, a[e] ?? CHASE_DEFAULTS[e]])) as Record<
          ChaseParam,
          number
        >),
      }),
      o
    );
  }, e);
  let i = n.find((e) => e.L !== null)?.L ?? 0;
  for (let e of n) e.L === null ? (e.L = i) : (i = e.L);
  // every L is a number now
  return new StoryTimeline(n as StoryKey[], r);
}
