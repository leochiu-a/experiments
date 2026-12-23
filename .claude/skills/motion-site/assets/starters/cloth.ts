// Clothing, flags, ribbons and curtains without a simulation: a sheet or tube described by a
// function of (u, v, time), rebuilt on the CPU each frame with smooth normals. three 0.187.
// - Fine up to a few thousand vertices per frame in total (a robe is about 48 × 32). Above that,
//   move the function to the vertex shader.
// - `closed`: u wraps round (sleeve, robe, skirt). Which way the tube was described does not
//   matter: the constructor measures whether the normals point at the axis and flips them.
// - Open sheets cannot be measured that way: pass `flip` when the lit side comes out dark.
// Folds that read well: sin(u * 2π * folds - time) * depth, with depth growing towards the free edge.
// On a closed tube `folds` must be a whole number, or a hairline seam opens at u = 0.
import * as THREE from "three";

export type Point = (u: number, v: number, time: number, out: THREE.Vector3) => void;
type Options = { nu?: number; nv?: number; closed?: boolean; flip?: boolean };

export class Cloth extends THREE.Mesh<THREE.BufferGeometry, THREE.Material> {
  private readonly nu: number;
  private readonly nv: number;
  private readonly at: Point;
  private readonly closed: boolean;
  private facing = 1;
  private readonly point = new THREE.Vector3();

  constructor(material: THREE.Material, at: Point, { nu = 48, nv = 32, closed = false, flip = false }: Options = {}) {
    const geometry = new THREE.BufferGeometry();
    const count = (nu + 1) * (nv + 1);
    const uv = new Float32Array(count * 2);
    const index: number[] = [];
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const k = i + j * (nu + 1);
        uv[k * 2] = i / nu;
        uv[k * 2 + 1] = j / nv;
        if (i < nu && j < nv) index.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2);
      }
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    geometry.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    super(geometry, material);
    this.frustumCulled = false; // the bounds move with the cloth
    this.nu = nu;
    this.nv = nv;
    this.at = at;
    this.closed = closed;
    this.update(0);
    if (closed ? this.facesInwards() : flip) {
      this.facing = -1;
      for (let i = 0; i < index.length; i += 3) [index[i], index[i + 1]] = [index[i + 1], index[i]];
      this.update(0);
    }
    geometry.setIndex(index);
  }

  private facesInwards() {
    const p = this.geometry.getAttribute("position").array;
    const n = this.geometry.getAttribute("normal").array;
    const row = (this.nu + 1) * 3;
    let sum = 0;
    for (let j = 0; j <= this.nv; j++) {
      const centre = [0, 0, 0];
      for (let i = 0; i < row; i++) centre[i % 3] += p[j * row + i] / (this.nu + 1);
      for (let i = 0; i < row; i++) sum += (p[j * row + i] - centre[i % 3]) * n[j * row + i];
    }
    return sum < 0;
  }

  update(time: number) {
    const { nu, nv, point, closed } = this;
    const position = this.geometry.getAttribute("position") as THREE.BufferAttribute;
    const normal = this.geometry.getAttribute("normal") as THREE.BufferAttribute;
    const p = position.array as Float32Array;
    const n = normal.array as Float32Array;
    const row = nu + 1;
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        this.at(i / nu, j / nv, time, point);
        point.toArray(p, (i + j * row) * 3);
      }
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        // Neighbours on both sides; a closed tube wraps, so its seam does not show.
        const l = ((i > 0 ? i - 1 : closed ? nu - 1 : 0) + j * row) * 3;
        const r = ((i < nu ? i + 1 : closed ? 1 : nu) + j * row) * 3;
        const a = (i + Math.max(0, j - 1) * row) * 3;
        const b = (i + Math.min(nv, j + 1) * row) * 3;
        const [ux, uy, uz] = [p[r] - p[l], p[r + 1] - p[l + 1], p[r + 2] - p[l + 2]];
        const [vx, vy, vz] = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]];
        const [x, y, z] = [vy * uz - vz * uy, vz * ux - vx * uz, vx * uy - vy * ux];
        const length = (Math.hypot(x, y, z) || 1) * this.facing;
        const k = (i + j * row) * 3;
        n[k] = x / length;
        n[k + 1] = y / length;
        n[k + 2] = z / length;
      }
    position.needsUpdate = true;
    normal.needsUpdate = true;
  }
}
