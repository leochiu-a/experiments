// Pictures posed by the reader rather than by a clock (motion on only):
// - the front picture turns and unfolds as the front page scrolls, and leans to the pointer
//   (bundle 6478–6552);
// - the desk figures (blue pencil, leads, scissors) play out as they scroll up the screen
//   (bundle 7224–7273).
// Both ease toward their target each frame, and skip every other pose when posing is slow (> 9 ms).

import { clamp01 } from "./kit";
import { pose } from "./plate";
import { FRONT_REST } from "./scenes/front";

const smoothstep = (t: number) => t * t * (3 - 2 * t);

/** Turns and unfolds the front picture with the scroll, and leans it toward the pointer. */
export function driveFront(canvas: HTMLCanvasElement): () => void {
  const current = { ...FRONT_REST };
  const lean = { x: 0, y: 0 };
  let frame = 0;
  let slow = false;
  let skip = false;

  const goal = () => {
    const box = canvas.getBoundingClientRect();
    const span = Math.max(1, box.bottom + window.scrollY - window.innerHeight * 0.12);
    const scrolled = clamp01(window.scrollY / span);
    return {
      turn: FRONT_REST.turn + 0.86 * smoothstep(scrolled) + lean.x * 0.16,
      open: 0.9 * smoothstep(clamp01((scrolled - 0.04) / 0.76)),
      tilt: lean.y * 0.1,
    };
  };
  const step = () => {
    frame = 0;
    const box = canvas.getBoundingClientRect();
    if (box.bottom < 0 || box.top > window.innerHeight) return;
    const to = goal();
    const distance =
      Math.abs(to.turn - current.turn) + Math.abs(to.open - current.open) + Math.abs(to.tilt - current.tilt);
    if (distance < 0.002) return;
    current.turn += (to.turn - current.turn) * 0.2;
    current.open += (to.open - current.open) * 0.2;
    current.tilt += (to.tilt - current.tilt) * 0.2;
    skip = slow && !skip;
    if (!skip) {
      const started = performance.now();
      pose(canvas, { ...current });
      slow = performance.now() - started > 9;
    }
    schedule();
  };
  const schedule = () => {
    frame ||= requestAnimationFrame(step);
  };
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const box = canvas.getBoundingClientRect();
    lean.x = clamp01((event.clientX - box.left) / box.width) * 2 - 1;
    lean.y = clamp01((event.clientY - box.top) / box.height) * 2 - 1;
    schedule();
  };
  const onLeave = () => {
    lean.x = 0;
    lean.y = 0;
    schedule();
  };

  window.addEventListener("scroll", schedule, { passive: true });
  canvas.addEventListener("pointermove", onPointer);
  canvas.addEventListener("pointerleave", onLeave);
  schedule();
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", schedule);
    canvas.removeEventListener("pointermove", onPointer);
    canvas.removeEventListener("pointerleave", onLeave);
  };
}

/** How far the opening press run pushes its page down (bundle `on`, 6755). */
function pressRunOffset(view: Element | null): number {
  const run = view?.querySelector<HTMLElement>(":scope > [data-pressrun]");
  if (!view || !run || run.offsetHeight === 0) return 0;
  return Math.max(0, (view.querySelector(":scope > .press-margin") ?? view).getBoundingClientRect().top);
}

/** Plays a desk figure out as it rises through the viewport: `open` 0 low on screen → 1 near the top. */
export function driveDesk(canvas: HTMLCanvasElement): () => void {
  const view = canvas.closest("[data-taxi-view]");
  let at = -1;
  let posed = false;
  let frame = 0;
  let slow = false;
  let skip = false;

  const step = () => {
    frame = 0;
    const viewport = window.innerHeight;
    skip = slow && !skip;
    const box = canvas.getBoundingClientRect();
    const top = box.top - pressRunOffset(view);
    if (box.height === 0 || top + box.height < 0 || top > viewport) return;
    const goal = clamp01((clamp01((viewport - top) / (viewport + box.height)) - 0.12) / 0.7);
    if (at < 0) at = goal;
    const delta = goal - at;
    if (Math.abs(delta) < 0.003 && posed) return;
    at += delta * 0.25;
    if (!skip) {
      const started = performance.now();
      pose(canvas, { turn: 0, open: at, tilt: 0 });
      if (!posed) canvas.dataset.posed = "1";
      posed = true;
      slow = performance.now() - started > 9;
    }
    schedule();
  };
  const schedule = () => {
    frame ||= requestAnimationFrame(step);
  };

  window.addEventListener("scroll", schedule, { passive: true });
  step();
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", schedule);
    delete canvas.dataset.posed;
  };
}
