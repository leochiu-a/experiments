/** A spiral of even pitch from the middle outwards, as an SVG path of short curves. */
export function spiral(turns: number, pitch: number, start = 0) {
  const step = Math.PI / 8;
  const at = (a: number) => {
    const r = (pitch * a) / (2 * Math.PI);
    return [r * Math.cos(a + start), r * Math.sin(a + start)];
  };
  const slope = (a: number) => {
    const g = pitch / (2 * Math.PI);
    const r = g * a;
    return [
      g * Math.cos(a + start) - r * Math.sin(a + start),
      g * Math.sin(a + start) + r * Math.cos(a + start),
    ];
  };
  const n = (value: number) => value.toFixed(2);
  let path = "M0 0";
  for (let a = 0; a < turns * 2 * Math.PI - 1e-6; a += step) {
    const [x0, y0] = at(a);
    const [x1, y1] = at(a + step);
    const [u0, v0] = slope(a);
    const [u1, v1] = slope(a + step);
    const k = step / 3;
    path += `C${n(x0 + u0 * k)} ${n(y0 + v0 * k)} ${n(x1 - u1 * k)} ${n(y1 - v1 * k)} ${n(x1)} ${n(y1)}`;
  }
  return path;
}

/** The mark: two and a quarter turns that end pointing down. */
export const MARK = spiral(2.25, 9);
/** The cover: a coil whose turns touch. In a box 200 wide that is cropped to the window it reaches past the corners. */
export const COIL = { path: spiral(10.5, 14), width: 15.5 };
