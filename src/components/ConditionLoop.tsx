"use client";
import { useEffect, useRef } from "react";
import { readPalette } from "@/lib/map-draw";
import { loopBase, paintLoop, STILL_PHASE, type LoopBase, type LoopKind } from "@/lib/pictures";
import { plate } from "@/lib/plate";

export function ConditionLoop({ kind, label }: { kind: LoopKind; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let base: (LoopBase & { w: number; h: number }) | undefined;
    const picture = plate(ref.current!, (ctx, w, h) => {
      const palette = readPalette();
      if (base?.w !== w || base.h !== h) base = { ...loopBase(kind, w, h, palette), w, h };
      paintLoop(kind, ctx, w, h, STILL_PHASE[kind], base, palette);
    });
    return picture.stop;
  }, [kind]);

  return <canvas ref={ref} className="loop" role="img" aria-label={label} />;
}
