"use client";
import { useEffect, useRef } from "react";
import { readPalette } from "@/lib/map-draw";
import { motionOn, useMotion } from "@/lib/motion-store";
import { paintProfile } from "@/lib/pictures";
import { plate } from "@/lib/plate";
import { clamp01, drive, smoothstep, viewProgress } from "@/lib/scroll-drive";
import { TRAILS } from "@/lib/terrain";

/** Spec effect 9: the profile draws in over view progress 0.15–0.55; motion off shows it whole. */
export function Profile({ slug }: { slug: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const motion = useMotion();

  useEffect(() => {
    const canvas = ref.current!;
    const trail = TRAILS.find((each) => each.slug === slug)!;
    let open = 1;
    const picture = plate(canvas, (ctx, w, h) => paintProfile(ctx, w, h, trail, open, readPalette(), slug === "ridge"));
    if (!motion || !motionOn()) return picture.stop;
    const stop = drive(canvas, {
      target: () => smoothstep(clamp01((viewProgress(canvas) - 0.15) / 0.4)),
      apply: (value) => {
        open = value;
        picture.redraw();
      },
    });
    return () => {
      stop();
      picture.stop();
    };
  }, [motion, slug]);

  return <canvas ref={ref} className="profile" aria-hidden="true" />;
}
