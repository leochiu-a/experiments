// The front-page picture (bundle 5008–5224): a copy of The Fold, folded in half, lying on another.
// The sheet is modelled in 3D: the bottom half lies flat, the top half (the flap) hinges on the fold.
// Each half's printed page is drawn flat into a buffer, then mapped onto the projected half in
// twelve affine strips. `turn` swings the paper round, `open` unfolds the flap, `tilt` leans it.

import { castShadow, clamp01, clearShadow, tone, toneGradient, type Painter, type Pose } from "../kit";

/** The pose the front picture rests in, and starts from when it is driven. */
export const FRONT_REST: Pose = { turn: -0.44, open: 0, tilt: 0 };

type Vec3 = readonly [number, number, number];
type Point = [number, number];
/** A point on a page half, in page units across (x) and down (y), to the picture. */
type PageMap = (across: number, down: number) => Point;

const LIGHT: Vec3 = [-0.3, 0.1, 0.95];
const STRIPS = 12;

// The two flat pages (flap and lower half) are drawn into these before being mapped.
let buffers: [HTMLCanvasElement, HTMLCanvasElement] | null = null;
function pageBuffers() {
  buffers ??= [document.createElement("canvas"), document.createElement("canvas")];
  return buffers;
}

export const front: Painter = (ctx, width, height, plate, pose = FRONT_REST, faces) => {
  const open = clamp01(pose.open);
  const sheetW = Math.min(width * 0.6, height * 0.88) * (1 - open * 0.12);
  const sheetH = sheetW * 0.7;
  const flapAngle = Math.PI * (1 - open);
  const turnCos = Math.cos(pose.turn);
  const turnSin = Math.sin(pose.turn);
  const lean = 0.3 + pose.tilt;
  const leanCos = Math.cos(lean);
  const leanSin = Math.sin(lean);
  const originX = width * (0.43 - pose.turn * 0.05);
  const originY = height * (0.81 - open * 0.3);
  const disc = {
    x: width * (0.74 + pose.turn * 0.07),
    y: height * 0.48,
    r: Math.min(width * 0.26, height * 0.6),
  };
  const focal = sheetW * 3.2;

  const rotate = (x: number, y: number, z: number): Vec3 => {
    const rx = x * turnCos + z * turnSin;
    const rz = -x * turnSin + z * turnCos;
    return [rx, y * leanCos - rz * leanSin, y * leanSin + rz * leanCos];
  };
  const project = (x: number, y: number, z: number): Point => {
    const r = rotate(x, y, z);
    const k = focal / (focal - r[2]);
    return [originX + r[0] * k, originY - r[1] * k];
  };
  /** How much ink a face with this normal takes from the light, and whether it faces us. */
  const shade = (normal: Vec3) => {
    const n = rotate(...normal);
    const facing = n[2] >= 0;
    const lit = (facing ? 1 : -1) * (n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
    return { coverage: 0.012 + 0.22 * (1 - Math.max(0, lit)) ** 1.6, front: facing };
  };
  const plane =
    (origin: Vec3, down: Vec3): PageMap =>
    (across, d) =>
      project(origin[0] + across + down[0] * d, origin[1] + down[1] * d, origin[2] + down[2] * d);
  const tracePage = (map: PageMap) => {
    ctx.beginPath();
    ctx.moveTo(...map(-sheetW / 2, 0));
    ctx.lineTo(...map(sheetW / 2, 0));
    ctx.lineTo(...map(sheetW / 2, sheetH));
    ctx.lineTo(...map(-sheetW / 2, sheetH));
    ctx.closePath();
  };

  const density = Math.max(1, Math.abs(ctx.getTransform().a) * 1.6);
  /** Draws a page flat into `buffer` (origin at the page's top centre), then maps it onto the picture. */
  const drawMapped = (
    map: PageMap,
    buffer: HTMLCanvasElement,
    draw: (page: CanvasRenderingContext2D) => void,
  ) => {
    const bufferW = Math.max(1, Math.ceil(sheetW * density));
    const bufferH = Math.max(1, Math.ceil(sheetH * density));
    if (buffer.width !== bufferW) buffer.width = bufferW;
    if (buffer.height !== bufferH) buffer.height = bufferH;
    const page = buffer.getContext("2d")!;
    page.setTransform(density, 0, 0, density, (sheetW / 2) * density, 0);
    draw(page);
    for (let strip = 0; strip < STRIPS; strip += 1) {
      const x0 = -sheetW / 2 + (strip * sheetW) / STRIPS;
      const x1 = x0 + sheetW / STRIPS;
      const mid = (x0 + x1) / 2;
      const top = map(mid, 0);
      const bottom = map(mid, sheetH);
      const left = map(x0, 0);
      const right = map(x1, 0);
      const ax = (right[0] - left[0]) / (x1 - x0);
      const ay = (right[1] - left[1]) / (x1 - x0);
      const bx = (bottom[0] - top[0]) / sheetH;
      const by = (bottom[1] - top[1]) / sheetH;
      const overlap = strip < STRIPS - 1 ? 1.2 : 0;
      const sourceX = (x0 + sheetW / 2) * density;
      const sourceW = Math.min(bufferW - sourceX, (x1 - x0 + overlap) * density);
      ctx.save();
      ctx.transform(ax, ay, bx, by, top[0] - ax * mid, top[1] - ay * mid);
      ctx.drawImage(buffer, sourceX, 0, sourceW, bufferH, x0, 0, sourceW / density, sheetH);
      ctx.restore();
    }
  };
  const fillPage = (page: CanvasRenderingContext2D) =>
    page.fillRect(-sheetW / 2 - 1, -1, sheetW + 2, sheetH + 2);

  const thickness = sheetW * 0.024;
  const lowerPage = plane([0, sheetH, 0], [0, -1, 0]);
  const underSheet = plane([0, sheetH, -thickness], [0, -1, 0]);
  const flap = plane([0, 0, -thickness], [0, -Math.cos(flapAngle), -Math.sin(flapAngle)]);
  const flapShade = shade([0, -Math.sin(flapAngle), Math.cos(flapAngle)]);
  const lowerShade = shade([0, 0, 1]);

  if (plate === "second") {
    ctx.fillStyle = tone(0.92);
    ctx.beginPath();
    ctx.arc(disc.x, disc.y, disc.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = tone(0);
    for (const map of [flap, underSheet, lowerPage]) {
      tracePage(map);
      ctx.fill();
    }
    return;
  }

  ctx.fillStyle = toneGradient(ctx, 0, 0, 0, height, [
    [0, 0.3],
    [1, 0.46],
  ]);
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = tone(0.03);
  ctx.beginPath();
  ctx.arc(disc.x, disc.y, disc.r, 0, Math.PI * 2);
  ctx.fill();

  const left = -sheetW / 2 + sheetW * 0.05;
  const measure = sheetW * 0.9;
  const [flapBuffer, lowerBuffer] = pageBuffers();

  castShadow(ctx, 0.6, height * 0.08, height * 0.035, height * 0.06);
  ctx.fillStyle = tone(flapShade.coverage);
  tracePage(flap);
  ctx.fill();
  clearShadow(ctx);
  drawMapped(flap, flapBuffer, (page) => {
    page.fillStyle = tone(flapShade.coverage);
    fillPage(page);
    if (!flapShade.front) {
      // The back of the flap: six columns of type seen from behind.
      page.fillStyle = tone(flapShade.coverage + 0.2);
      for (let column = 0; column < 6; column += 1)
        for (let line = 0; 0.08 + line * 0.05 < 0.94; line += 1)
          page.fillRect(
            left + column * measure * 0.17,
            sheetH * (0.08 + line * 0.05),
            measure * 0.15,
            sheetH * 0.02,
          );
    } else {
      // The bottom half of the front page, upside down as the flap opens: a picture and four columns.
      page.fillStyle = tone(0.34);
      page.fillRect(left, 0, measure * 0.64, sheetH * 0.2);
      for (let column = 0; column < 4; column += 1) {
        const x = left + column * measure * 0.255;
        const start = column < 3 ? 0.27 : 0.04;
        if (column < 3) {
          page.fillStyle = tone(0.9);
          page.fillRect(x, sheetH * 0.245, measure * (column === 1 ? 0.16 : 0.21), sheetH * 0.035);
        }
        page.fillStyle = tone(0.46);
        for (let line = 0; start + 0.06 + line * 0.034 < 0.94; line += 1)
          page.fillRect(
            x,
            sheetH * (start + 0.06 + line * 0.034),
            measure * (line % 6 === 5 ? 0.14 : 0.235),
            sheetH * 0.014,
          );
      }
    }
  });

  castShadow(ctx, 0.64, height * 0.08, height * 0.035, height * 0.06);
  ctx.fillStyle = tone(Math.min(0.7, lowerShade.coverage + 0.22));
  tracePage(underSheet);
  ctx.fill();
  clearShadow(ctx);
  drawMapped(lowerPage, lowerBuffer, (page) => {
    // The top half of the front page: masthead, rules, the lead headline, its picture and a column.
    page.fillStyle = toneGradient(page, 0, 0, 0, sheetH, [
      [0, lowerShade.coverage],
      [0.86, lowerShade.coverage + 0.012],
      [1, lowerShade.coverage + 0.1],
    ]);
    fillPage(page);
    page.fillStyle = tone(0.96);
    page.textAlign = "center";
    page.textBaseline = "alphabetic";
    page.font = `400 ${sheetW * 0.17}px ${faces.mast}`;
    page.fillText("The Fold", 0, sheetH * 0.21);
    page.fillRect(left, sheetH * 0.255, measure, sheetH * 0.008);
    page.fillRect(left, sheetH * 0.3, measure, sheetH * 0.008);
    page.fillStyle = tone(0.5);
    page.fillRect(left, sheetH * 0.272, measure * 0.18, sheetH * 0.016);
    page.fillRect(left + measure * 0.82, sheetH * 0.272, measure * 0.18, sheetH * 0.016);
    page.fillStyle = tone(0.94);
    page.textAlign = "left";
    page.font = `700 ${sheetW * 0.072}px ${faces.hed}`;
    page.fillText("Best stories move to the top half", left, sheetH * 0.42, measure);

    const pictureTop = sheetH * 0.48;
    const pictureW = measure * 0.64;
    const pictureH = sheetH * 0.52;
    page.fillStyle = tone(0.34);
    page.fillRect(left, pictureTop, pictureW, pictureH + 2);
    page.fillStyle = tone(0.62);
    page.beginPath();
    page.arc(left + pictureW * 0.72, pictureTop + pictureH * 0.46, pictureH * 0.36, 0, Math.PI * 2);
    page.fill();
    // The picture on the page is of the paper itself.
    page.save();
    page.beginPath();
    page.rect(left, pictureTop, pictureW, pictureH + 2);
    page.clip();
    page.translate(left + pictureW * 0.42, pictureTop + pictureH * 0.18);
    page.rotate(-0.07);
    page.fillStyle = tone(0);
    page.fillRect(-pictureW * 0.33, 0, pictureW * 0.66, pictureH * 1.2);
    page.fillStyle = tone(0.9);
    page.fillRect(-pictureW * 0.15, pictureH * 0.08, pictureW * 0.3, pictureH * 0.09);
    page.fillRect(-pictureW * 0.29, pictureH * 0.25, pictureW * 0.5, pictureH * 0.06);
    page.restore();

    const columnX = left + measure * 0.68;
    page.fillStyle = tone(0.9);
    page.fillRect(columnX, pictureTop, measure * 0.3, sheetH * 0.04);
    page.fillRect(columnX, pictureTop + sheetH * 0.06, measure * 0.2, sheetH * 0.04);
    page.fillStyle = tone(0.4);
    for (let line = 0; line < 11; line += 1)
      page.fillRect(
        columnX,
        pictureTop + sheetH * (0.14 + line * 0.034),
        measure * (line % 5 === 4 ? 0.2 : 0.32),
        sheetH * 0.014,
      );
  });
};
