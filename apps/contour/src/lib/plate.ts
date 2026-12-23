// Plating for 2D canvas pictures (references/canvas-2d.md): draw only within 1.5 viewports, free
// the backing store when farther, redraw on resize and once fonts arrive. The backing store is the
// CSS size × min(2, devicePixelRatio); `paint` draws in CSS pixels.

export type Paint = (ctx: CanvasRenderingContext2D, width: number, height: number) => void;

export type Plate = { redraw: () => void; stop: () => void };

/** Resolves when the faces the canvases draw with are loaded (they may not be used by any DOM text yet). */
export function fontsReady(): Promise<unknown> {
  const style = getComputedStyle(document.documentElement);
  const faces = ["--font-display", "--font-mono"]
    .map((name) => style.getPropertyValue(name).trim())
    .filter(Boolean);
  return Promise.all(
    faces.flatMap((family) => [
      document.fonts.load(`500 13px ${family}`),
      document.fonts.load(`italic 500 13px ${family}`),
    ]),
  );
}

export function plate(canvas: HTMLCanvasElement, paint: Paint): Plate {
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
  fontsReady().then(redraw, redraw);

  return {
    redraw,
    stop: () => {
      stopped = true;
      sight.disconnect();
      sizes.disconnect();
    },
  };
}
