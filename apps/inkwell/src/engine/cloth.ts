import * as THREE from "three";

export type Point = (u: number, v: number, t: number, out: THREE.Vector3) => void;

/** A sheet or tube given by a function of (u, v, time), rebuilt on the CPU: robes, capes, sleeves. */
export class Cloth extends THREE.Mesh<THREE.BufferGeometry, THREE.Material> {
  private nu: number;
  private nv: number;
  private at: Point;
  private closed: boolean;
  private side = 1;
  private point = new THREE.Vector3();
  constructor(material: THREE.Material, at: Point, { nu = 48, nv = 32, closed = false, flip = false } = {}) {
    const g = new THREE.BufferGeometry();
    const count = (nu + 1) * (nv + 1);
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute("aAo", new THREE.BufferAttribute(new Float32Array(count * 4), 4));
    const uv = new Float32Array(count * 2);
    const index: number[] = [];
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const k = i + j * (nu + 1);
        uv[k * 2] = i / nu;
        uv[k * 2 + 1] = j / nv;
        if (i < nu && j < nv) index.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2);
      }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.setIndex(index);
    super(g, material);
    this.frustumCulled = false;
    this.nu = nu;
    this.nv = nv;
    this.at = at;
    this.closed = closed;
    this.update(0);
    if (closed ? this.inwards() : flip) {
      this.side = -1;
      for (let i = 0; i < index.length; i += 3) [index[i], index[i + 1]] = [index[i + 1], index[i]];
      g.setIndex(index);
      this.update(0);
    }
  }
  /** Whether a tube's normals point at its axis: depends on which way round it was described. */
  private inwards() {
    const p = this.geometry.getAttribute("position").array;
    const n = this.geometry.getAttribute("normal").array;
    const row = (this.nu + 1) * 3;
    let sum = 0;
    for (let j = 0; j <= this.nv; j++) {
      const c = [0, 0, 0];
      for (let i = 0; i < row; i++) c[i % 3] += p[j * row + i] / (this.nu + 1);
      for (let i = 0; i < row; i++) sum += (p[j * row + i] - c[i % 3]) * n[j * row + i];
    }
    return sum < 0;
  }
  update(t: number) {
    const { nu, nv, point } = this;
    const position = this.geometry.getAttribute("position") as THREE.BufferAttribute;
    const normal = this.geometry.getAttribute("normal") as THREE.BufferAttribute;
    const p = position.array as Float32Array;
    const n = normal.array as Float32Array;
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        this.at(i / nu, j / nv, t, point);
        point.toArray(p, (i + j * (nu + 1)) * 3);
      }
    const row = nu + 1;
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const l = (i > 0 ? i - 1 : this.closed ? nu - 1 : 0) + j * row;
        const r = (i < nu ? i + 1 : this.closed ? 1 : nu) + j * row;
        const a = i + Math.max(0, j - 1) * row;
        const b = i + Math.min(nv, j + 1) * row;
        const [ux, uy, uz] = [p[r * 3] - p[l * 3], p[r * 3 + 1] - p[l * 3 + 1], p[r * 3 + 2] - p[l * 3 + 2]];
        const [vx, vy, vz] = [p[b * 3] - p[a * 3], p[b * 3 + 1] - p[a * 3 + 1], p[b * 3 + 2] - p[a * 3 + 2]];
        const x = vy * uz - vz * uy;
        const y = vz * ux - vx * uz;
        const z = vx * uy - vy * ux;
        const len = (Math.hypot(x, y, z) || 1) * this.side;
        const k = (i + j * row) * 3;
        n[k] = x / len;
        n[k + 1] = y / len;
        n[k + 2] = z / len;
      }
    position.needsUpdate = true;
    normal.needsUpdate = true;
  }
}

/** Reads a profile given as [height, value] stops, smoothly. */
export const profile = (stops: [number, number][]) => (y: number) => {
  for (let i = 0; i < stops.length - 1; i++) {
    const [a, va] = stops[i];
    const [b, vb] = stops[i + 1];
    if ((y - a) * (y - b) <= 0) {
      const t = (y - a) / (b - a || 1);
      return va + (vb - va) * t * t * (3 - 2 * t);
    }
  }
  const first = stops[0];
  const last = stops[stops.length - 1];
  return Math.abs(y - first[0]) < Math.abs(y - last[0]) ? first[1] : last[1];
};
