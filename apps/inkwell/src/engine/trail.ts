import * as THREE from "three";

const W = 64;
const H = 40;

/** A coarse wake behind the pointer; panel borders swell and drip where it has passed. */
export class Trail {
  private data = new Uint8Array(W * H * 4);
  private field = new Float32Array(W * H);
  private next = new Float32Array(W * H);
  private last: { x: number; y: number } | null = null;
  texture = new THREE.DataTexture(this.data, W, H);
  speed = 0;
  constructor() {
    this.texture.magFilter = this.texture.minFilter = THREE.LinearFilter;
  }
  /** x, y in 0..1 from the bottom left. */
  move(x: number, y: number) {
    const from = this.last ?? { x, y };
    this.last = { x, y };
    const d = Math.hypot(x - from.x, y - from.y);
    this.speed = Math.min(1, this.speed + d * 4);
    const steps = Math.ceil(d * 60);
    for (let s = 1; s <= steps; s++) {
      const [cx, cy] = [(from.x + ((x - from.x) * s) / steps) * W, (from.y + ((y - from.y) * s) / steps) * H];
      for (let j = -3; j <= 3; j++)
        for (let i = -3; i <= 3; i++) {
          const [gx, gy] = [Math.round(cx) + i, Math.round(cy) + j];
          if (gx < 0 || gy < 0 || gx >= W || gy >= H) continue;
          const k = gx + gy * W;
          this.field[k] = Math.min(
            1,
            this.field[k] + 0.35 * Math.exp(-((gx - cx) ** 2 + (gy - cy) ** 2) / 3),
          );
        }
    }
  }
  update(dt: number) {
    this.speed *= Math.exp(-dt * 4);
    const { field, next, data } = this;
    const fade = Math.exp(-dt * 1.7);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const k = x + y * W;
        const l = field[x > 0 ? k - 1 : k];
        const r = field[x < W - 1 ? k + 1 : k];
        const u = field[y < H - 1 ? k + W : k];
        const d = field[y > 0 ? k - W : k];
        next[k] = (field[k] * 0.8 + (l + r + u + d) * 0.05) * fade;
        data[k * 4] = next[k] * 255;
      }
    [this.field, this.next] = [next, field];
    this.texture.needsUpdate = true;
  }
}
