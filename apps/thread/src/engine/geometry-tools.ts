import { BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, Vector3 } from "three";
import type { Curve } from "three";

export interface TubeOptions {
  segments?: number;
  radial?: number;
  /** Tube radius at a point along the curve, given its position 0–1. */
  radius?: (t: number) => number;
  closed?: boolean;
}

export function createTubeGeometry(
  e: Curve<Vector3>,
  { segments: t = 64, radial: n = 8, radius: r = () => 0.05, closed: i = false }: TubeOptions = {},
) {
  let a = e.computeFrenetFrames(t, i),
    o: number[] = [],
    s: number[] = [],
    c: number[] = [],
    l: number[] = [],
    u = new Vector3(),
    d = new Vector3();
  for (let i = 0; i <= t; i++) {
    let l = i / t;
    e.getPointAt(l, u);
    let f = r(l),
      p = a.normals[i],
      m = a.binormals[i];
    for (let e = 0; e <= n; e++) {
      let t = (e / n) * Math.PI * 2,
        r = Math.sin(t),
        i = -Math.cos(t);
      d.set(i * p.x + r * m.x, i * p.y + r * m.y, i * p.z + r * m.z).normalize();
      o.push(u.x + f * d.x, u.y + f * d.y, u.z + f * d.z);
      s.push(d.x, d.y, d.z);
      c.push(l, e / n);
    }
  }
  for (let e = 1; e <= t; e++)
    for (let t = 1; t <= n; t++) {
      let r = (n + 1) * (e - 1) + (t - 1),
        i = (n + 1) * e + (t - 1),
        a = (n + 1) * e + t,
        o = (n + 1) * (e - 1) + t;
      l.push(r, i, o, i, a, o);
    }
  let f = new BufferGeometry();
  return (
    f.setAttribute(`position`, new Float32BufferAttribute(o, 3)),
    f.setAttribute(`normal`, new Float32BufferAttribute(s, 3)),
    f.setAttribute(`uv`, new Float32BufferAttribute(c, 2)),
    f.setIndex(l),
    f
  );
}
export function createCurlGeometry({
  r0: e = 0.065,
  turns: t = 1.7,
  tube: n = 0.02,
  segments: r = 56,
  radial: i = 6,
} = {}) {
  let a: Vector3[] = [];
  for (let n = 0; n <= 40; n++) {
    let r = n / 40,
      i = r * t * Math.PI * 2,
      o = e * (1 - r * 0.92);
    a.push(new Vector3(Math.cos(i) * o, Math.sin(i) * o, r * e * 0.55));
  }
  return createTubeGeometry(new CatmullRomCurve3(a), {
    segments: r,
    radial: i,
    radius: (e) => n * (1 - e * 0.55),
  });
}
export function keepAttributes<G extends BufferGeometry>(e: G, t: string[] = [`position`, `normal`]) {
  for (let n of Object.keys(e.attributes)) t.includes(n) || e.deleteAttribute(n);
  return e;
}
