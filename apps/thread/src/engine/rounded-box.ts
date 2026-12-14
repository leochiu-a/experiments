import { BoxGeometry, Vector3 } from "three";

type Axis = "x" | "y" | "z";

const roundedBoxScratch = new Vector3();
function roundedBoxUvAxis(e: Vector3, t: Vector3, n: Axis, r: Axis, i: number, a: number) {
  let o = (2 * Math.PI * i) / 4,
    s = Math.max(a - 2 * i, 0),
    c = Math.PI / 4;
  roundedBoxScratch.copy(t);
  roundedBoxScratch[r] = 0;
  roundedBoxScratch.normalize();
  let l = (0.5 * o) / (o + s),
    u = 1 - roundedBoxScratch.angleTo(e) / c;
  return Math.sign(roundedBoxScratch[n]) === 1 ? u * l : s / (o + s) + l + l * (1 - u);
}

/** What a rounded box was built from (`parameters`, and what `fromJSON` takes back). */
export interface RoundedBoxParameters {
  width: number;
  height: number;
  depth: number;
  segments: number;
  radius: number;
}

export class RoundedBoxGeometry extends BoxGeometry {
  constructor(e = 1, t = 1, n = 1, r = 2, i = 0.1) {
    let a = r * 2 + 1;
    i = Math.min(e / 2, t / 2, n / 2, i);
    super(1, 1, 1, a, a, a);
    // three types `type` as read-only and `parameters` as a box's; this geometry replaces both, as three's own
    // RoundedBoxGeometry does.
    const parameters: RoundedBoxParameters = {
      width: e,
      height: t,
      depth: n,
      segments: r,
      radius: i,
    };
    Object.assign(this, { type: `RoundedBoxGeometry`, parameters });
    if (a === 1) return;
    let o = this.toNonIndexed();
    this.index = null;
    this.attributes.position = o.attributes.position;
    this.attributes.normal = o.attributes.normal;
    this.attributes.uv = o.attributes.uv;
    let s = new Vector3(),
      c = new Vector3(),
      l = new Vector3(e, t, n).divideScalar(2).subScalar(i),
      u = this.attributes.position.array,
      d = this.attributes.normal.array,
      f = this.attributes.uv.array,
      p = u.length / 6,
      m = new Vector3(),
      h = 0.5 / a;
    for (let r = 0, a = 0; r < u.length; r += 3, a += 2)
      switch (
        (s.fromArray(u, r),
        c.copy(s),
        (c.x -= Math.sign(c.x) * h),
        (c.y -= Math.sign(c.y) * h),
        (c.z -= Math.sign(c.z) * h),
        c.normalize(),
        (u[r + 0] = l.x * Math.sign(s.x) + c.x * i),
        (u[r + 1] = l.y * Math.sign(s.y) + c.y * i),
        (u[r + 2] = l.z * Math.sign(s.z) + c.z * i),
        (d[r + 0] = c.x),
        (d[r + 1] = c.y),
        (d[r + 2] = c.z),
        Math.floor(r / p))
      ) {
        case 0:
          (m.set(1, 0, 0),
            (f[a + 0] = roundedBoxUvAxis(m, c, `z`, `y`, i, n)),
            (f[a + 1] = 1 - roundedBoxUvAxis(m, c, `y`, `z`, i, t)));
          break;
        case 1:
          (m.set(-1, 0, 0),
            (f[a + 0] = 1 - roundedBoxUvAxis(m, c, `z`, `y`, i, n)),
            (f[a + 1] = 1 - roundedBoxUvAxis(m, c, `y`, `z`, i, t)));
          break;
        case 2:
          (m.set(0, 1, 0),
            (f[a + 0] = 1 - roundedBoxUvAxis(m, c, `x`, `z`, i, e)),
            (f[a + 1] = roundedBoxUvAxis(m, c, `z`, `x`, i, n)));
          break;
        case 3:
          (m.set(0, -1, 0),
            (f[a + 0] = 1 - roundedBoxUvAxis(m, c, `x`, `z`, i, e)),
            (f[a + 1] = 1 - roundedBoxUvAxis(m, c, `z`, `x`, i, n)));
          break;
        case 4:
          (m.set(0, 0, 1),
            (f[a + 0] = 1 - roundedBoxUvAxis(m, c, `x`, `y`, i, e)),
            (f[a + 1] = 1 - roundedBoxUvAxis(m, c, `y`, `x`, i, t)));
          break;
        case 5:
          (m.set(0, 0, -1),
            (f[a + 0] = roundedBoxUvAxis(m, c, `x`, `y`, i, e)),
            (f[a + 1] = 1 - roundedBoxUvAxis(m, c, `y`, `x`, i, t)));
      }
  }
  static fromJSON(t: RoundedBoxParameters) {
    return new RoundedBoxGeometry(t.width, t.height, t.depth, t.segments, t.radius);
  }
}
