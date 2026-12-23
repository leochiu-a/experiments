// The lead pictures of pages 2–5 (bundle 5224–5495): the web, the blue pencil, the leads and the
// scissors. The last three are "desk figures": scrolling poses them (see `desk-pose.ts`), and with
// no pose they rest in the still the original prints.

import { castShadow, clamp01, clearShadow, seeded, tone, toneGradient, type Painter } from "../kit";

/** A reel of paper feeding a press: the web comes off the reel and turns down over a roller. */
export const web: Painter = (ctx, width, height, plate) => {
  if (plate !== "k") return;
  ctx.fillStyle = toneGradient(ctx, 0, 0, 0, height, [
    [0, 0.1],
    [1, 0.3],
  ]);
  ctx.fillRect(0, 0, width, height);

  const reelR = height * 0.4;
  const reelX = Math.max(width * 0.27, reelR + height * 0.08);
  const reelY = height * 0.54;
  const rollerR = height * 0.17;
  const rollerX = width * 0.8;
  const rollerY = height * 0.5;
  const paper = height * 0.035;

  // The web, from the top of the reel over the roller and down out of the picture.
  castShadow(ctx, 0.45, height * 0.06, 0, height * 0.05);
  ctx.fillStyle = tone(0.02);
  ctx.beginPath();
  ctx.moveTo(reelX, reelY - reelR);
  ctx.lineTo(rollerX, rollerY - rollerR);
  ctx.arc(rollerX, rollerY, rollerR, -Math.PI / 2, 0);
  ctx.lineTo(rollerX + rollerR, height);
  ctx.lineTo(rollerX + rollerR - paper, height);
  ctx.lineTo(rollerX + rollerR - paper, rollerY);
  ctx.arc(rollerX, rollerY, rollerR - paper, 0, -Math.PI / 2, true);
  ctx.lineTo(reelX, reelY - reelR + paper);
  ctx.closePath();
  ctx.fill();
  clearShadow(ctx);

  const roller = ctx.createRadialGradient(
    rollerX - rollerR * 0.3,
    rollerY - rollerR * 0.3,
    rollerR * 0.1,
    rollerX,
    rollerY,
    rollerR,
  );
  roller.addColorStop(0, tone(0.35));
  roller.addColorStop(1, tone(0.9));
  ctx.fillStyle = roller;
  ctx.beginPath();
  ctx.arc(rollerX, rollerY, rollerR - paper, 0, Math.PI * 2);
  ctx.fill();

  castShadow(ctx, 0.5, height * 0.08, height * 0.02, height * 0.06);
  const reel = ctx.createRadialGradient(
    reelX - reelR * 0.25,
    reelY - reelR * 0.3,
    reelR * 0.1,
    reelX,
    reelY,
    reelR,
  );
  reel.addColorStop(0, tone(0));
  reel.addColorStop(1, tone(0.16));
  ctx.fillStyle = reel;
  ctx.beginPath();
  ctx.arc(reelX, reelY, reelR, 0, Math.PI * 2);
  ctx.fill();
  clearShadow(ctx);

  // The wound paper's rings, then the core.
  ctx.strokeStyle = tone(0.34);
  ctx.lineWidth = Math.max(1, height * 0.012);
  for (let ring = 0.38; ring < 1; ring += 0.155) {
    ctx.beginPath();
    ctx.arc(reelX, reelY, reelR * ring, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = tone(0.6);
  ctx.beginPath();
  ctx.arc(reelX, reelY, reelR * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = tone(0.96);
  ctx.beginPath();
  ctx.arc(reelX, reelY, reelR * 0.15, 0, Math.PI * 2);
  ctx.fill();
};

/** A blue pencil across a typed manuscript; `open` is how far along the line it has struck. */
export const markup: Painter = (ctx, width, height, plate, pose) => {
  const reach = clamp01(pose?.open ?? 0.62);
  const length = Math.min(width * 0.78, height * 3.2);
  const thickness = length * 0.085;
  const angle = Math.PI - 0.36;
  const strikeY = height * 0.68 + height * 0.086;
  const strikeFrom = width * 0.12;
  const tipX = strikeFrom + width * 0.62 * reach;

  if (plate === "k") {
    ctx.fillStyle = tone(0.03);
    ctx.fillRect(0, 0, width, height);
    const random = seeded(7);
    ctx.fillStyle = tone(0.36);
    for (let row = 0; row < 6; row += 1) {
      const y = height * (0.14 + row * 0.135);
      let x = width * 0.06;
      while (x < width * 0.92) {
        const word = width * (0.03 + random() * 0.07);
        if (x + word > width * 0.94) break;
        ctx.fillRect(x, y, word, height * 0.055);
        x += word + width * 0.014;
      }
    }
    ctx.fillStyle = tone(0.95);
    ctx.fillRect(width * 0.1, height * 0.275 + height * 0.018, width * 0.2, height * 0.02);
  }

  ctx.save();
  ctx.translate(tipX - (length / 2) * Math.cos(angle), strikeY - (length / 2) * Math.sin(angle));
  ctx.rotate(angle);
  const end = -length / 2;
  const point = length * 0.13;
  const shoulder = length / 2 - point;
  if (plate === "k") {
    castShadow(ctx, 0.5, height * 0.07, height * 0.02, height * 0.09);
    ctx.fillStyle = tone(0.3);
    ctx.fillRect(end, -thickness / 2, length - point * 0.4, thickness);
    clearShadow(ctx);
    // Three facets of the barrel, light to dark.
    ctx.fillStyle = tone(0.06);
    ctx.fillRect(end, -thickness / 2, shoulder - end, thickness / 3);
    ctx.fillStyle = tone(0.2);
    ctx.fillRect(end, -thickness / 6, shoulder - end, thickness / 3);
    ctx.fillStyle = tone(0.46);
    ctx.fillRect(end, thickness / 6, shoulder - end, thickness / 3);
    // The sharpened wood.
    ctx.fillStyle = toneGradient(ctx, 0, -thickness / 2, 0, thickness / 2, [
      [0, 0.04],
      [1, 0.3],
    ]);
    ctx.beginPath();
    ctx.moveTo(shoulder, -thickness / 2);
    ctx.lineTo(length / 2, 0);
    ctx.lineTo(shoulder, thickness / 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = tone(0.75);
    ctx.fillRect(end, -thickness / 2, length * 0.035, thickness);
  } else {
    // The blue: the painted barrel and the lead.
    ctx.fillStyle = tone(0.88);
    ctx.fillRect(end + length * 0.035, -thickness / 2, shoulder - end - length * 0.035, thickness);
    ctx.beginPath();
    ctx.moveTo(length / 2 - point * 0.38, -thickness * 0.19);
    ctx.lineTo(length / 2, 0);
    ctx.lineTo(length / 2 - point * 0.38, thickness * 0.19);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  if (plate === "second") {
    ctx.fillStyle = tone(0.9);
    ctx.fillRect(strikeFrom, strikeY - height * 0.011, Math.max(0, tipX - strikeFrom), height * 0.022);
  }
};

/** Four lines of metal type with leads between; `open` is how far the second lead is in. */
export const leading: Painter = (ctx, width, height, plate, pose) => {
  if (plate !== "k") return;
  const leaded = clamp01(pose?.open ?? 1);
  ctx.fillStyle = toneGradient(ctx, 0, 0, 0, height, [
    [0, 0.1],
    [1, 0.22],
  ]);
  ctx.fillRect(0, 0, width, height);

  const random = seeded(21);
  const body = height * 0.135;
  const lead = height * 0.05 * leaded;
  const space = height * 0.03 * leaded;
  const step = body + lead + space;
  const top = (height - (4 * step - lead - space)) / 2;
  const left = width * 0.07;
  const right = width * 0.9;
  for (let line = 0; line < 4; line += 1) {
    const y = top + line * step;
    let x = left;
    while (x < right - width * 0.012) {
      const sort = Math.min(width * (0.012 + random() * 0.022), right - x);
      ctx.fillStyle = toneGradient(ctx, 0, y, 0, y + body, [
        [0, 0.62],
        [0.2, 0.86],
        [1, 0.95],
      ]);
      ctx.fillRect(x, y, sort - 1, body);
      x += sort;
      if (random() < 0.17) x += width * 0.012;
    }
    if (line === 3 || lead < 0.5) continue;
    const drawnOut = line === 1;
    ctx.save();
    if (drawnOut) {
      ctx.translate(width * (0.05 + 0.62 * (1 - leaded)), height * 0.012 * leaded);
      ctx.rotate(0.035);
      castShadow(ctx, 0.6, height * 0.06, 0, height * 0.045);
    }
    ctx.fillStyle = toneGradient(ctx, 0, y + body, 0, y + body + lead + height * 0.02, [
      [0, 0],
      [0.6, 0.03],
      [1, 0.2],
    ]);
    ctx.fillRect(left, y + body + space * 0.4, right - left, lead);
    ctx.restore();
    clearShadow(ctx);
  }
};

/** Editor's scissors on a dashed cutting line; `open` moves them along it, snipping as they go. */
export const cut: Painter = (ctx, width, height, plate, pose) => {
  if (plate !== "k") return;
  const along = clamp01(pose?.open ?? 0.5);
  const gape = pose ? 0.03 + 0.2 * Math.abs(Math.cos(along * Math.PI * 3)) : 0.2;
  ctx.fillStyle = tone(0.03);
  ctx.fillRect(0, 0, width, height);

  const random = seeded(3);
  ctx.fillStyle = tone(0.24);
  for (const row of [0.14, 0.27, 0.68, 0.81]) {
    let x = width * 0.06;
    while (x < width * 0.92) {
      const word = width * (0.03 + random() * 0.07);
      if (x + word > width * 0.94) break;
      ctx.fillRect(x, height * row, word, height * 0.05);
      x += word + width * 0.014;
    }
  }

  const size = Math.min(width * 0.36, height * 1.25);
  const pivotX = width * (0.3 + 0.28 * along);
  const pivotY = height * 0.5;
  // The dashes still to cut, ahead of the blades; behind them, the cut.
  ctx.fillStyle = tone(0.7);
  for (let x = width * 0.05; x < width * 0.95; x += width * 0.03)
    if (x > pivotX + size * 0.5)
      ctx.fillRect(x, height * 0.5 - height * 0.008, width * 0.016, height * 0.016);
  ctx.fillStyle = tone(0.55);
  ctx.fillRect(0, height * 0.5 - height * 0.012, Math.max(0, pivotX - size * 0.1), height * 0.024);

  const half = (side: 1 | -1) => {
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(side * gape);
    castShadow(ctx, 0.45, height * 0.05, height * 0.015, height * 0.06);
    ctx.fillStyle = toneGradient(
      ctx,
      0,
      -size * 0.07,
      0,
      size * 0.07,
      side > 0
        ? [
            [0, 0.3],
            [1, 0.8],
          ]
        : [
            [0, 0.75],
            [1, 0.35],
          ],
    );
    // The blade.
    ctx.beginPath();
    ctx.moveTo(-size * 0.1, -side * size * 0.055);
    ctx.lineTo(size * 1.02, side * size * 0.005);
    ctx.lineTo(-size * 0.1, side * size * 0.075);
    ctx.closePath();
    ctx.fill();
    // The shank and the bow.
    ctx.strokeStyle = tone(0.9);
    ctx.lineWidth = size * 0.075;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-size * 0.08, side * size * 0.01);
    ctx.lineTo(-size * 0.42, -side * size * 0.02);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-size * 0.64, -side * size * 0.045, size * 0.2, size * 0.135, side * 0.1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    clearShadow(ctx);
  };
  half(1);
  half(-1);
  ctx.fillStyle = tone(0.96);
  ctx.beginPath();
  ctx.arc(pivotX, pivotY, size * 0.045, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = tone(0.2);
  ctx.beginPath();
  ctx.arc(pivotX, pivotY, size * 0.018, 0, Math.PI * 2);
  ctx.fill();
};
