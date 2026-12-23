import { LOGO_PATH } from "@/lib/logo";

// The circle as an engineer sees it: dashed outline, handles, construction lines. Drawn over the page, by the wait
// at the start and again where the story explains how round it is.

export type Ring = {
  x: number;
  y: number;
  outer: number;
  inner: number;
  /** From a circle (0) towards a square (1). */
  square?: number;
  alpha?: number;
  handles?: number;
  guides?: number;
  /** A pie of it that is filled, from the top, 0 to 1. */
  fill?: number;
};

const ORANGE = "#f08a3c";
const CREAM = "255,237,215";
const KAPPA = 0.5523;

function outline(c: CanvasRenderingContext2D, x: number, y: number, r: number, k: number) {
  c.moveTo(x, y - r);
  c.bezierCurveTo(x + r * k, y - r, x + r, y - r * k, x + r, y);
  c.bezierCurveTo(x + r, y + r * k, x + r * k, y + r, x, y + r);
  c.bezierCurveTo(x - r * k, y + r, x - r, y + r * k, x - r, y);
  c.bezierCurveTo(x - r, y - r * k, x - r * k, y - r, x, y - r);
  c.closePath();
}

export class Curve {
  private c: CanvasRenderingContext2D;
  private logo = new Path2D(LOGO_PATH);
  private w = 0;
  private h = 0;
  private clean = true;

  constructor(private canvas: HTMLCanvasElement) {
    this.c = canvas.getContext("2d")!;
  }

  size(w: number, h: number) {
    const ratio = Math.min(2, devicePixelRatio || 1);
    this.w = w;
    this.h = h;
    this.canvas.width = Math.round(w * ratio);
    this.canvas.height = Math.round(h * ratio);
    this.c.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.clean = true;
  }

  clear() {
    if (!this.clean) this.c.clearRect(0, 0, this.w, this.h);
    this.clean = true;
  }

  ring({ x, y, outer, inner, square = 0, alpha = 1, handles = 1, guides = 1, fill = 0 }: Ring) {
    if (alpha < 0.004) return;
    const { c, w, h } = this;
    this.clean = false;
    c.save();
    c.globalAlpha = alpha;
    c.lineWidth = 1;
    if (guides > 0.01) {
      const reach = Math.max(outer * 2.6, 180);
      for (const r of [outer, inner])
        for (const s of [-1, 1]) {
          for (const [x0, y0, x1, y1] of [
            [x + s * r, Math.max(0, y - reach), x + s * r, Math.min(h, y + reach)],
            [Math.max(0, x - reach), y + s * r, Math.min(w, x + reach), y + s * r],
          ]) {
            const g = c.createLinearGradient(x0, y0, x1, y1);
            g.addColorStop(0, `rgba(${CREAM},0)`);
            g.addColorStop(0.5, `rgba(${CREAM},${0.2 * guides})`);
            g.addColorStop(1, `rgba(${CREAM},0)`);
            c.strokeStyle = g;
            c.beginPath();
            c.moveTo(x0, y0);
            c.lineTo(x1, y1);
            c.stroke();
          }
        }
    }
    const k = KAPPA + square * 0.36;
    if (fill > 0) {
      c.save();
      c.beginPath();
      c.moveTo(x, y);
      c.arc(x, y, outer * 2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * fill);
      c.closePath();
      c.clip();
      c.beginPath();
      outline(c, x, y, outer, k);
      outline(c, x, y, inner, k);
      c.fillStyle = `rgba(${CREAM},0.16)`;
      c.fill("evenodd");
      c.restore();
    }
    c.setLineDash([2, 2]);
    c.strokeStyle = `rgba(${CREAM},0.95)`;
    for (const r of [outer, inner]) {
      c.beginPath();
      outline(c, x, y, r, k);
      c.stroke();
    }
    c.setLineDash([]);
    if (handles > 0.01) {
      c.globalAlpha = alpha * handles;
      c.strokeStyle = c.fillStyle = ORANGE;
      for (const r of [outer, inner]) {
        const l = r * k;
        c.beginPath();
        for (const s of [-1, 1]) {
          c.moveTo(x - l, y + s * r);
          c.lineTo(x + l, y + s * r);
          c.moveTo(x + s * r, y - l);
          c.lineTo(x + s * r, y + l);
        }
        c.stroke();
        c.beginPath();
        for (const s of [-1, 1])
          for (const t of [-1, 0, 1]) {
            const d = t ? 2 : 2.6;
            for (const [px, py] of [
              [x + t * l, y + s * r],
              [x + s * r, y + t * l],
            ]) {
              c.moveTo(px + d, py);
              c.arc(px, py, d, 0, Math.PI * 2);
            }
          }
        c.fill();
      }
    }
    c.restore();
  }

  /** The word, filled, with its upper left corner at a place and `scale` pixels to a unit. */
  word(x: number, y: number, scale: number, alpha: number) {
    if (alpha < 0.004) return;
    const { c } = this;
    this.clean = false;
    c.save();
    c.globalAlpha = alpha;
    c.fillStyle = `rgb(${CREAM})`;
    c.translate(x, y);
    c.scale(scale, scale);
    c.fill(this.logo, "evenodd");
    c.restore();
  }
}
