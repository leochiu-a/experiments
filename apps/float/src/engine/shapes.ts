// Small builders for things made of boxes, lathes and bent sticks, each part with its own colour.
import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  Float32BufferAttribute,
  LatheGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/** The same dice on every visit. */
export function random(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function paint(geometry: BufferGeometry, colour: string) {
  const c = new Color(colour);
  const flat = geometry.index ? geometry.toNonIndexed() : geometry;
  const n = flat.attributes.position!.count;
  const data = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 1) c.toArray(data, i * 3);
  flat.setAttribute("color", new Float32BufferAttribute(data, 3));
  flat.deleteAttribute("uv");
  return flat;
}

type Turn = { x?: number; y?: number; z?: number };
/** A box by its size and centre, corners rounded unless `soft` is 0. */
export function box(
  colour: string,
  [w, h, d]: [number, number, number],
  [x, y, z]: [number, number, number],
  soft = 0.06,
  turn: Turn = {},
) {
  const geometry = soft
    ? new RoundedBoxGeometry(w, h, d, 2, Math.min(soft, w / 2.1, h / 2.1, d / 2.1))
    : new BoxGeometry(w, h, d);
  geometry
    .rotateX(turn.x ?? 0)
    .rotateY(turn.y ?? 0)
    .rotateZ(turn.z ?? 0)
    .translate(x, y, z);
  return paint(geometry, colour);
}
export function rod(
  colour: string,
  r: number,
  h: number,
  [x, y, z]: [number, number, number],
  turn: Turn = {},
  top = r,
  sides = 14,
) {
  const geometry = new CylinderGeometry(top, r, h, sides);
  geometry
    .rotateX(turn.x ?? 0)
    .rotateY(turn.y ?? 0)
    .rotateZ(turn.z ?? 0)
    .translate(x, y, z);
  return paint(geometry, colour);
}
export const lathe = (colour: string, profile: [number, number][], sides = 16) =>
  paint(
    new LatheGeometry(
      profile.map(([r, y]) => new Vector2(r, y)),
      sides,
    ),
    colour,
  );

export const join = (parts: BufferGeometry[]) => mergeGeometries(parts)!;

/** A bent stick that thins out. */
export function limb(points: [number, number, number][], radii: number[]) {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)));
  const [steps, sides] = [8, 7];
  const geometry = new TubeGeometry(curve, steps, 1, sides);
  const place = geometry.attributes.position!;
  const centre = new Vector3();
  for (let i = 0; i <= steps; i += 1) {
    curve.getPointAt(i / steps, centre);
    const share = (i / steps) * (radii.length - 1);
    const n = Math.min(radii.length - 2, Math.floor(share));
    const r = radii[n]! + (radii[n + 1]! - radii[n]!) * (share - n);
    for (let j = 0; j <= sides; j += 1) {
      const at = i * (sides + 1) + j;
      place.setXYZ(
        at,
        centre.x + (place.getX(at) - centre.x) * r,
        centre.y + (place.getY(at) - centre.y) * r,
        centre.z + (place.getZ(at) - centre.z) * r,
      );
    }
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** A pint: white glass, a foil top. Origin at the foot, 1.5 tall. */
export const pint = (foil: string) =>
  join([
    lathe("#fdf8ec", [
      [0, 0],
      [0.3, 0.02],
      [0.34, 0.08],
      [0.34, 0.8],
      [0.3, 0.98],
      [0.19, 1.16],
      [0.17, 1.36],
      [0, 1.37],
    ]),
    lathe(foil, [
      [0.215, 1.3],
      [0.22, 1.42],
      [0.18, 1.48],
      [0, 1.49],
    ]),
  ]);
