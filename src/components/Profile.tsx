"use client";
import { useEffect, useRef } from "react";
import { readPalette } from "@/lib/map-draw";
import { paintProfile } from "@/lib/pictures";
import { plate } from "@/lib/plate";
import { TRAILS } from "@/lib/terrain";

export function Profile({ slug }: { slug: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const trail = TRAILS.find((each) => each.slug === slug)!;
    const picture = plate(ref.current!, (ctx, w, h) => paintProfile(ctx, w, h, trail, 1, readPalette(), slug === "ridge"));
    return picture.stop;
  }, [slug]);

  return <canvas ref={ref} className="profile" aria-hidden="true" />;
}
