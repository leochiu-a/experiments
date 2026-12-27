// Lettering: speech, captions and noises.
import { curve, INK, oval, PAPER, poly, type Pen, type Pt } from "./pen";

export const HAND = '"Grandstander Variable"';
export const FAT = '"Bagel Fat One"';
/** Every face a canvas draws with: canvas text never starts a download by itself. */
export const FACES = [`700 40px ${HAND}`, `400 40px ${FAT}`];

function lines(p: Pen, text: string, size: number, wide: number) {
  p.ctx.font = `700 ${size}px ${HAND}`;
  const out: string[] = [];
  for (const word of text.toUpperCase().split(" ")) {
    const longer = `${out.at(-1) ?? ""} ${word}`.trim();
    if (out.length && p.ctx.measureText(longer).width <= wide) out[out.length - 1] = longer;
    else out.push(word);
  }
  return { rows: out, width: Math.max(...out.map((row) => p.ctx.measureText(row).width)) };
}

function write(p: Pen, rows: string[], x: number, y: number, size: number, color: string) {
  p.ctx.fillStyle = color;
  p.ctx.textAlign = "center";
  p.ctx.textBaseline = "middle";
  rows.forEach((row, i) =>
    p.ctx.fillText(row, x, y + (i - (rows.length - 1) / 2) * size * 1.02 + size * 0.06),
  );
}

/** Speech round (x, y), at most `wide` across, with its tail pointing to `to`. */
export function bubble(p: Pen, text: string, x: number, y: number, to: Pt, wide = 330, size = 40) {
  const { rows, width } = lines(p, text, size, wide);
  const [rx, ry] = [width / 2 + size * 0.85, (rows.length * size * 1.02) / 2 + size * 0.62];
  const body: Pt[] = oval(x, y, rx, ry).map(([px, py]) => {
    // Between an oval and a box, as a lettered bubble is.
    const [ux, uy] = [(px - x) / rx, (py - y) / ry];
    const k = 1 / Math.max(0.0001, (Math.abs(ux) ** 3 + Math.abs(uy) ** 3) ** (1 / 3));
    return [x + ux * k * rx * 0.97, y + uy * k * ry * 0.97];
  });
  const angle = Math.atan2(to[1] - y, to[0] - x);
  const [nx, ny] = [-Math.sin(angle), Math.cos(angle)];
  const root: Pt = [x + Math.cos(angle) * rx * 0.55, y + Math.sin(angle) * ry * 0.55];
  const tail = [
    ...curve([
      [root[0] + nx * 20, root[1] + ny * 20],
      [(root[0] + to[0]) / 2 + nx * 20, (root[1] + to[1]) / 2 + ny * 14],
      to,
    ]),
    ...curve([to, [(root[0] + to[0]) / 2, (root[1] + to[1]) / 2], [root[0] - nx * 20, root[1] - ny * 20]]),
  ];
  p.shape(tail, PAPER);
  p.shape(body, PAPER);
  p.shape(tail, PAPER, { lw: 0 });
  write(p, rows, x, y, size, INK);
}

/** A caption on a strip of paper, by its top left corner. */
export function caption(p: Pen, text: string, x: number, y: number, size = 38) {
  const { rows, width } = lines(p, text, size, 1000);
  const [w, h] = [width + size * 1.1, size * 1.75];
  p.shape(
    poly([
      [x, y + 4],
      [x + w, y - 3],
      [x + w + 5, y + h],
      [x - 4, y + h + 5],
    ]),
    PAPER,
  );
  write(p, rows, x + w / 2, y + h / 2, size, INK);
}

/** A noise in fat letters that jump about by themselves. */
export function noise(p: Pen, text: string, x: number, y: number, size: number, fill: string, turn = 0) {
  const { ctx } = p;
  const letters = [...text.toUpperCase()];
  p.at(x, y, 1, turn, () => {
    ctx.font = `400 ${size}px ${FAT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    const widths = letters.map((letter) => ctx.measureText(letter).width);
    const total = widths.reduce((a, b) => a + b, 0);
    for (const pass of ["ink", "fill"]) {
      let at = -total / 2;
      letters.forEach((letter, i) => {
        const hop = Math.sin(p.beat * 2.1 + i * 1.9);
        p.at(at + widths[i] / 2, hop * size * 0.05, 1, hop * 0.07, () => {
          if (pass === "ink") {
            ctx.strokeStyle = INK;
            ctx.lineWidth = size * 0.2;
            ctx.strokeText(letter, 0, 0);
            ctx.fillStyle = INK;
            ctx.fillText(letter, size * 0.05, size * 0.09);
          } else {
            ctx.fillStyle = fill;
            ctx.fillText(letter, 0, 0);
          }
        });
        at += widths[i];
      });
    }
  });
}

/** Short strokes round a point: surprise, effort, light. */
export function burst(
  p: Pen,
  x: number,
  y: number,
  from: number,
  to: number,
  count: number,
  color = INK,
  lw = 7,
) {
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2 + 0.2 * Math.sin(p.beat + i);
    const far = to * (0.86 + 0.14 * Math.sin(i * 2.7 + p.beat * 2));
    p.line(
      [
        [x + Math.cos(a) * from, y + Math.sin(a) * from],
        [x + Math.cos(a) * far, y + Math.sin(a) * far],
      ],
      lw,
      color,
    );
  }
}

/** A four- or five-pointed star with soft corners. */
export function spark(x: number, y: number, r: number, points = 5, turn = 0, waist = 0.5): Pt[] {
  return Array.from({ length: points * 2 }, (_, i): Pt => {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2 + turn;
    const reach = i % 2 ? r * waist : r;
    return [x + Math.cos(a) * reach, y + Math.sin(a) * reach];
  });
}
