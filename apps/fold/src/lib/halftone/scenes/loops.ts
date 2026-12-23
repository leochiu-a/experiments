// The small looping pictures (bundle 5591–6087). Each loop is posed with `open` going 0 → 1 once
// per loop; with no pose (motion off) each draws the still frame the original prints.

import {
  castShadow,
  clamp01,
  clearShadow,
  smooth,
  tone,
  toneGradient,
  typeRows,
  wordRun,
  type Painter,
} from "../kit";

/** A clock over a column of type, its hands going round. */
export const clock: Painter = (ctx, width, height, plate, pose) => {
  if (plate !== "k") return;
  const time = pose ? pose.open : 0.847;
  ctx.fillStyle = tone(0.03);
  ctx.fillRect(0, 0, width, height);
  typeRows(ctx, width, height, [0.12, 0.28, 0.44, 0.6, 0.76], 11, 0.26);

  const r = Math.min(height * 0.41, width * 0.32);
  const cx = width / 2;
  const cy = height / 2;
  castShadow(ctx, 0.5, r * 0.3, r * 0.06, r * 0.14);
  ctx.fillStyle = tone(0.96);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  clearShadow(ctx);
  ctx.fillStyle = tone(0);
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.84, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = tone(0.9);
  ctx.lineCap = "butt";
  for (let hour = 0; hour < 12; hour += 1) {
    const a = (hour / 12) * Math.PI * 2;
    const quarter = hour % 3 === 0;
    const inner = quarter ? 0.58 : 0.68;
    ctx.lineWidth = r * (quarter ? 0.09 : 0.05);
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * r * inner, cy - Math.cos(a) * r * inner);
    ctx.lineTo(cx + Math.sin(a) * r * 0.78, cy - Math.cos(a) * r * 0.78);
    ctx.stroke();
  }
  const hand = (turns: number, length: number, weight: number) => {
    const a = turns * Math.PI * 2;
    ctx.lineWidth = r * weight;
    ctx.beginPath();
    ctx.moveTo(cx - Math.sin(a) * r * 0.1, cy + Math.cos(a) * r * 0.1);
    ctx.lineTo(cx + Math.sin(a) * r * length, cy - Math.cos(a) * r * length);
    ctx.stroke();
  };
  ctx.strokeStyle = tone(0.97);
  ctx.lineCap = "round";
  hand(time, 0.4, 0.15);
  hand((time * 12) % 1, 0.64, 0.1);
  ctx.fillStyle = tone(0.97);
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.1, 0, Math.PI * 2);
  ctx.fill();
};

