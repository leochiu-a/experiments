"use client";
import { useEffect, useRef } from "react";
import { buildMap, drawMap, readPalette, type MapModel } from "@/lib/map-draw";
import { plate } from "@/lib/plate";
import { boundsOf, fitView, RIDGE_ROUTE } from "@/lib/terrain";

/** The view of the Ridge Route sheet for a w × h viewport; shared by the DOM map and the 3D sheet. */
export function ridgeView(w: number, h: number) {
  const route = boundsOf(RIDGE_ROUTE.points);
  // Labels sit east of their marks: leave room for "Mt. Varden" beyond the summit.
  const box = { x: route.x - 0.6, y: route.y - 0.6, width: route.width + 2.8, height: route.height + 1.2 };
  return fitView(w, h, box, w < 700 ? 0.03 : 0.08);
}

export function RidgeScene({ summary }: { summary: string }) {
  const mapRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let model: MapModel | undefined;
    const picture = plate(mapRef.current!, (ctx, w, h) => {
      if (model?.width !== w || model.height !== h) model = buildMap(w, h, ridgeView(w, h));
      drawMap(ctx, model, readPalette(), { furniture: true });
    });
    return picture.stop;
  }, []);

  return (
    <div className="ridge-gap">
      <div className="ridge-sheet">
        <canvas ref={mapRef} className="ridge-map" role="img" aria-label="Map of the Ridge Route from the trailhead to Mt. Varden" />
        <p className="ridge-hud" aria-live="off">
          <span className="ridge-hud-label">Ridge Route</span>
          <span className="ridge-hud-value">{summary}</span>
        </p>
      </div>
    </div>
  );
}
