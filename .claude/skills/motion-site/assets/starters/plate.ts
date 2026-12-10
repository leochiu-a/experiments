// Plating for 2D canvas pictures (references/canvas-2d.md): draw only within 1.5 viewports, free the
// backing store when farther, redraw on resize and once the canvas fonts have arrived. The backing
// store is the CSS size × min(2, devicePixelRatio); `paint` draws in CSS pixels.

export type Paint = (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
export type Plate = { redraw: () => void; stop: () => void };

/**
 * Resolves when the faces canvases draw with are loaded. Canvas text never triggers a font
 * download, and document.fonts.ready can resolve before a face no DOM text uses yet has loaded,
 * so load each one explicitly. `faces` are CSS font shorthands, e.g. ["500 13px Fraunces",
 * "italic 500 13px Fraunces"]; with next/font, read the family from its CSS variable:
 * getComputedStyle(document.documentElement).getPropertyValue("--font-display").
 */
export function fontsReady(faces: string[]): Promise<unknown> {
  return Promise.all(faces.map((face) => document.fonts.load(face).catch(() => [])));
}

export function plate(canvas: HTMLCanvasElement, paint: Paint, faces: string[] = []): Plate {
  let near = false;
  let stopped = false;

  const redraw = () => {
    if (!near || stopped) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(width * ratio);
    const h = Math.round(height * ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    paint(ctx, width, height);
  };

  const sight = new IntersectionObserver(
    ([entry]) => {
      near = entry.isIntersecting;
      if (near) redraw();
      else canvas.width = canvas.height = 0;
    },
    { rootMargin: "150% 0px" },
  );
  sight.observe(canvas);
  const sizes = new ResizeObserver(() => redraw());
  sizes.observe(canvas);
  fontsReady(faces).then(redraw, redraw);

  return {
    redraw,
    stop: () => {
      stopped = true;
      sight.disconnect();
      sizes.disconnect();
    },
  };
}