/** A column of type; a word is struck out in blue pencil and the right one written in above. */
export const correct: Painter = (ctx, width, height, plate, pose) => {
  const time = pose ? pose.open : 0.8;
  const strike = clamp01(time / 0.26);
  const write = clamp01((time - 0.34) / 0.3);
  const size = Math.min(width, height * 2.2);
  const wordW = size * 0.3;
  const wordX = width / 2 - wordW * 0.62;
  const wordY = height * 0.56;
  const wordH = height * 0.075;

  if (plate === "k") {
    ctx.fillStyle = tone(0.03);
    ctx.fillRect(0, 0, width, height);
    typeRows(ctx, width, height, [0.1, 0.24, 0.56, 0.72, 0.86], 17, 0.28, 0.075);
    ctx.fillStyle = tone(0);
    ctx.fillRect(wordX - size * 0.03, wordY - height * 0.02, wordW + size * 0.06, wordH + height * 0.04);
    ctx.fillStyle = tone(0.72);
    ctx.fillRect(wordX, wordY, wordW, wordH);
    return;
  }

  ctx.fillStyle = tone(0.96);
  ctx.strokeStyle = tone(0.96);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (strike > 0)
    ctx.fillRect(
      wordX - size * 0.035,
      wordY + wordH / 2 - height * 0.022,
      (wordW + size * 0.07) * strike,
      height * 0.044,
    );
  if (write <= 0) return;

  // The caret, then the new word written in a wave above the line.
  const caretX = wordX + wordW + size * 0.06;
  ctx.lineWidth = height * 0.036;
  ctx.beginPath();
  ctx.moveTo(caretX - size * 0.035, wordY + wordH + height * 0.07);
  ctx.lineTo(caretX, wordY + wordH * 0.2);
  ctx.lineTo(caretX + size * 0.035, wordY + wordH + height * 0.07);
  ctx.stroke();
  const penX = wordX + wordW * 0.35;
  const written = size * 0.36 * write;
  ctx.lineWidth = height * 0.04;
  ctx.beginPath();
  for (let step = 0; step <= 40; step += 1) {
    const d = (step / 40) * written;
    const x = penX + d;
    const y =
      height * 0.42 - Math.sin((d / size) * 58) * height * 0.045 - Math.sin((d / size) * 21) * height * 0.012;
    if (step === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
};

/** A candle burning in the dark, its flame moving. */
export const candle: Painter = (ctx, width, height, plate, pose) => {
  const time = pose ? pose.open : 0.1;
  const phase = Math.PI * 2 * time;
  const sway = 0.12 * Math.sin(phase * 3) + 0.06 * Math.sin(phase * 7 + 1);
  const flare = 1 + 0.1 * Math.sin(phase * 5 + 0.6) + 0.05 * Math.sin(phase * 11);
  const size = Math.min(height, width * 0.8);
  const cx = width / 2;
  const base = height * 0.9;
  const candleW = size * 0.17;
  const candleH = size * 0.34;
  const candleTop = base - candleH;
  const flameBase = candleTop - size * 0.04;
  const flameH = size * 0.3 * flare;
  const flameW = size * 0.085;
  const lean = sway * flameH;
  const traceFlame = () => {
    ctx.beginPath();
    ctx.moveTo(cx, flameBase + flameW * 0.3);
    ctx.bezierCurveTo(
      cx + flameW * 1.6,
      flameBase - flameH * 0.12,
      cx + flameW * 0.7 + lean * 0.6,
      flameBase - flameH * 0.6,
      cx + lean,
      flameBase - flameH,
    );
    ctx.bezierCurveTo(
      cx - flameW * 0.7 + lean * 0.6,
      flameBase - flameH * 0.6,
      cx - flameW * 1.6,
      flameBase - flameH * 0.12,
      cx,
      flameBase + flameW * 0.3,
    );
    ctx.closePath();
  };

  if (plate === "k") {
    const reach = Math.max(width * 0.5, height * 0.8) * (1 + 0.05 * Math.sin(phase * 5 + 0.6));
    const dark = ctx.createRadialGradient(
      cx + lean * 0.4,
      flameBase - flameH * 0.4,
      size * 0.04,
      cx,
      flameBase - flameH * 0.4,
      reach,
    );
    dark.addColorStop(0, tone(0.1));
    dark.addColorStop(0.3, tone(0.5));
    dark.addColorStop(1, tone(0.94));
    ctx.fillStyle = dark;
    ctx.fillRect(0, 0, width, height);
    // The saucer, the candle and its top.
    ctx.fillStyle = tone(0.3);
    ctx.beginPath();
    ctx.ellipse(cx, base, size * 0.24, size * 0.05, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = toneGradient(ctx, 0, candleTop, 0, base, [
      [0, 0],
      [0.5, 0.12],
      [1, 0.42],
    ]);
    ctx.fillRect(cx - candleW / 2, candleTop, candleW, candleH);
    ctx.fillStyle = tone(0);
    ctx.beginPath();
    ctx.ellipse(cx, candleTop, candleW / 2, size * 0.022, 0, 0, Math.PI * 2);
    ctx.fill();
    // The wick, then the flame knocked out of the black.
    ctx.strokeStyle = tone(0.97);
    ctx.lineWidth = size * 0.022;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx, candleTop);
    ctx.lineTo(cx + lean * 0.08, flameBase - size * 0.01);
    ctx.stroke();
    ctx.fillStyle = tone(0);
    traceFlame();
    ctx.fill();
    return;
  }

  const glow = ctx.createRadialGradient(
    cx + lean * 0.4,
    flameBase - flameH * 0.45,
    0,
    cx + lean * 0.4,
    flameBase - flameH * 0.45,
    size * 0.42,
  );
  glow.addColorStop(0, tone(0.55));
  glow.addColorStop(1, tone(0));
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = tone(0.97);
  traceFlame();
  ctx.fill();
};

/** A reading glass going to and fro over a column of type. */
export const glass: Painter = (ctx, width, height, plate, pose) => {
  if (plate !== "k") return;
  const time = pose ? pose.open : 0.12;
  const phase = Math.PI * 2 * time;
  const rows = [0.1, 0.25, 0.4, 0.55, 0.7, 0.85];
  ctx.fillStyle = tone(0.03);
  ctx.fillRect(0, 0, width, height);
  typeRows(ctx, width, height, rows, 5, 0.3, 0.065);

  const r = Math.min(height * 0.29, width * 0.2);
  const x = width * 0.47 + Math.max(0, width * 0.4 - r * 1.3) * Math.sin(phase);
  const y = height * (0.42 + 0.07 * Math.sin(phase * 2));
  castShadow(ctx, 0.45, r * 0.3, r * 0.1, r * 0.18);
  ctx.strokeStyle = tone(0.95);
  ctx.lineWidth = r * 0.32;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + r * 0.8, y + r * 0.8);
  ctx.lineTo(x + r * 1.7, y + r * 1.7);
  ctx.stroke();
  ctx.fillStyle = tone(0.96);
  ctx.beginPath();
  ctx.arc(x, y, r * 1.16, 0, Math.PI * 2);
  ctx.fill();
  clearShadow(ctx);
  // Through the lens: the same type, twice the size and darker.
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = tone(0);
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.translate(x, y);
  ctx.scale(2, 2);
  ctx.translate(-x, -y);
  typeRows(ctx, width, height, rows, 5, 0.85, 0.065);
  ctx.restore();
};

/** A handbell being rung, the sound going out to both sides. */
export const bell: Painter = (ctx, width, height, plate, pose) => {
  const time = pose ? pose.open : 0.06;
  const phase = Math.PI * 2 * time;
  const swing = 0.4 * Math.sin(phase * 2);
  const clapperSwing = 0.6 * Math.sin(phase * 2 - 1.1);
  const size = Math.min(height * 0.9, width * 0.7);
  const cx = width / 2;
  const top = height * 0.07;

  if (plate === "k") {
    ctx.fillStyle = tone(0.03);
    ctx.fillRect(0, 0, width, height);
    const wave = size * 0.2;
    const travel = (time * 4) % 1;
    ctx.strokeStyle = tone(0.55);
    ctx.lineWidth = size * 0.04;
    ctx.lineCap = "round";
    for (let ring = 0; ring < 40; ring += 1) {
      const radius = size * 0.52 + (ring + travel) * wave;
      if (radius > width / 2 + size * 0.1) break;
      for (const side of [0, Math.PI]) {
        ctx.beginPath();
        ctx.arc(cx, height * 0.55, radius, side - 0.48, side + 0.48);
        ctx.stroke();
      }
    }
  }

  ctx.save();
  ctx.translate(cx, top);
  ctx.rotate(swing);
  const traceBell = () => {
    ctx.beginPath();
    ctx.moveTo(-size * 0.08, size * 0.25);
    ctx.bezierCurveTo(-size * 0.22, size * 0.3, -size * 0.2, size * 0.58, -size * 0.36, size * 0.72);
    ctx.lineTo(size * 0.36, size * 0.72);
    ctx.bezierCurveTo(size * 0.2, size * 0.58, size * 0.22, size * 0.3, size * 0.08, size * 0.25);
    ctx.closePath();
  };
  if (plate === "k") {
    // The clapper, swinging a little behind the bell.
    ctx.save();
    ctx.translate(0, size * 0.4);
    ctx.rotate(clapperSwing - swing * 0.4);
    ctx.strokeStyle = tone(0.97);
    ctx.lineWidth = size * 0.045;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, size * 0.4);
    ctx.stroke();
    ctx.fillStyle = tone(0.97);
    ctx.beginPath();
    ctx.arc(0, size * 0.44, size * 0.085, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    castShadow(ctx, 0.4, size * 0.08, size * 0.02, size * 0.05);
    ctx.fillStyle = toneGradient(ctx, -size * 0.36, 0, size * 0.36, 0, [
      [0, 0.82],
      [0.3, 0.3],
      [0.52, 0.08],
      [0.75, 0.4],
      [1, 0.9],
    ]);
    traceBell();
    ctx.fill();
    clearShadow(ctx);
    // The lip and the handle.
    ctx.fillStyle = tone(0.93);
    ctx.fillRect(-size * 0.39, size * 0.69, size * 0.78, size * 0.055);
    ctx.fillRect(-size * 0.05, 0, size * 0.1, size * 0.27);
  } else {
    ctx.fillStyle = tone(0.9);
    traceBell();
    ctx.fill();
  }
  ctx.restore();
};

const LINK_PAGES = [
  [0.11, 0.33],
  [0.32, 0.7],
  [0.5, 0.28],
  [0.69, 0.69],
  [0.89, 0.36],
] as const;
const LINKS = [
  [0, 1],
  [0, 2],
  [1, 2],
  [2, 3],
  [1, 3],
  [2, 4],
  [3, 4],
] as const;
/** For each page, the link whose drawing reaches it (-1: the first page is reached at once). */
const REACHED_BY = [-1, 0, 1, 3, 5];

/** Five small pages; lines are drawn from one to the next, and each page's link is underlined as it is reached. */
export const links: Painter = (ctx, width, height, plate, pose) => {
  const time = pose ? pose.open : 0.7;
  const pageW = Math.min(width * 0.125, height * 0.3);
  const pageH = pageW * 1.3;
  const drawn = (link: number) =>
    clamp01(link < 0 ? (time - 0.02) / 0.02 : (time - 0.05 - link * 0.085) / 0.1);
  const erased = clamp01((time - 0.84) / 0.13);
  const corner = (page: number): [number, number] => [
    width * LINK_PAGES[page][0] - pageW / 2,
    height * LINK_PAGES[page][1] - pageH / 2,
  ];

  if (plate === "k") {
    ctx.fillStyle = tone(0.03);
    ctx.fillRect(0, 0, width, height);
    LINK_PAGES.forEach((_, page) => {
      const [x, y] = corner(page);
      castShadow(ctx, 0.45, pageW * 0.22, pageW * 0.05, pageW * 0.1);
      ctx.fillStyle = tone(0.9);
      ctx.fillRect(x - 1.5, y - 1.5, pageW + 3, pageH + 3);
      clearShadow(ctx);
      ctx.fillStyle = tone(0);
      ctx.fillRect(x, y, pageW, pageH);
      ctx.fillStyle = tone(0.9);
      ctx.fillRect(x + pageW * 0.14, y + pageH * 0.13, pageW * 0.56, pageH * 0.13);
      ctx.fillStyle = tone(0.4);
      for (const line of [0.38, 0.52, 0.8])
        ctx.fillRect(x + pageW * 0.14, y + pageH * line, pageW * (line === 0.8 ? 0.5 : 0.72), pageH * 0.07);
      ctx.fillRect(x + pageW * 0.14, y + pageH * 0.66, pageW * 0.2, pageH * 0.07);
    });
    return;
  }

  ctx.strokeStyle = tone(0.96);
  ctx.fillStyle = tone(0.96);
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(2, height * 0.026);
  LINKS.forEach(([from, to], link) => {
    const reach = drawn(link);
    if (reach <= erased) return;
    const a = [width * LINK_PAGES[from][0], height * LINK_PAGES[from][1]];
    const b = [width * LINK_PAGES[to][0], height * LINK_PAGES[to][1]];
    ctx.beginPath();
    ctx.moveTo(a[0] + (b[0] - a[0]) * erased, a[1] + (b[1] - a[1]) * erased);
    ctx.lineTo(a[0] + (b[0] - a[0]) * reach, a[1] + (b[1] - a[1]) * reach);
    ctx.stroke();
  });
  LINK_PAGES.forEach((_, page) => {
    const [x, y] = corner(page);
    // The pages knock the lines out, then show their link once reached.
    ctx.fillStyle = tone(0);
    ctx.fillRect(x - 2, y - 2, pageW + 4, pageH + 4);
    if (drawn(REACHED_BY[page]) < 1 || erased > 0.92) return;
    ctx.fillStyle = tone(0.96);
    ctx.fillRect(x + pageW * 0.4, y + pageH * 0.65, pageW * 0.42, pageH * 0.08);
    ctx.fillRect(x + pageW * 0.4, y + pageH * 0.75, pageW * 0.42, Math.max(1, pageH * 0.025));
  });
};

/** A line of type; a word is underlined, the line becomes angle brackets and the word leans into italic. */
export const tag: Painter = (ctx, width, height, plate, pose) => {
  const time = pose ? pose.open : 0.72;
  const fade = 1 - clamp01((time - 0.9) / 0.08);
  const underline = clamp01(time / 0.16);
  const brackets = smooth((time - 0.26) / 0.16) * fade;
  const italic = smooth((time - 0.48) / 0.16) * fade;
  const size = Math.min(width, height * 2.2);
  const wordW = size * 0.25;
  const wordH = height * 0.1;
  const wordX = width / 2 - wordW / 2;
  const wordY = height * 0.44;
  const margin = size * 0.1;

  if (plate === "k") {
    ctx.fillStyle = tone(0.03);
    ctx.fillRect(0, 0, width, height);
    typeRows(ctx, width, height, [0.09, 0.24, 0.71, 0.86], 23, 0.28, 0.075);
    ctx.fillStyle = tone(0.28);
    wordRun(
      ctx,
      width * 0.06,
      width * 0.94,
      wordY + wordH * 0.12,
      height * 0.075,
      Math.min(width, height * 2.4),
      29,
      [wordX - margin, wordX + wordW + margin],
    );
    // The word, sheared over as it turns italic.
    const lean = wordH * 0.42 * italic;
    ctx.fillStyle = tone(0.9);
    ctx.beginPath();
    ctx.moveTo(wordX + lean, wordY);
    ctx.lineTo(wordX + wordW + lean, wordY);
    ctx.lineTo(wordX + wordW, wordY + wordH);
    ctx.lineTo(wordX, wordY + wordH);
    ctx.closePath();
    ctx.fill();
    return;
  }

  ctx.fillStyle = tone(0.96);
  ctx.strokeStyle = tone(0.96);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const line = underline * (1 - brackets) * fade;
  if (line > 0.02) ctx.fillRect(wordX, wordY + wordH + height * 0.045, wordW * line, height * 0.04);
  if (brackets <= 0.02) return;
  ctx.lineWidth = Math.max(2, height * 0.04);
  const reach = wordH * 0.78 * brackets;
  const spread = size * 0.034 * brackets;
  const mid = wordY + wordH / 2;
  for (const side of [-1, 1]) {
    const x = (side < 0 ? wordX : wordX + wordW + wordH * 0.42 * italic) + side * size * 0.062;
    ctx.beginPath();
    ctx.moveTo(x - side * spread, mid - reach);
    ctx.lineTo(x, mid);
    ctx.lineTo(x - side * spread, mid + reach);
    ctx.stroke();
  }
};

/** Five lines set close; leads slide in between and the lines move apart, then slide out and close up. */
export const leads: Painter = (ctx, width, height, plate, pose) => {
  const time = pose ? pose.open : 0.5;
  const body = height * 0.092;
  const pitch = height * 0.112;
  const leadH = height * 0.068;
  const left = width * 0.07;
  const measure = width * 0.86;
  const strips = Array.from({ length: 4 }, (_, index) => {
    const goingIn = (time - 0.04 - index * 0.085) / 0.15;
    const goingOut = (time - 0.56 - index * 0.085) / 0.15;
    return {
      in: smooth((goingIn - 0.25) / 0.75),
      out: smooth(goingOut / 0.75),
      gap: smooth(goingIn / 0.5) - smooth((goingOut - 0.55) / 0.45),
    };
  });
  let y =
    (height - (5 * pitch - (pitch - body) + strips.reduce((sum, strip) => sum + leadH * strip.gap, 0))) / 2;
  if (plate === "k") {
    ctx.fillStyle = tone(0.03);
    ctx.fillRect(0, 0, width, height);
  }
  for (let line = 0; line < 5; line += 1) {
    if (plate === "k") {
      ctx.fillStyle = tone(0.88);
      wordRun(
        ctx,
        left,
        left + measure * (line === 4 ? 0.62 : 1),
        y,
        body,
        Math.min(width, height * 2.4),
        31 + line * 7,
      );
    }
    y += pitch;
    const strip = strips[line];
    if (!strip) continue;
    const gap = leadH * strip.gap;
    const from = left + measure * strip.out;
    const to = left + measure * strip.in;
    if (to - from > 1) {
      const stripH = leadH * 0.58;
      const stripY = y - (pitch - body) / 2 + gap / 2 - stripH / 2;
      ctx.fillStyle = tone(plate === "k" ? 0.4 : 0.96);
      ctx.fillRect(from, stripY, to - from, stripH);
      if (plate === "k") {
        ctx.fillStyle = tone(0.12);
        ctx.fillRect(from, stripY, to - from, Math.max(1, stripH * 0.22));
      }
    }
    y += gap;
  }
};

/** Two paragraphs; a word is marked, lifted out of one and set down in a space in the other, then taken back. */
export const paste: Painter = (ctx, width, height, plate, pose) => {
  const time = pose ? pose.open : 0.3;
  const back = time >= 0.5;
  const t = (time - (back ? 0.5 : 0)) / 0.5;
  const mark = clamp01(t / 0.16);
  const lift = smooth((t - 0.18) / 0.12) * (1 - smooth((t - 0.74) / 0.1));
  const travel = smooth((t - 0.3) / 0.44);
  const size = Math.min(width, height * 2.2);
  const runSize = Math.min(width, height * 2.4);
  const wordW = size * 0.2;
  const wordH = height * 0.085;
  const margin = size * 0.022;
  const upper: [number, number] = [width / 2 - size * 0.3, height * 0.235];
  const lower: [number, number] = [width / 2 + size * 0.12, height * 0.735];
  const from = back ? lower : upper;
  const to = back ? upper : lower;
  const x = from[0] + (to[0] - from[0]) * travel;
  const y =
    from[1] + (to[1] - from[1]) * travel - height * 0.035 * lift - Math.sin(Math.PI * travel) * height * 0.05;

  if (plate === "k") {
    ctx.fillStyle = tone(0.03);
    ctx.fillRect(0, 0, width, height);
    typeRows(ctx, width, height, [0.09, 0.38, 0.59, 0.88], 41, 0.3, 0.085);
    ctx.fillStyle = tone(0.3);
    wordRun(ctx, width * 0.06, width * 0.94, upper[1], wordH, runSize, 43, [
      upper[0] - margin,
      upper[0] + wordW + margin,
    ]);
    wordRun(ctx, width * 0.06, width * 0.94, lower[1], wordH, runSize, 47, [
      lower[0] - margin,
      lower[0] + wordW + margin,
    ]);
    castShadow(ctx, 0.5 * lift, height * 0.06 * lift, height * 0.012 * lift, height * 0.05 * lift);
    ctx.fillStyle = tone(0.9);
    ctx.fillRect(x, y, wordW, wordH);
    clearShadow(ctx);
    return;
  }

  ctx.strokeStyle = tone(0.96);
  ctx.fillStyle = tone(0.96);
  ctx.lineWidth = Math.max(1.5, height * 0.022);
  // The caret where the word will go.
  if (t > 0.16 && t < 0.8)
    ctx.fillRect(to[0] - margin * 0.2, to[1] - wordH * 0.3, Math.max(2, height * 0.024), wordH * 1.6);
  if (t >= 0.84) return;

  // The marquee round the word, drawn on as it is marked.
  const pad = margin * 0.9;
  const corners = [
    [x - pad, y - pad],
    [x + wordW + pad, y - pad],
    [x + wordW + pad, y + wordH + pad],
    [x - pad, y + wordH + pad],
    [x - pad, y - pad],
  ];
  let remaining = 2 * (wordW + wordH + pad * 4) * mark;
  ctx.setLineDash([height * 0.04, height * 0.03]);
  ctx.beginPath();
  ctx.moveTo(corners[0][0], corners[0][1]);
  for (let i = 1; i < corners.length && remaining > 0; i += 1) {
    const side = Math.hypot(corners[i][0] - corners[i - 1][0], corners[i][1] - corners[i - 1][1]);
    const part = Math.min(1, remaining / side);
    ctx.lineTo(
      corners[i - 1][0] + (corners[i][0] - corners[i - 1][0]) * part,
      corners[i - 1][1] + (corners[i][1] - corners[i - 1][1]) * part,
    );
    remaining -= side;
  }
  ctx.stroke();
  ctx.setLineDash([]);
};
