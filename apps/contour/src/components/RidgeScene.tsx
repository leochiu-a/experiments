import { useEffect, useRef, useState } from "react";
import { createFlight, hudAt } from "@/lib/flight";
import { keepLine } from "@/lib/keep-line";
import { buildMap, drawMap, readPalette, type MapModel } from "@/lib/map-draw";
import { motionOn, useMotion } from "@/lib/motion-store";
import { plate } from "@/lib/plate";
import { clamp01, drive } from "@/lib/scroll-drive";
import { boundsOf, fitView, km, metres, RIDGE_ROUTE } from "@/lib/terrain";

/** The view of the Ridge Route sheet for a w × h viewport; shared by the DOM map and the 3D sheet. */
export function ridgeView(w: number, h: number) {
  const route = boundsOf(RIDGE_ROUTE.points);
  // Labels sit east of their marks: leave room for "Mt. Varden" beyond the summit.
  const east = w < 700 ? 4.2 : 2.8; // narrow sheets show the label at a larger share of the width
  const box = {
    x: route.x - 0.6,
    y: route.y - 0.6,
    width: route.width + 0.6 + east,
    height: route.height + 1.2,
  };
  return fitView(w, h, box, w < 700 ? 0.03 : 0.08);
}

/**
 * Spec effects 7–8. The sticky sheet shows the DOM map; while the reader is inside the 400lvh gap
 * (0 < p < 1) a WebGL canvas takes its place and flies the route. Motion off, reduced motion and
 * no WebGL2 all show the DOM map in a 100lvh gap.
 */
export function RidgeScene({ summary }: { summary: string }) {
  const gapRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLCanvasElement>(null);
  const hudRef = useRef<HTMLSpanElement>(null);
  const mapDrawn = useRef(() => {});
  const motion = useMotion();
  // Bumped when the WebGL context is lost, to rebuild the scene on a fresh canvas.
  const [generation, setGeneration] = useState(0);

  useEffect(() => {
    let model: MapModel | undefined;
    const picture = plate(mapRef.current!, (ctx, w, h) => {
      if (model?.width !== w || model.height !== h) model = buildMap(w, h, ridgeView(w, h));
      drawMap(ctx, model, readPalette(), { furniture: true });
      mapDrawn.current();
    });
    return picture.stop;
  }, []);

  useEffect(() => {
    if (!motion || !motionOn()) return;
    const root = document.documentElement;
    const gap = gapRef.current!;
    const sheet = sheetRef.current!;
    const hud = hudRef.current!;
    let w = sheet.clientWidth;
    let h = sheet.clientHeight;
    // A fresh canvas per start: destroy() loses the context, and a canvas keeps a lost context for good.
    const canvas = document.createElement("canvas");
    canvas.className = "ridge-gl";
    canvas.setAttribute("aria-hidden", "true");
    sheet.insertBefore(canvas, mapRef.current!.nextSibling);
    const flight = createFlight(canvas, mapRef.current!, w, h, ridgeView(w, h), () =>
      setGeneration((n) => n + 1),
    );
    if (!flight) {
      canvas.remove();
      keepLine(() => root.setAttribute("data-flight", "none"));
      return;
    }

    let last = 0;
    const progress = () => {
      const box = gap.getBoundingClientRect();
      return clamp01(-box.top / (box.height - sheet.clientHeight));
    };
    const apply = (p: number) => {
      last = p;
      sheet.dataset.progress = p.toFixed(3); // read by scripts/motion-shots.mjs to know the scene is at rest
      // Swap inside the holds (p ≤ 0.04, p ≥ 0.96), where the WebGL frame equals the DOM map: robust
      // to sub-pixel layout, unlike a swap at the very ends.
      const flying = p > 0.02 && p < 0.98;
      sheet.toggleAttribute("data-flying", flying);
      if (flying) flight.render(p);
      const here = hudAt(p);
      hud.textContent = `${km(here.km)} · ${metres(here.height)}`;
    };
    mapDrawn.current = () => {
      flight.mapChanged();
      if (sheet.hasAttribute("data-flying")) flight.render(last);
    };
    const stop = drive(gap, { target: progress, apply, ease: 0.2 });
    const sizes = new ResizeObserver(() => {
      if (sheet.clientWidth === w && sheet.clientHeight === h) return;
      w = sheet.clientWidth;
      h = sheet.clientHeight;
      flight.resize(w, h, ridgeView(w, h));
      apply(last);
    });
    sizes.observe(sheet);

    return () => {
      stop();
      sizes.disconnect();
      mapDrawn.current = () => {};
      flight.destroy();
      canvas.remove();
      sheet.removeAttribute("data-flying");
      delete sheet.dataset.progress;
      hud.textContent = summary;
    };
  }, [motion, generation, summary]);

  return (
    <div ref={gapRef} className="ridge-gap">
      <div ref={sheetRef} className="ridge-sheet">
        <canvas
          ref={mapRef}
          className="ridge-map"
          role="img"
          aria-label="Map of the Ridge Route from the trailhead to Mt. Varden"
        />
        <p className="ridge-hud">
          <span className="ridge-hud-label">Ridge Route</span>
          <span ref={hudRef} className="ridge-hud-value">
            {summary}
          </span>
        </p>
      </div>
    </div>
  );
}
