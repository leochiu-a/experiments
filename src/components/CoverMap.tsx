"use client";
import { useEffect, useRef } from "react";
import { buildMap, drawMap, readPalette, type MapModel } from "@/lib/map-draw";
import { plate } from "@/lib/plate";
import { fitView, RANGE } from "@/lib/terrain";

export function CoverMap() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    let model: MapModel | undefined;
    const picture = plate(canvas, (ctx, w, h) => {
      if (model?.width !== w || model.height !== h)
        model = buildMap(w, h, fitView(w, h, { x: 0, y: 0, ...RANGE }, 0.02));
      drawMap(ctx, model, readPalette());
    });
    return picture.stop;
  }, []);

  return <canvas ref={ref} className="cover-map" role="img" aria-label="Contour map of the Varden Range with the Ridge Route in red" />;
}
