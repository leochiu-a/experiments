// Looping pictures (bundle 13001–13058). One clock drives every loop so they stay in step: about
// twelve frames a second, only while a loop is on screen and the tab is visible. The clock stops
// while the page is turning (`html[data-turning]`), and a loop holds still under a mouse or pen
// so the loupe can read it.

import { pose } from "./plate";

type Loop = { canvas: HTMLCanvasElement; period: number; seen: boolean; held: boolean };

/** The original steps loops at a press-like 12.6 frames a second. */
const FRAME = 79.33333333333333;

const loops = new Set<Loop>();
let frame = 0;
let lastFrame = 0;
let stoppedAt = 0;
let stoppedFor = 0;

const poseAt = (loop: Loop, time: number) =>
  pose(loop.canvas, { turn: 0, open: (time % loop.period) / loop.period, tilt: 0 });

function tick(now: number) {
  frame = 0;
  if (document.hidden || ![...loops].some((loop) => loop.seen)) return;
  if (document.documentElement.hasAttribute("data-turning")) stoppedAt ||= now;
  else {
    if (stoppedAt) stoppedFor += now - stoppedAt;
    stoppedAt = 0;
    if (now - lastFrame >= FRAME) {
      lastFrame = now;
      for (const loop of loops) if (loop.seen && !loop.held) poseAt(loop, now - stoppedFor);
    }
  }
  frame = requestAnimationFrame(tick);
}

function wake() {
  frame ||= requestAnimationFrame(tick);
}

/** Runs the canvas's scene as a loop of `seconds`. Returns the cleanup (the last frame stays posed). */
export function runLoop(canvas: HTMLCanvasElement, seconds: number): () => void {
  const loop: Loop = { canvas, period: (seconds || 6) * 1000, seen: false, held: false };
  if (loops.size === 0) document.addEventListener("visibilitychange", wake);
  loops.add(loop);
  poseAt(loop, performance.now() - stoppedFor);

  const sight = new IntersectionObserver((entries) => {
    for (const entry of entries) loop.seen = entry.isIntersecting;
    wake();
  });
  sight.observe(canvas);
  const hold = (event: PointerEvent) => {
    if (event.pointerType !== "touch") loop.held = event.type === "pointerenter";
  };
  canvas.addEventListener("pointerenter", hold);
  canvas.addEventListener("pointerleave", hold);

  return () => {
    sight.disconnect();
    canvas.removeEventListener("pointerenter", hold);
    canvas.removeEventListener("pointerleave", hold);
    loops.delete(loop);
    if (loops.size === 0) {
      cancelAnimationFrame(frame);
      frame = 0;
      document.removeEventListener("visibilitychange", wake);
    }
  };
}
