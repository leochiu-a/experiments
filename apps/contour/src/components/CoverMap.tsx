import { useEffect, useRef } from "react";
import { buildMap, drawMap, readPalette, type MapModel, type MapState } from "@/lib/map-draw";
import { motionOn, useMotion } from "@/lib/motion-store";
import { plate } from "@/lib/plate";
import { clamp01 } from "@/lib/scroll-drive";
import { fitView, RANGE } from "@/lib/terrain";

// Intro timeline (spec effects 2–6), ms from mount. Letters and nav are timed in CSS from the
// moment `data-intro` becomes "run"; the map is drawn here, frame by frame.
const LEVEL_STEP = 110;
const LEVEL_FADE = 240;
const TRAIL_START = 2100;
const TRAIL_END = 3100;
const INTRO_END = 3400;

const easeOutQuad = (t: number) => 1 - (1 - t) * (1 - t);
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

const introPose = (t: number): MapState => ({
  levelAlpha: (i) => easeOutQuad(clamp01((t - i * LEVEL_STEP) / LEVEL_FADE)),
  trail: easeInOutCubic(clamp01((t - TRAIL_START) / (TRAIL_END - TRAIL_START))),
});

export function CoverMap() {
  const ref = useRef<HTMLCanvasElement>(null);
  const motion = useMotion();

  useEffect(() => {
    const root = document.documentElement;
    const intro = motion && motionOn() && root.hasAttribute("data-intro");
    let state: MapState = intro ? introPose(0) : {};
    let model: MapModel | undefined;
    const picture = plate(ref.current!, (ctx, w, h) => {
      if (model?.width !== w || model.height !== h)
        model = buildMap(w, h, fitView(w, h, { x: 0, y: 0, ...RANGE }, 0.02));
      drawMap(ctx, model, readPalette(), state);
    });
    if (!intro) {
      root.removeAttribute("data-intro");
      return picture.stop;
    }

    let frame = 0;
    let running = true;
    const skips = ["wheel", "touchstart", "keydown"] as const;
    const finish = () => {
      if (!running) return;
      running = false;
      cancelAnimationFrame(frame);
      for (const type of skips) window.removeEventListener(type, finish);
      state = {};
      root.removeAttribute("data-intro");
      picture.redraw();
    };
    const started = performance.now();
    const tick = (now: number) => {
      const t = now - started;
      if (t >= INTRO_END) return finish();
      state = introPose(t);
      picture.redraw();
      frame = requestAnimationFrame(tick);
    };
    root.setAttribute("data-intro", "run");
    frame = requestAnimationFrame(tick);
    for (const type of skips) window.addEventListener(type, finish, { passive: true });
    return () => {
      finish();
      picture.stop();
    };
  }, [motion]);

  return (
    <canvas
      ref={ref}
      className="cover-map"
      role="img"
      aria-label="Contour map of the Varden Range with the Ridge Route in red"
    />
  );
}
