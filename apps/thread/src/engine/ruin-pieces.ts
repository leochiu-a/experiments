import { BoxGeometry, CylinderGeometry, Vector3 } from "three";
import type { BufferGeometry } from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { keepAttributes } from "./geometry-tools";
import { createPerlin3, smoothstep } from "./math";

/** A fluted column: its radius and height. */
export interface ColumnOptions {
  r?: number;
  h?: number;
}

export function createColumnGeometry(e = 1, { r: t = 0.34, h: n = 1.3 }: ColumnOptions = {}) {
  let r = createPerlin3(e),
    i: BufferGeometry = new CylinderGeometry(t, t, n, 96, 24, false);
  keepAttributes(i, [`position`]);
  i = mergeVertices(i);
  let a = i.attributes.position,
    o = new Vector3();
  for (let e = 0; e < a.count; e++) {
    o.fromBufferAttribute(a, e);
    let i = Math.hypot(o.x, o.z),
      s = Math.atan2(o.z, o.x),
      c = i;
    if (i > t * 0.5) {
      let e = Math.cos(s * 20);
      c = i - 0.028 * Math.max(0, e) ** 0.6;
    }
    let l = o.y;
    Math.abs(l) > n / 2 - 0.02 && (l += r(o.x * 5, o.z * 5, l) * 0.16 * Math.sign(l) - (l > 0 ? 0.08 : 0));
    let u = i > 1e-4 ? c / i : 1;
    a.setXYZ(e, o.x * u + r(o.x * 3, l * 3, o.z * 3) * 0.01, l, o.z * u);
  }
  return (i.computeVertexNormals(), i);
}
export function createReliefSlabGeometry(e = 2) {
  let t = createPerlin3(e),
    n: BufferGeometry = new BoxGeometry(1.9, 1, 0.22, 90, 50, 2);
  keepAttributes(n, [`position`]);
  n = mergeVertices(n);
  let r = n.attributes.position,
    i = new Vector3();
  for (let e = 0; e < r.count; e++) {
    if ((i.fromBufferAttribute(r, e), i.z > 0.05)) {
      let e = Math.floor((i.y + 0.5) / 0.25),
        t = ((i.y + 0.5) / 0.25) % 1,
        n = i.x * 7 + e * 0.5,
        r = Math.abs(Math.sin(n * Math.PI)) ** 0.35 * smoothstep(0, 0.6, t);
      i.z += r * 0.05 - 0.02;
    }
    i.x += t(i.x, i.y, 3) * 0.05;
    let n = t(i.x * 2.5, i.y * 2.5, 7);
    i.x > 0.6 && (i.x -= Math.max(0, n) * 0.35);
    r.setXYZ(e, i.x, i.y, i.z);
  }
  return (n.computeVertexNormals(), n);
}
