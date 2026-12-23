// How the pointer stirs the page: a velocity every 36 px, laid on where the mouse goes and fading
// within a quarter of a second. Small enough to keep on the processor.

const SIZE = 36;
const REACH = 0.055;

export class Field {
  cols = 1;
  rows = 1;
  data = new Float32Array(2);
  active = false;
  private last?: { x: number; y: number };

  resize(width: number, height: number) {
    this.cols = Math.ceil(width / SIZE);
    this.rows = Math.ceil(height / SIZE);
    this.data = new Float32Array(this.cols * this.rows * 2);
  }

  move(x: number, y: number) {
    const { last } = this;
    this.last = { x, y };
    if (!last) return;
    const dx = Math.max(-90, Math.min(90, x - last.x));
    const dy = Math.max(-90, Math.min(90, y - last.y));
    const long = Math.max(this.cols, this.rows);
    for (let row = 0; row < this.rows; row++)
      for (let col = 0; col < this.cols; col++) {
        const u = (col + 0.5 - x / SIZE) / long;
        const v = (row + 0.5 - y / SIZE) / long;
        const near = Math.exp(-(u * u + v * v) / (REACH * REACH)) * 0.022;
        const i = (row * this.cols + col) * 2;
        this.data[i] = Math.max(-1, Math.min(1, this.data[i] + dx * near));
        this.data[i + 1] = Math.max(-1, Math.min(1, this.data[i + 1] + dy * near));
      }
    this.active = true;
  }

  fade(seconds: number) {
    if (!this.active) return;
    const keep = 1 - Math.min(0.5, seconds * 4);
    let most = 0;
    for (let i = 0; i < this.data.length; i++) {
      this.data[i] *= keep;
      most = Math.max(most, Math.abs(this.data[i]));
    }
    if (most < 0.004) {
      this.data.fill(0);
      this.active = false;
    }
  }
}
