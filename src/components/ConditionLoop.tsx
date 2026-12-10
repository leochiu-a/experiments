"use client";
import { useEffect, useRef } from "react";
import { readPalette } from "@/lib/map-draw";
import { motionOn, useMotion } from "@/lib/motion-store";
import { loopBase, paintLoop, PERIOD, STILL_PHASE, type LoopBase, type LoopKind } from "@/lib/pictures";
import { plate } from "@/lib/plate";
import { runLoop } from "@/lib/shared-clock";

/** Spec effects 10–13: loops on the shared 12.6 fps clock; motion off shows the still pose. */
export function ConditionLoop({ kind, label }: { kind: LoopKind; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const motion = useMotion();

  useEffect(() => {
    const canvas = ref.current!;
    let phase = STILL_PHASE[kind];
    let base: (LoopBase & { w: number; h: number }) | undefined;
    const picture = plate(canvas, (ctx, w, h) => {
      const palette = readPalette();
      if (base?.w !== w || base.h !== h) base = { ...loopBase(kind, w, h, palette), w, h };
      paintLoop(kind, ctx, w, h, phase, base, palette);
    });
    if (!motion || !motionOn()) return picture.stop;
    const stop = runLoop(canvas, (time) => {
      phase = (time / 1000 / PERIOD[kind]) % 1;
      picture.redraw();
    });
    return () => {
      stop();
      picture.stop();
    };
  }, [motion, kind]);

  return <canvas ref={ref} className="loop" role="img" aria-label={label} />;
}
