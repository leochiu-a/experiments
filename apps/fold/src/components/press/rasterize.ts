// Draws a stretch of the laid-out page into a 2D canvas, so the press can print it (bundle 890–2060).
// It reads what the browser has laid out (boxes, text runs, SVG shapes, backgrounds, halftone canvases)
// and paints the part between `top` and `top + height` (viewport pixels) at the given scale.

const TAU = Math.PI * 2;

/** True for a colour that shows: not transparent, not alpha 0. */
export const isVisibleColour = (colour: string) =>
  colour !== "transparent" && colour !== "none" && !/,\s*0\)$/.test(colour) && !/\/\s*0\)$/.test(colour);

/** Lets the browser drop the bitmaps of canvases that are done with. */
export function freeCanvas(...canvases: (HTMLCanvasElement | null | undefined)[]) {
  for (const canvas of canvases) {
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
}

/** Splits a CSS list on top-level commas (not those inside brackets). */
const splitList = (value: string) => {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < value.length; i += 1) {
    const char = value[i];
    if (char === "(") depth += 1;
    else if (char === ")") depth -= 1;
    else if (char === "," && depth === 0) {
      parts.push(value.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(value.slice(start).trim());
  return parts.filter(Boolean);
};

/** A CSS length or percentage of `whole`, in pixels. */
const lengthOf = (value: string | undefined, whole: number, fallback = 0) => {
  if (!value || value === "auto") return fallback;
  const number = parseFloat(value);
  if (!Number.isFinite(number)) return fallback;
  return value.trim().endsWith("%") ? (number / 100) * whole : number;
};

/** Whether a background repeats across and down. */
const repeats = (value: string | undefined): [boolean, boolean] => {
  const words = (value ?? "repeat").trim().split(/\s+/);
  if (words[0] === "repeat-x") return [true, false];
  if (words[0] === "repeat-y") return [false, true];
  const [across = "repeat", down = across] = words;
  return [across !== "no-repeat", down !== "no-repeat"];
};

/** The outline of a basic SVG shape. */
const shapePath = (shape: Element): Path2D | null => {
  const number = (name: string) => parseFloat(shape.getAttribute(name) ?? "0") || 0;
  const path = new Path2D();
  switch (shape.localName) {
    case "path":
      return new Path2D(shape.getAttribute("d") ?? "");
    case "circle":
      path.arc(number("cx"), number("cy"), number("r"), 0, TAU);
      return path;
    case "ellipse":
      path.ellipse(number("cx"), number("cy"), number("rx"), number("ry"), 0, 0, TAU);
      return path;
    case "rect":
      path.rect(number("x"), number("y"), number("width"), number("height"));
      return path;
    case "line":
      path.moveTo(number("x1"), number("y1"));
      path.lineTo(number("x2"), number("y2"));
      return path;
    case "polyline":
    case "polygon": {
      const points = (shape.getAttribute("points") ?? "")
        .trim()
        .split(/[\s,]+/)
        .map(Number);
      for (let i = 0; i + 1 < points.length; i += 2) {
        if (i === 0) path.moveTo(points[0], points[1]);
        else path.lineTo(points[i], points[i + 1]);
      }
      if (shape.localName === "polygon") path.closePath();
      return path;
    }
    default:
      return null;
  }
};

type Box = { x: number; y: number; width: number; height: number };

/** Maps a viewBox onto a width × height area, as preserveAspectRatio says. */
const fitViewBox = (
  ctx: CanvasRenderingContext2D,
  box: Box,
  width: number,
  height: number,
  aspect = "xMidYMid meet",
) => {
  if (!(box.width > 0 && box.height > 0)) return;
  const [align = "xMidYMid", meetOrSlice = "meet"] = aspect.trim().split(/\s+/);
  let scaleX = width / box.width;
  let scaleY = height / box.height;
  let left = 0;
  let top = 0;
  if (align !== "none") {
    const scale = meetOrSlice === "slice" ? Math.max(scaleX, scaleY) : Math.min(scaleX, scaleY);
    scaleX = scaleY = scale;
    const spareX = width - box.width * scale;
    const spareY = height - box.height * scale;
    left = align.includes("xMid") ? spareX / 2 : align.includes("xMax") ? spareX : 0;
    top = align.includes("YMid") ? spareY / 2 : align.includes("YMax") ? spareY : 0;
  }
  ctx.translate(left, top);
  ctx.scale(scaleX, scaleY);
  ctx.translate(-box.x, -box.y);
};

const SKIPPED_SVG = new Set([
  "defs",
  "symbol",
  "clipPath",
  "mask",
  "linearGradient",
  "radialGradient",
  "pattern",
  "marker",
  "title",
  "desc",
  "style",
  "script",
  "metadata",
  "filter",
  "text",
]);

type MaskSvg = { box: Box; shapes: Element[] } | null;
const maskSvgs = new Map<string, MaskSvg>();

/** The shapes of an SVG mask image given as a data URL. */
const maskSvg = (image: string): MaskSvg => {
  const url = /url\("?(data:image\/svg\+xml[^")]*)"?\)/.exec(image)?.[1];
  if (!url) return null;
  if (maskSvgs.has(url)) return maskSvgs.get(url) ?? null;
  let found: MaskSvg = null;
  try {
    const comma = url.indexOf(",");
    const head = url.slice(0, comma);
    const body = url.slice(comma + 1);
    const source = head.includes(";base64") ? atob(body) : decodeURIComponent(body);
    const svg = new DOMParser().parseFromString(source, "image/svg+xml").documentElement;
    const [x, y, width, height] = (svg.getAttribute("viewBox") ?? "")
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    if (svg.localName === "svg" && width > 0 && height > 0) {
      found = {
        box: { x, y, width, height },
        shapes: [...svg.querySelectorAll("path, circle, ellipse, rect, line, polyline, polygon")],
      };
    }
  } catch {
    found = null;
  }
  maskSvgs.set(url, found);
  return found;
};

type Decoration = {
  kind: string;
  style: string;
  colour: string;
  thick: string;
  offset: string;
  size: number;
  lift: number;
};

type Transform = { matrix: DOMMatrix; ox: number; oy: number };

export type Rasterized = { canvas: HTMLCanvasElement; period: number };

/**
 * Paints `elements` into a new canvas `width` wide and `height + gap` tall (CSS pixels, times `scale`),
 * showing the viewport band that starts at `top`. A `gap` is drawn as paper with a dashed cut line.
 */
export function rasterize(
  elements: Element[],
  width: number,
  height: number,
  gap: number,
  scale: number,
  top = 0,
): Rasterized {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round((height + gap) * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  const rootStyle = getComputedStyle(document.documentElement);
  const paper = rootStyle.getPropertyValue("--paper").trim() || "#eeeae3";
  const ink = rootStyle.getPropertyValue("--ink").trim() || "#2d2926";
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, height + gap);
  const range = document.createRange();
  const spacingSupported = "letterSpacing" in ctx;
  const inBand = (from: number, to: number) => to >= top && from <= top + height;

  // Fills a path, blurred like a CSS shadow when `blur` > 0 (by casting a shadow from far off canvas).
  const fillShadow = (path: Path2D, colour: string, blur: number, dx: number, dy: number) => {
    ctx.fillStyle = colour;
    if (blur <= 0) {
      ctx.translate(dx, dy);
      ctx.fill(path, "evenodd");
      ctx.translate(-dx, -dy);
      return;
    }
    const far = 1e5;
    const m = ctx.getTransform();
    ctx.shadowColor = colour;
    ctx.shadowBlur = blur * Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
    ctx.shadowOffsetX = m.a * (far + dx) + m.c * dy;
    ctx.shadowOffsetY = m.b * (far + dx) + m.d * dy;
    ctx.translate(-1e5, 0);
    ctx.fill(path, "evenodd");
    ctx.translate(far, 0);
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  };

  const drawBoxShadows = (style: CSSStyleDeclaration, box: DOMRect, inset: boolean) => {
    if (style.boxShadow === "none" || (!inset && /^(.+?) 0px 0px 0px ([\d.]+)px$/.test(style.boxShadow)))
      return;
    for (const shadow of splitList(style.boxShadow).reverse()) {
      const isInset = /\binset\b/.test(shadow);
      if (isInset !== inset) continue;
      const colour = /(rgba?\([^)]*\)|color\([^)]*\)|oklch\([^)]*\)|oklab\([^)]*\)|#[0-9a-f]{3,8})/i.exec(
        shadow,
      )?.[1];
      if (!colour || !isVisibleColour(colour)) continue;
      const [dx = 0, dy = 0, blur = 0, spread = 0] = (
        shadow.replace(colour, "").match(/-?[\d.]+px/g) ?? []
      ).map(parseFloat);
      ctx.save();
      new Path2D().rect(box.left, box.top, box.width, box.height);
      if (isInset) {
        const bl = parseFloat(style.borderLeftWidth) || 0;
        const bt = parseFloat(style.borderTopWidth) || 0;
        const br = parseFloat(style.borderRightWidth) || 0;
        const bb = parseFloat(style.borderBottomWidth) || 0;
        const x = box.left + bl;
        const y = box.top + bt;
        const w = box.width - bl - br;
        const h = box.height - bt - bb;
        const inside = new Path2D();
        inside.rect(x, y, w, h);
        ctx.clip(inside);
        const reach = Math.abs(dx) + Math.abs(dy) + blur * 2 + Math.abs(spread) + 10;
        const ring = new Path2D();
        ring.rect(x - reach, y - reach, w + reach * 2, h + reach * 2);
        ring.rect(x + spread, y + spread, Math.max(0, w - spread * 2), Math.max(0, h - spread * 2));
        fillShadow(ring, colour, blur, dx, dy);
      } else {
        const outside = new Path2D();
        outside.rect(box.left - 1e4, box.top - 1e4, box.width + 2e4, box.height + 2e4);
        outside.rect(box.left, box.top, box.width, box.height);
        ctx.clip(outside, "evenodd");
        const body = new Path2D();
        body.rect(box.left - spread, box.top - spread, box.width + spread * 2, box.height + spread * 2);
        fillShadow(body, colour, blur, dx, dy);
      }
      ctx.restore();
    }
  };

  const drawLinearGradient = (image: string, x: number, y: number, w: number, h: number) => {
    const match = /^(repeating-)?linear-gradient\(([\s\S]*)\)$/.exec(image.trim());
    if (!match || w <= 0 || h <= 0) return;
    const args = splitList(match[2]);
    let angle = 180;
    const first = args[0];
    if (/^to\s/.test(first)) {
      const to = first.slice(3);
      angle = to.includes("top")
        ? to.includes("left")
          ? 315
          : to.includes("right")
            ? 45
            : 0
        : to.includes("bottom")
          ? to.includes("left")
            ? 225
            : to.includes("right")
              ? 135
              : 180
          : to.includes("left")
            ? 270
            : 90;
      args.shift();
    } else if (/^-?[\d.]+(deg|turn|rad|grad)$/.test(first)) {
      const number = parseFloat(first);
      angle = first.endsWith("turn")
        ? number * 360
        : first.endsWith("grad")
          ? number * 0.9
          : first.endsWith("rad")
            ? (number * 180) / Math.PI
            : number;
      args.shift();
    }
    const radians = (angle * Math.PI) / 180;
    const length = Math.abs(w * Math.sin(radians)) + Math.abs(h * Math.cos(radians));
    const breadth = Math.abs(w * Math.cos(radians)) + Math.abs(h * Math.sin(radians));
    if (length <= 0) return;
    const stops: { colour: string; at: number | null }[] = [];
    for (const arg of args) {
      const stop = /^([\s\S]*?)(?:\s+(-?[\d.]+(?:px|%)))?(?:\s+(-?[\d.]+(?:px|%)))?$/.exec(arg);
      if (!stop) continue;
      const at = (value: string | undefined) =>
        value === undefined ? null : lengthOf(value, length) / length;
      stops.push({ colour: stop[1].trim(), at: at(stop[2]) });
      if (stop[3] !== undefined) stops.push({ colour: stop[1].trim(), at: at(stop[3]) });
    }
    if (stops.length === 0) return;
    if (stops[0].at === null) stops[0].at = 0;
    if (stops[stops.length - 1].at === null) stops[stops.length - 1].at = 1;
    for (let i = 1; i < stops.length; i += 1) {
      if (stops[i].at !== null) continue;
      let next = i;
      while (stops[next].at === null) next += 1;
      const from = stops[i - 1].at!;
      const to = stops[next].at!;
      for (let j = i; j < next; j += 1) stops[j].at = from + ((to - from) * (j - i + 1)) / (next - i + 1);
    }
    for (let i = 1; i < stops.length; i += 1) stops[i].at = Math.max(stops[i].at!, stops[i - 1].at!);
    const start = stops[0].at!;
    const span = stops[stops.length - 1].at! - start;
    ctx.save();
    const clip = new Path2D();
    clip.rect(x, y, w, h);
    ctx.clip(clip);
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(radians - Math.PI / 2);
    try {
      const setGradient = (from: number, size: number, place: (at: number) => number) => {
        const gradient = ctx.createLinearGradient(
          -length / 2 + from * length,
          0,
          -length / 2 + (from + size) * length,
          0,
        );
        for (const stop of stops)
          gradient.addColorStop(Math.min(1, Math.max(0, place(stop.at!))), stop.colour);
        ctx.fillStyle = gradient;
      };
      if (match[1] && span > 0.001) {
        for (
          let at = start - Math.ceil(start / span) * span, count = 0;
          at < 1 && count < 400;
          at += span, count += 1
        ) {
          setGradient(at, span, (stop) => (stop - start) / span);
          ctx.fillRect(-length / 2 + at * length, -breadth / 2, span * length, breadth);
        }
      } else {
        setGradient(0, 1, (stop) => stop);
        ctx.fillRect(-length / 2, -breadth / 2, length, breadth);
      }
    } catch {}
    ctx.restore();
  };

  const drawBackgroundGradients = (style: CSSStyleDeclaration, box: DOMRect) => {
    const clipText =
      style.backgroundClip === "text" ||
      (style as unknown as { webkitBackgroundClip?: string }).webkitBackgroundClip === "text";
    if (!style.backgroundImage.includes("linear-gradient") || clipText) return;
    const images = splitList(style.backgroundImage);
    const sizes = splitList(style.backgroundSize);
    const positions = splitList(style.backgroundPosition);
    const repeat = splitList(style.backgroundRepeat);
    for (let i = images.length - 1; i >= 0; i -= 1) {
      const image = images[i];
      if (!/^(repeating-)?linear-gradient\(/.test(image)) continue;
      const [sizeX, sizeY] = (sizes[i % sizes.length] ?? "auto").split(/\s+/);
      const tileW =
        sizeX === "cover" || sizeX === "contain" ? box.width : lengthOf(sizeX, box.width, box.width);
      const tileH =
        sizeX === "cover" || sizeX === "contain"
          ? box.height
          : lengthOf(sizeY ?? sizeX, box.height, box.height);
      if (tileW <= 0 || tileH <= 0) continue;
      const [posX = "0px", posY = "0px"] = (positions[i % positions.length] ?? "0px 0px").split(/\s+/);
      const x0 = box.left + lengthOf(posX, box.width - tileW);
      const y0 = box.top + lengthOf(posY, box.height - tileH);
      const [across, down] = repeats(repeat[i % repeat.length]);
      ctx.save();
      const clip = new Path2D();
      clip.rect(box.left, box.top, box.width, box.height);
      ctx.clip(clip);
      const before = across ? Math.ceil((x0 - box.left) / tileW) : 0;
      const above = down ? Math.ceil((y0 - box.top) / tileH) : 0;
      let count = 0;
      for (let y = y0 - above * tileH; y < box.bottom && count < 400; y += tileH) {
        for (let x = x0 - before * tileW; x < box.right && count < 400; x += tileW, count += 1) {
          drawLinearGradient(image, x, y, tileW, tileH);
          if (!across) break;
        }
        if (!down) break;
      }
      ctx.restore();
    }
  };

  const drawBorders = (style: CSSStyleDeclaration, x: number, y: number, w: number, h: number) => {
    const radius = parseFloat(style.borderTopLeftRadius) || 0;
    const topWidth = parseFloat(style.borderTopWidth) || 0;
    if (radius > 0 && topWidth > 0 && style.borderTopStyle !== "none" && "roundRect" in ctx) {
      ctx.strokeStyle = style.borderTopColor;
      ctx.lineWidth = topWidth;
      ctx.beginPath();
      ctx.roundRect(x + topWidth / 2, y + topWidth / 2, w - topWidth, h - topWidth, Math.min(radius, h / 2));
      ctx.stroke();
      return;
    }
    const sides: [string, number, number, number, number][] = [
      ["top", x, y, w, 0],
      ["bottom", x, y + h, w, 0],
      ["left", x, y, 0, h],
      ["right", x + w, y, 0, h],
    ];
    for (const [side, sx, sy, across, down] of sides) {
      const lineWidth = parseFloat(style.getPropertyValue(`border-${side}-width`)) || 0;
      const lineStyle = style.getPropertyValue(`border-${side}-style`);
      if (lineWidth <= 0 || lineStyle === "none" || lineStyle === "hidden") continue;
      ctx.strokeStyle = style.getPropertyValue(`border-${side}-color`);
      ctx.lineWidth = lineWidth;
      ctx.setLineDash(
        lineStyle === "dashed"
          ? [lineWidth * 3, lineWidth * 3]
          : lineStyle === "dotted"
            ? [lineWidth, lineWidth * 2]
            : [],
      );
      const inward = (side === "bottom" || side === "right" ? -lineWidth : lineWidth) / 2;
      ctx.beginPath();
      if (across > 0) {
        ctx.moveTo(sx, sy + inward);
        ctx.lineTo(sx + across, sy + inward);
      } else {
        ctx.moveTo(sx + inward, sy);
        ctx.lineTo(sx + inward, sy + down);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }
  };

  // Letter spacing, where the canvas cannot set it itself.
  let manualSpacing = 0;
  const fillRun = (
    text: string,
    x: number,
    lineTop: number,
    lineHeight: number,
    ascent: number,
    descent: number,
  ) => {
    const baseline = lineTop + (lineHeight - (ascent + descent)) / 2 + ascent;
    if (!manualSpacing) {
      ctx.fillText(text, x, baseline);
      return;
    }
    let at = x;
    for (const char of text) {
      ctx.fillText(char, at, baseline);
      at += ctx.measureText(char).width + manualSpacing;
    }
  };

  const decorationsOf = new Map<Element, Decoration[]>();
  const decorations = (element: Element, style: CSSStyleDeclaration) => {
    const known = decorationsOf.get(element);
    if (known) return known;
    const found: Decoration[] = [];
    let node: Element | null = element;
    let lift = 0;
    while (node && node !== document.documentElement) {
      const nodeStyle = node === element ? style : getComputedStyle(node);
      if (nodeStyle.textDecorationLine && nodeStyle.textDecorationLine !== "none") {
        for (const kind of nodeStyle.textDecorationLine.split(/\s+/)) {
          if (kind === "underline" || kind === "line-through" || kind === "overline") {
            found.push({
              kind,
              style: nodeStyle.textDecorationStyle,
              colour: nodeStyle.textDecorationColor,
              thick: nodeStyle.textDecorationThickness,
              offset: nodeStyle.textUnderlineOffset,
              size: parseFloat(nodeStyle.fontSize) || 16,
              lift,
            });
          }
        }
      }
      if (nodeStyle.display !== "inline" && nodeStyle.display !== "contents") break;
      if (nodeStyle.verticalAlign.endsWith("px")) lift += parseFloat(nodeStyle.verticalAlign) || 0;
      node = node.parentElement;
    }
    decorationsOf.set(element, found);
    return found;
  };

  const drawDecorations = (
    text: Text,
    list: Decoration[],
    ascent: number,
    descent: number,
    xHeight: number,
  ) => {
    range.selectNodeContents(text);
    for (const rect of range.getClientRects()) {
      if (rect.width <= 0.5 || rect.bottom < top || rect.top > top + height) continue;
      const baseline = rect.top + (rect.height - (ascent + descent)) / 2 + ascent;
      for (const line of list) {
        const size = line.size;
        const y0 = baseline + line.lift;
        const thick = line.thick.endsWith("px") ? parseFloat(line.thick) : Math.max(1, Math.round(size / 16));
        const y =
          line.kind === "line-through"
            ? y0 - xHeight / 2
            : line.kind === "overline"
              ? y0 - ascent + thick / 2
              : y0 +
                (line.offset.endsWith("px") ? parseFloat(line.offset) : Math.max(1, size * 0.09)) +
                thick / 2;
        ctx.strokeStyle = line.colour;
        ctx.lineWidth = thick;
        ctx.lineCap = "butt";
        ctx.beginPath();
        if (line.style === "wavy") {
          const amplitude = thick * 1.5;
          const wave = Math.max(2.5, thick * 2.2);
          const mid = y + amplitude;
          ctx.moveTo(rect.left, mid);
          let up = true;
          for (let x = rect.left; x < rect.right; x += wave) {
            ctx.quadraticCurveTo(x + wave / 2, mid + (up ? -amplitude * 2 : amplitude * 2), x + wave, mid);
            up = !up;
          }
          ctx.save();
          const clip = new Path2D();
          clip.rect(rect.left, mid - amplitude * 3, rect.width, amplitude * 6);
          ctx.clip(clip);
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.setLineDash(
            line.style === "dashed" ? [thick * 3, thick * 3] : line.style === "dotted" ? [thick, thick] : [],
          );
          ctx.moveTo(rect.left, y);
          ctx.lineTo(rect.right, y);
          ctx.stroke();
          if (line.style === "double") {
            ctx.beginPath();
            ctx.moveTo(rect.left, y + thick * 2);
            ctx.lineTo(rect.right, y + thick * 2);
            ctx.stroke();
          }
          ctx.setLineDash([]);
        }
      }
    }
  };

  const fontOf = (style: CSSStyleDeclaration) =>
    `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;

  const drawText = (text: Text, style: CSSStyleDeclaration, parent: Element) => {
    const data = text.data;
    const lines = decorations(parent, style);
    if (!data.trim() && lines.length === 0) return;
    ctx.font = fontOf(style);
    if (spacingSupported) ctx.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
    manualSpacing = spacingSupported ? 0 : parseFloat(style.letterSpacing) || 0;
    ctx.fillStyle = style.color;
    ctx.textBaseline = "alphabetic";
    const metrics = ctx.measureText("Hg");
    const ascent = metrics.fontBoundingBoxAscent ?? metrics.actualBoundingBoxAscent;
    const descent = metrics.fontBoundingBoxDescent ?? metrics.actualBoundingBoxDescent;
    if (lines.length) {
      drawDecorations(
        text,
        lines,
        ascent,
        descent,
        ctx.measureText("x").actualBoundingBoxAscent || (parseFloat(style.fontSize) || 16) * 0.5,
      );
    }
    if (!data.trim()) return;
    ctx.fillStyle = style.color;
    const upper = style.textTransform === "uppercase";
    const cased = (value: string) => (upper ? value.toUpperCase() : value);
    const tabular = style.fontVariantNumeric !== "normal";
    const spacing = parseFloat(style.letterSpacing) || 0;
    for (const word of data.matchAll(/\S+/g)) {
      const from = word.index!;
      const to = from + word[0].length;
      if (tabular && /\d/.test(word[0])) {
        // Figures set in their own cells: each is centred where the browser placed it.
        const saved = spacingSupported ? ctx.letterSpacing : "";
        if (spacingSupported) ctx.letterSpacing = "0px";
        for (let i = from; i < to; i += 1) {
          range.setStart(text, i);
          range.setEnd(text, i + 1);
          const rect = range.getClientRects()[0];
          if (!rect || rect.width <= 0 || rect.bottom < top || rect.top > top + height) continue;
          const char = cased(data[i]);
          const centre = /\d/.test(char) ? (rect.width - spacing - ctx.measureText(char).width) / 2 : 0;
          ctx.fillText(char, rect.left + centre, rect.top + (rect.height - (ascent + descent)) / 2 + ascent);
        }
        if (spacingSupported) ctx.letterSpacing = saved;
        continue;
      }
      range.setStart(text, from);
      range.setEnd(text, to);
      const rects = [...range.getClientRects()].filter((rect) => rect.width > 0);
      if (rects.length === 0 || rects[rects.length - 1].bottom < top || rects[0].top > top + height) continue;
      if (rects.every((rect) => Math.abs(rect.top - rects[0].top) < 2)) {
        fillRun(cased(word[0]), rects[0].left, rects[0].top, rects[0].height, ascent, descent);
        continue;
      }
      // The word is broken over lines (hyphenated): draw each line's part.
      let partStart = from;
      let partRect: DOMRect | undefined;
      for (let i = from; i <= to; i += 1) {
        let rect: DOMRect | undefined;
        if (i < to) {
          range.setStart(text, i);
          range.setEnd(text, i + 1);
          rect = range.getClientRects()[0];
        }
        if (partRect && (!rect || Math.abs(rect.top - partRect.top) > 2)) {
          fillRun(
            cased(data.slice(partStart, i)) + (rect ? "-" : ""),
            partRect.left,
            partRect.top,
            partRect.height,
            ascent,
            descent,
          );
          partStart = i;
          partRect = undefined;
        }
        if (rect && !partRect) partRect = rect;
      }
    }
  };

  const paintShape = (shape: Element, path: Path2D, host: Element | null) => {
    const style = getComputedStyle(shape);
    const hostStyle = host ? getComputedStyle(host) : null;
    const attribute = (name: string) => {
      for (
        let node: Element | null = shape;
        node && node.localName !== "symbol" && node.localName !== "svg";
        node = node.parentElement
      ) {
        const value = node.getAttribute(name);
        if (value !== null) return value;
      }
      return null;
    };
    // Shapes reached through <use> take currentColor and unset paints from the <use>.
    const paint = (name: string, own: string, inherited?: string) => {
      if (!hostStyle) return own;
      const value = attribute(name);
      return value === "currentColor" ? hostStyle.color : value === null ? (inherited ?? own) : own;
    };
    const fill = paint("fill", style.fill, hostStyle?.fill);
    const stroke = paint("stroke", style.stroke, hostStyle?.stroke);
    const strokeWidth = parseFloat(paint("stroke-width", style.strokeWidth, hostStyle?.strokeWidth)) || 0;
    const opacity = parseFloat(style.opacity) || 0;
    if (opacity <= 0) return;
    ctx.save();
    ctx.globalAlpha *= Math.min(1, opacity);
    const blend = style.mixBlendMode;
    if (blend === "multiply" || blend === "screen") ctx.globalCompositeOperation = blend;
    if (isVisibleColour(fill) && !fill.startsWith("url(")) {
      ctx.fillStyle = fill;
      ctx.fill(path, style.fillRule === "evenodd" ? "evenodd" : "nonzero");
    }
    if (isVisibleColour(stroke) && !stroke.startsWith("url(") && strokeWidth > 0) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = strokeWidth;
      ctx.lineCap = (paint("stroke-linecap", style.strokeLinecap, hostStyle?.strokeLinecap) ||
        "butt") as CanvasLineCap;
      ctx.lineJoin = (paint("stroke-linejoin", style.strokeLinejoin, hostStyle?.strokeLinejoin) ||
        "miter") as CanvasLineJoin;
      const pathLength = parseFloat(shape.getAttribute("pathLength") ?? "");
      const unit =
        pathLength > 0 && "getTotalLength" in shape
          ? (shape as SVGGeometryElement).getTotalLength() / pathLength
          : 1;
      const dashes =
        style.strokeDasharray === "none"
          ? []
          : splitList(style.strokeDasharray.replace(/\s+(?=[\d.])/g, ",")).map(
              (dash) => (parseFloat(dash) || 0) * unit,
            );
      if (dashes.length && dashes.some((dash) => dash > 0)) {
        ctx.setLineDash(dashes);
        ctx.lineDashOffset = (parseFloat(style.strokeDashoffset) || 0) * unit;
      }
      ctx.stroke(path);
      ctx.setLineDash([]);
    }
    ctx.restore();
  };

  const drawSvgChildren = (parent: Element, area: { w: number; h: number }, host: Element | null) => {
    for (const child of parent.children) {
      const name = child.localName;
      if (SKIPPED_SVG.has(name)) continue;
      const style = getComputedStyle(child);
      if (style.display === "none" || style.visibility === "hidden") continue;
      ctx.save();
      const own = (child as SVGGraphicsElement).transform?.baseVal?.consolidate?.();
      if (own) {
        const m = own.matrix;
        ctx.transform(m.a, m.b, m.c, m.d, m.e, m.f);
      }
      if (name === "g") drawSvgChildren(child, area, host);
      else if (name === "use") {
        const use = child as SVGUseElement;
        const href = use.href?.baseVal || use.getAttribute("href") || use.getAttribute("xlink:href") || "";
        const target = href.startsWith("#") ? document.getElementById(href.slice(1)) : null;
        if (target) {
          ctx.translate(use.x.baseVal.value, use.y.baseVal.value);
          const nextHost = host ?? use;
          if (target.localName === "symbol") {
            const symbol = target as unknown as SVGSymbolElement;
            const w = use.hasAttribute("width") ? use.width.baseVal.value : area.w;
            const h = use.hasAttribute("height") ? use.height.baseVal.value : area.h;
            const box = symbol.viewBox?.baseVal;
            if (box && box.width > 0 && box.height > 0) {
              fitViewBox(ctx, box, w, h, symbol.getAttribute("preserveAspectRatio") ?? undefined);
            }
            drawSvgChildren(symbol, { w, h }, nextHost);
          } else {
            const path = shapePath(target);
            if (path) paintShape(target, path, nextHost);
            else drawSvgChildren(target, area, nextHost);
          }
        }
      } else if (name === "svg") {
        const svg = child as SVGSVGElement;
        const w = svg.width.baseVal.value || area.w;
        const h = svg.height.baseVal.value || area.h;
        ctx.translate(svg.x.baseVal.value, svg.y.baseVal.value);
        const box = svg.viewBox.baseVal;
        if (box && box.width > 0 && box.height > 0) {
          fitViewBox(ctx, box, w, h, svg.getAttribute("preserveAspectRatio") ?? undefined);
        }
        drawSvgChildren(svg, { w, h }, host);
      } else {
        const path = shapePath(child);
        if (path) paintShape(child, path, host);
      }
      ctx.restore();
    }
  };

  const drawSvg = (svg: SVGSVGElement, style: CSSStyleDeclaration, box: DOMRect) => {
    ctx.save();
    ctx.translate(box.left, box.top);
    if (style.overflow !== "visible") {
      const clip = new Path2D();
      clip.rect(0, 0, box.width, box.height);
      ctx.clip(clip);
    }
    const viewBox = svg.viewBox?.baseVal;
    if (viewBox && viewBox.width > 0 && viewBox.height > 0) {
      fitViewBox(ctx, viewBox, box.width, box.height, svg.getAttribute("preserveAspectRatio") ?? undefined);
    }
    drawSvgChildren(svg, { w: box.width, h: box.height }, null);
    ctx.restore();
  };

  // An element coloured through an SVG mask (icons): its background colour, in the mask's shapes.
  const drawMasked = (style: CSSStyleDeclaration, box: DOMRect) => {
    const webkit = style as unknown as Record<string, string | undefined>;
    const mask = maskSvg(
      style.maskImage && style.maskImage !== "none" ? style.maskImage : (webkit.webkitMaskImage ?? ""),
    );
    if (!mask) return false;
    const colour = style.backgroundColor;
    if (!isVisibleColour(colour)) return true;
    const size = (style.maskSize || webkit.webkitMaskSize || "auto").split(/\s+/);
    const position = (style.maskPosition || webkit.webkitMaskPosition || "0px 0px").split(/\s+/);
    const [across, down] = repeats(style.maskRepeat || webkit.webkitMaskRepeat);
    const aspect = mask.box.width / mask.box.height;
    let tileH = size[1] && size[1] !== "auto" ? lengthOf(size[1], box.height) : 0;
    let tileW = size[0] && size[0] !== "auto" ? lengthOf(size[0], box.width) : 0;
    if (!tileW && !tileH) tileH = box.height;
    tileW ||= tileH * aspect;
    tileH ||= tileW / aspect;
    if (tileW <= 0 || tileH <= 0) return true;
    const x0 = box.left + lengthOf(position[0], box.width - tileW);
    const y0 = box.top + lengthOf(position[1] ?? position[0], box.height - tileH);
    ctx.save();
    const clip = new Path2D();
    clip.rect(box.left, box.top, box.width, box.height);
    ctx.clip(clip);
    let count = 0;
    for (
      let y = down ? y0 - Math.ceil((y0 - box.top) / tileH) * tileH : y0;
      y < box.bottom && count < 400;
      y += tileH
    ) {
      for (
        let x = across ? x0 - Math.ceil((x0 - box.left) / tileW) * tileW : x0;
        x < box.right && count < 400;
        x += tileW, count += 1
      ) {
        ctx.save();
        ctx.translate(x, y);
        fitViewBox(ctx, mask.box, tileW, tileH, "none");
        for (const shape of mask.shapes) {
          const path = shapePath(shape);
          if (!path) continue;
          const fill = shape.getAttribute("fill");
          const stroke = shape.getAttribute("stroke");
          if (fill !== "none") {
            ctx.fillStyle = colour;
            ctx.fill(path);
          }
          if (stroke && stroke !== "none") {
            ctx.strokeStyle = colour;
            ctx.lineWidth = parseFloat(shape.getAttribute("stroke-width") ?? "1") || 1;
            ctx.lineCap = (shape.getAttribute("stroke-linecap") || "butt") as CanvasLineCap;
            ctx.lineJoin = (shape.getAttribute("stroke-linejoin") || "miter") as CanvasLineJoin;
            ctx.stroke(path);
          }
        }
        ctx.restore();
        if (!across) break;
      }
      if (!down) break;
    }
    ctx.restore();
    return true;
  };

  /** The element's own transform (translate, rotate, scale, transform), or null for none. */
  const transformOf = (style: CSSStyleDeclaration): Transform | null => {
    const plain = style.transform === "none" || /^matrix\(1, 0, 0, 1, [^,]+, [^)]+\)$/.test(style.transform);
    if (style.rotate === "none" && style.scale === "none" && plain) return null;
    const matrix = new DOMMatrix();
    if (style.translate && style.translate !== "none") {
      const [x = "0", y = "0"] = style.translate.split(/\s+/);
      matrix.translateSelf(parseFloat(x) || 0, parseFloat(y) || 0);
    }
    if (style.rotate && style.rotate !== "none") {
      const turn = /(-?[\d.]+)(deg|turn|rad)$/.exec(style.rotate);
      if (turn && !/^[xy]\s/.test(style.rotate)) {
        const value = parseFloat(turn[1]);
        matrix.rotateSelf(
          turn[2] === "turn" ? value * 360 : turn[2] === "rad" ? (value * 180) / Math.PI : value,
        );
      }
    }
    if (style.scale && style.scale !== "none") {
      const [x = "1", y = x] = style.scale.split(/\s+/);
      matrix.scaleSelf(parseFloat(x) || 1, parseFloat(y) || 1);
    }
    if (style.transform !== "none") {
      try {
        matrix.multiplySelf(new DOMMatrix(style.transform));
      } catch {
        return null;
      }
    }
    if (matrix.isIdentity) return null;
    const [ox = "0", oy = "0"] = style.transformOrigin.split(/\s+/);
    return { matrix, ox: parseFloat(ox) || 0, oy: parseFloat(oy) || 0 };
  };

  const drawElement = (element: Element) => {
    if (
      element.classList.contains("visually-hidden") ||
      element.classList.contains("leads") ||
      (element instanceof SVGElement && !(element instanceof SVGSVGElement))
    )
      return;
    const style = getComputedStyle(element);
    if (style.display === "none" || (style.visibility === "hidden" && !element.closest("[data-unprinted]")))
      return;
    const transform =
      element instanceof HTMLElement || element instanceof SVGSVGElement ? transformOf(style) : null;
    if (!transform) {
      drawBox(element, style);
      return;
    }
    if (element instanceof SVGSVGElement) {
      const rect = element.getBoundingClientRect();
      const w = parseFloat(style.width);
      const h = parseFloat(style.height);
      if (!(w > 0 && h > 0) || !inBand(rect.top - h, rect.bottom + h)) return;
      const m = transform.matrix;
      const cx = w / 2 - transform.ox;
      const cy = h / 2 - transform.oy;
      const left = (rect.left + rect.right) / 2 - transform.ox - (m.a * cx + m.c * cy + m.e);
      const topEdge = (rect.top + rect.bottom) / 2 - transform.oy - (m.b * cx + m.d * cy + m.f);
      ctx.save();
      ctx.translate(left + transform.ox, topEdge + transform.oy);
      ctx.transform(m.a, m.b, m.c, m.d, m.e, m.f);
      ctx.translate(-(left + transform.ox), -(topEdge + transform.oy));
      drawSvg(element, style, new DOMRect(left, topEdge, w, h));
      ctx.restore();
      return;
    }
    // Measure the element untransformed, then draw it with its transform about its origin.
    const inline = element.getAttribute("style");
    element.setAttribute(
      "style",
      (inline ?? "") +
        ";transition:none!important;transform:none!important;rotate:none!important;scale:none!important;translate:none!important",
    );
    const untransformed = style.rotate === "none" && style.scale === "none" && style.transform === "none";
    if (untransformed) {
      const rect = element.getBoundingClientRect();
      const ox = rect.left + transform.ox;
      const oy = rect.top + transform.oy;
      const m = transform.matrix;
      ctx.save();
      ctx.translate(ox, oy);
      ctx.transform(m.a, m.b, m.c, m.d, m.e, m.f);
      ctx.translate(-ox, -oy);
    }
    try {
      if (untransformed) drawBox(element, style);
    } finally {
      if (untransformed) ctx.restore();
      element.setAttribute("style", (inline ?? "") + ";transition:none!important");
      void getComputedStyle(element).transform;
      if (inline === null) element.removeAttribute("style");
      else element.setAttribute("style", inline);
    }
    if (!untransformed) drawBox(element, style);
  };

  const drawBox = (element: Element, style: CSSStyleDeclaration) => {
    const box = element.getBoundingClientRect();
    if (element instanceof SVGSVGElement) {
      if (box.width > 0 && box.height > 0 && inBand(box.top, box.bottom)) drawSvg(element, style, box);
      return;
    }
    const parent = element.parentElement;
    if (parent?.classList.contains("lead__bar")) {
      // A lead in its bar, clipped from the left as it is pulled.
      const bar = parent.getBoundingClientRect();
      const cut = (parseFloat(/([\d.]+)%\)$/.exec(style.clipPath)?.[1] ?? "0") || 0) / 100;
      const from = Math.max(bar.left, box.left + box.width * cut);
      const to = Math.min(bar.right, box.right);
      if (to > from && box.height > 0) {
        ctx.fillStyle = style.backgroundColor;
        ctx.fillRect(from, box.top, to - from, box.height);
      }
      return;
    }
    if (
      style.clipPath === "inset(50%)" ||
      (style.overflow === "hidden" && box.width <= 1 && box.height <= 1) ||
      (box.top > top + height && style.display !== "contents")
    )
      return;
    if (box.width > 0 && box.height > 0) {
      drawBoxShadows(style, box, false);
      const webkit = style as unknown as Record<string, string | undefined>;
      const masked =
        ((style.maskImage && style.maskImage !== "none") || (webkit.webkitMaskImage ?? "none") !== "none") &&
        drawMasked(style, box);
      if (!masked) {
        if (isVisibleColour(style.backgroundColor)) {
          ctx.fillStyle = style.backgroundColor;
          ctx.fillRect(box.left, box.top, box.width, box.height);
        }
        if (element.classList.contains("patch")) drawPatch(style, box);
        else drawBackgroundGradients(style, box);
      }
      drawBoxShadows(style, box, true);
      const ring = /^(.+?) 0px 0px 0px ([\d.]+)px$/.exec(style.boxShadow);
      if (ring && "roundRect" in ctx) {
        ctx.strokeStyle = ring[1];
        ctx.lineWidth = parseFloat(ring[2]);
        ctx.beginPath();
        ctx.roundRect(
          box.left - ctx.lineWidth / 2,
          box.top - ctx.lineWidth / 2,
          box.width + ctx.lineWidth,
          box.height + ctx.lineWidth,
          Math.min(parseFloat(style.borderTopLeftRadius) || 0, box.height / 2 + ctx.lineWidth),
        );
        ctx.stroke();
      }
      for (const pseudo of element.classList.contains("inking") ? [] : ["::before", "::after"]) {
        const pseudoStyle = getComputedStyle(element, pseudo);
        if (
          pseudoStyle.content === "none" ||
          pseudoStyle.content === "normal" ||
          pseudoStyle.visibility === "hidden" ||
          parseFloat(pseudoStyle.opacity) === 0 ||
          pseudoStyle.transform !== "none" ||
          pseudoStyle.scale !== "none" ||
          pseudoStyle.rotate !== "none"
        )
          continue;
        if (pseudoStyle.position !== "absolute") {
          if (pseudo === "::before") drawGeneratedText(element, style, pseudoStyle, box);
          continue;
        }
        const w = parseFloat(pseudoStyle.width);
        const h = parseFloat(pseudoStyle.height);
        const left = parseFloat(pseudoStyle.left);
        const topOffset = parseFloat(pseudoStyle.top);
        if (![w, h, left, topOffset].every(Number.isFinite)) continue;
        const extra =
          pseudoStyle.boxSizing === "border-box"
            ? [0, 0]
            : [
                (parseFloat(pseudoStyle.paddingLeft) || 0) +
                  (parseFloat(pseudoStyle.paddingRight) || 0) +
                  (parseFloat(pseudoStyle.borderLeftWidth) || 0) +
                  (parseFloat(pseudoStyle.borderRightWidth) || 0),
                (parseFloat(pseudoStyle.paddingTop) || 0) +
                  (parseFloat(pseudoStyle.paddingBottom) || 0) +
                  (parseFloat(pseudoStyle.borderTopWidth) || 0) +
                  (parseFloat(pseudoStyle.borderBottomWidth) || 0),
              ];
        const x = box.left + element.clientLeft + left;
        const y = box.top + element.clientTop + topOffset;
        const pw = w + extra[0];
        const ph = h + extra[1];
        if (isVisibleColour(pseudoStyle.backgroundColor)) {
          ctx.fillStyle = pseudoStyle.backgroundColor;
          ctx.fillRect(x, y, pw, ph);
        }
        drawBorders(pseudoStyle, x, y, pw, ph);
      }
      // Dot leaders between the first and last child of a flex row (as in a table of contents).
      const after = getComputedStyle(element, "::after");
      if (
        style.display === "flex" &&
        after.content !== "none" &&
        after.borderBottomStyle === "dotted" &&
        element.children.length >= 2
      ) {
        const first = element.children[0];
        const firstRect = first.getClientRects()[0];
        const lastRect = element.children[element.children.length - 1].getClientRects()[0];
        const dot = parseFloat(after.borderBottomWidth) || 1;
        const gapX = parseFloat(style.columnGap) || 0;
        if (firstRect && lastRect && lastRect.left - firstRect.right > gapX * 2 + dot) {
          const firstStyle = getComputedStyle(first);
          ctx.font = fontOf(firstStyle);
          const metrics = ctx.measureText("Hg");
          const ascent = metrics.fontBoundingBoxAscent ?? metrics.actualBoundingBoxAscent;
          const descent = metrics.fontBoundingBoxDescent ?? metrics.actualBoundingBoxDescent;
          const shift = parseFloat(after.translate.split(" ")[1] ?? "") || 0;
          const y = firstRect.top + (firstRect.height - (ascent + descent)) / 2 + ascent + shift - dot / 2;
          ctx.strokeStyle = after.borderBottomColor;
          ctx.lineWidth = dot;
          ctx.setLineDash([dot, dot]);
          ctx.beginPath();
          ctx.moveTo(firstRect.right + gapX, y);
          ctx.lineTo(lastRect.left - gapX, y);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
      const outline = parseFloat(style.outlineWidth) || 0;
      if (outline > 0 && style.outlineStyle !== "none" && style.outlineStyle !== "auto") {
        const out = (parseFloat(style.outlineOffset) || 0) + outline / 2;
        ctx.strokeStyle = style.outlineColor;
        ctx.lineWidth = outline;
        ctx.strokeRect(box.left - out, box.top - out, box.width + out * 2, box.height + out * 2);
      }
      drawBorders(style, box.left, box.top, box.width, box.height);
      if (element instanceof HTMLCanvasElement && element.width > 0 && element.height > 0) {
        try {
          ctx.drawImage(element, box.left, box.top, box.width, box.height);
        } catch {}
        return;
      }
    }
    // Each half of the masthead shows only its side of the crease.
    const masthead = element.classList.contains("masthead__half");
    if (masthead) {
      const crease = (parseFloat(style.getPropertyValue("--mast-crease")) || 50) / 100;
      const at = box.top + box.height * crease;
      ctx.save();
      ctx.beginPath();
      if (element.classList.contains("masthead__half--top"))
        ctx.rect(0, box.top - box.height, width, at - (box.top - box.height));
      else ctx.rect(0, at, width, box.height * 2);
      ctx.clip();
    }
    for (const child of element.childNodes) {
      if (child instanceof Element) drawElement(child);
      else if (child instanceof Text) drawText(child, style, element);
    }
    if (masthead) ctx.restore();
  };

  // Overprinted halftone patches (the colour bar): dots of each plate's colour, multiplied.
  let scratch: HTMLCanvasElement | null = null;
  const dotTiles = new Map<string, HTMLCanvasElement>();
  const dotTile = (colour: string, w: number, h: number, radius: number) => {
    const key = `${colour}|${w}|${h}|${radius}`;
    let tile = dotTiles.get(key);
    if (tile) return tile;
    tile = document.createElement("canvas");
    tile.width = Math.max(1, Math.round(w * scale));
    tile.height = Math.max(1, Math.round(h * scale));
    const tileCtx = tile.getContext("2d")!;
    tileCtx.scale(tile.width / w, tile.height / h);
    tileCtx.fillStyle = colour;
    tileCtx.beginPath();
    tileCtx.arc(w / 2, h / 2, radius, 0, TAU);
    tileCtx.fill();
    dotTiles.set(key, tile);
    return tile;
  };
  const patterns = new Map<HTMLCanvasElement, CanvasPattern | null>();
  const drawPatch = (style: CSSStyleDeclaration, box: DOMRect) => {
    const solid = !style.backgroundImage.includes("radial-gradient");
    const plates = [2, 1, 0]
      .map((index) => ({ index, colour: style.getPropertyValue(`--p${index + 1}`).trim() }))
      .filter((plate) => plate.colour && isVisibleColour(plate.colour));
    if (plates.length === 0) return;
    const single = plates.length === 1;
    const pixelW = Math.ceil(box.width * scale);
    const pixelH = Math.ceil(box.height * scale);
    if (pixelW <= 0 || pixelH <= 0) return;
    let target: CanvasRenderingContext2D = ctx;
    if (!single) {
      scratch ??= document.createElement("canvas");
      if (scratch.width < pixelW || scratch.height < pixelH) {
        scratch.width = Math.max(scratch.width, pixelW);
        scratch.height = Math.max(scratch.height, pixelH);
      }
      const scratchCtx = scratch.getContext("2d");
      if (!scratchCtx) return;
      target = scratchCtx;
      target.setTransform(1, 0, 0, 1, 0, 0);
      target.globalCompositeOperation = "source-over";
      target.clearRect(0, 0, pixelW, pixelH);
      target.setTransform(scale, 0, 0, scale, -box.left * scale, -box.top * scale);
      target.globalCompositeOperation =
        style.getPropertyValue("--overprint").trim() === "screen" ? "screen" : "multiply";
    }
    const positions = solid ? [] : splitList(style.backgroundPosition);
    const sizes = solid ? [] : splitList(style.backgroundSize);
    const radius = (parseFloat(style.getPropertyValue("--r")) || 1.25) + 0.2;
    for (const { index, colour } of plates) {
      if (solid) {
        target.fillStyle = colour;
        target.fillRect(box.left, box.top, box.width, box.height);
        continue;
      }
      const [posX = "0px", posY = "0px"] = (positions[index] ?? "0px 0px").split(/\s+/);
      const [sizeX = "4px", sizeY = sizeX] = (sizes[index] ?? "4px 4px").split(/\s+/);
      const tileW = lengthOf(sizeX, box.width, 4) || 4;
      const tileH = lengthOf(sizeY, box.height, 4) || 4;
      const tile = dotTile(colour, tileW, tileH, radius);
      if (!patterns.has(tile)) patterns.set(tile, target.createPattern(tile, "repeat"));
      const pattern = patterns.get(tile);
      if (pattern) {
        pattern.setTransform(
          new DOMMatrix()
            .translate(
              box.left + lengthOf(posX, box.width - tileW),
              box.top + lengthOf(posY, box.height - tileH),
            )
            .scale(tileW / tile.width, tileH / tile.height),
        );
        target.fillStyle = pattern;
        target.fillRect(box.left, box.top, box.width, box.height);
      }
    }
    if (!single && scratch)
      ctx.drawImage(scratch, 0, 0, pixelW, pixelH, box.left, box.top, pixelW / scale, pixelH / scale);
  };

  // Text that CSS puts in an empty element's ::before (`content: "…"`).
  const drawGeneratedText = (
    element: Element,
    style: CSSStyleDeclaration,
    pseudo: CSSStyleDeclaration,
    box: DOMRect,
  ) => {
    const text = /^"([\s\S]*)"$/.exec(pseudo.content)?.[1];
    if (!text?.trim() || element.children.length > 0 || (element.textContent ?? "").trim()) return;
    ctx.font = fontOf(pseudo);
    if (spacingSupported)
      ctx.letterSpacing = pseudo.letterSpacing === "normal" ? "0px" : pseudo.letterSpacing;
    ctx.fillStyle = pseudo.color;
    ctx.textBaseline = "alphabetic";
    const metrics = ctx.measureText("Hg");
    const ascent = metrics.fontBoundingBoxAscent ?? metrics.actualBoundingBoxAscent;
    const descent = metrics.fontBoundingBoxDescent ?? metrics.actualBoundingBoxDescent;
    const left = box.left + element.clientLeft + (parseFloat(style.paddingLeft) || 0);
    const contentTop = box.top + element.clientTop + (parseFloat(style.paddingTop) || 0);
    const contentHeight =
      element.clientHeight - (parseFloat(style.paddingTop) || 0) - (parseFloat(style.paddingBottom) || 0);
    const centred = /flex|grid/.test(style.display) && style.alignItems === "center";
    const lineHeight = parseFloat(pseudo.lineHeight) || (ascent + descent) * 1.2;
    const lineTop = centred ? contentTop + (contentHeight - lineHeight) / 2 : contentTop;
    ctx.fillText(
      pseudo.textTransform === "uppercase" ? text.toUpperCase() : text,
      left,
      lineTop + (lineHeight - (ascent + descent)) / 2 + ascent,
    );
  };

  ctx.save();
  ctx.translate(0, -top);
  elements.forEach(drawElement);
  ctx.restore();
  freeCanvas(scratch, ...dotTiles.values());
  if (gap <= 0) return { canvas, period: height };
  ctx.fillStyle = paper;
  ctx.fillRect(0, height, width, gap);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(0, height + gap / 2);
  ctx.lineTo(width, height + gap / 2);
  ctx.stroke();
  ctx.setLineDash([]);
  return { canvas, period: height + gap };
}
