"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useMotion } from "@/lib/proof";
import { poseHalftone, type HalftonePose } from "./pose-halftone";

// The folded copy in the front-page picture lies still until the reader moves: scrolling down
// turns it and opens it out, and a pointer over it leans it about (bundle `Xt`).

const REST: HalftonePose = { turn: -0.44, open: 0, tilt: 0 };
const EASE = 0.2;
const SETTLED = 0.002;
const SLOW_DRAW_MS = 9;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smoothstep = (x: number) => x * x * (3 - 2 * x);

function followTheReader(canvas: HTMLCanvasElement): () => void {
  const pose = { ...REST };
  const pointer = { x: 0, y: 0 };
  let frame = 0;
  let slow = false;
  let skipped = false;

  // Where the reader's scroll and pointer would put the copy.
  const wanted = (): HalftonePose => {
    const box = canvas.getBoundingClientRect();
    const span = Math.max(1, box.bottom + window.scrollY - window.innerHeight * 0.12);
    const read = clamp01(window.scrollY / span);
    return {
      turn: REST.turn + 0.86 * smoothstep(read) + pointer.x * 0.16,
      open: 0.9 * smoothstep(clamp01((read - 0.04) / 0.76)),
      tilt: pointer.y * 0.1,
    };
  };

  const step = () => {
    frame = 0;
    const box = canvas.getBoundingClientRect();
    if (box.bottom < 0 || box.top > window.innerHeight) return;
    const want = wanted();
    const off = Math.abs(want.turn - pose.turn) + Math.abs(want.open - pose.open) + Math.abs(want.tilt - pose.tilt);
    if (off < SETTLED) return;
    pose.turn += (want.turn - pose.turn) * EASE;
    pose.open += (want.open - pose.open) * EASE;
    pose.tilt += (want.tilt - pose.tilt) * EASE;
    // A slow machine draws every other frame.
    skipped = slow && !skipped;
    if (!skipped) {
      const start = performance.now();
      poseHalftone(canvas, { ...pose });
      slow = performance.now() - start > SLOW_DRAW_MS;
    }
    request();
  };

  const request = () => {
    frame ||= requestAnimationFrame(step);
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const box = canvas.getBoundingClientRect();
    pointer.x = clamp01((event.clientX - box.left) / box.width) * 2 - 1;
    pointer.y = clamp01((event.clientY - box.top) / box.height) * 2 - 1;
    request();
  };

  const onPointerLeave = () => {
    pointer.x = 0;
    pointer.y = 0;
    request();
  };

  window.addEventListener("scroll", request, { passive: true });
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerleave", onPointerLeave);
  request();

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", request);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerleave", onPointerLeave);
  };
}

/** The plate of the front-page picture. While motion is on, the picture follows the reader. */
export function FrontPlate({ children }: { children: ReactNode }) {
  const plate = useRef<HTMLDivElement>(null);
  const motion = useMotion();

  useEffect(() => {
    const canvas = plate.current?.querySelector<HTMLCanvasElement>('canvas[data-halftone="front"]');
    if (!canvas || !motion) return;
    const stop = followTheReader(canvas);
    return () => {
      stop();
      // With motion off the picture is the still one: the copy at rest.
      poseHalftone(canvas, { ...REST });
    };
  }, [motion]);

  return (
    <div className="halftone__plate" ref={plate}>
      {children}
    </div>
  );
}
