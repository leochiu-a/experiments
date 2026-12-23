// The loupe (bundle 6349–6423): hover a picture with a mouse or pen and a reading glass follows the
// pointer, showing the screen at half the pitch. One set of window listeners serves every picture.

import { hasLoupe, setLoupe, type Point } from "./plate";

/**
 * Where the pointer is over another surface that shows the page (the opening press draws the
 * front page on its own canvas): `onPage` maps a viewport point on `element` to the viewport point
 * on the page under it, so the loupe follows there.
 */
export type LoupeRedirect = { element: Element; onPage: (x: number, y: number) => Point };

let pointer: Point | null = null;
let under: Element | null = null;
let target: Point | null = null;
let redirect: LoupeRedirect | null = null;
const watchers = new Set<() => void>();
let listening = false;

function locate() {
  under = pointer ? document.elementFromPoint(pointer.x, pointer.y) : null;
  target = pointer
    ? redirect && under === redirect.element
      ? redirect.onPage(pointer.x, pointer.y)
      : pointer
    : null;
}

function notify() {
  if (!pointer && watchers.size === 0) return;
  locate();
  watchers.forEach((watch) => watch());
}

/** Sets (or clears) the surface the loupe sees the page through. */
export function setLoupeRedirect(next: LoupeRedirect | null) {
  redirect = next;
  notify();
}

function listen() {
  if (listening) return;
  listening = true;
  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch") return;
      pointer = { x: event.clientX, y: event.clientY };
      notify();
    },
    { passive: true },
  );
  document.documentElement.addEventListener("pointerleave", () => {
    pointer = null;
    notify();
  });
  // The page moving under a still pointer: look again once per frame, not once per scroll event.
  let frame = 0;
  window.addEventListener(
    "scroll",
    () => {
      if (pointer) frame ||= requestAnimationFrame(() => ((frame = 0), notify()));
    },
    { passive: true },
  );
}

const inside = (box: DOMRect, point: Point | null): point is Point =>
  point !== null &&
  point.x >= box.left &&
  point.x <= box.right &&
  point.y >= box.top &&
  point.y <= box.bottom;

/** Lets the loupe follow the pointer over this canvas. Returns the cleanup. */
export function followPointer(canvas: HTMLCanvasElement): () => void {
  listen();
  let frame = 0;
  let retry = 0;
  let eased: Point | null = null;

  const step = () => {
    frame = 0;
    clearTimeout(retry);
    locate();
    const box = canvas.getBoundingClientRect();
    const over = inside(box, target);
    const covered = over && under !== canvas && under !== redirect?.element;
    if (!over || covered) {
      eased = null;
      setLoupe(canvas, null);
      // Something lies over the picture here; look again shortly (it may be moving away).
      if (covered) retry = window.setTimeout(schedule, 200);
      return;
    }
    const goal = { x: target!.x - box.left, y: target!.y - box.top };
    eased ??= { ...goal };
    eased.x += (goal.x - eased.x) * 0.3;
    eased.y += (goal.y - eased.y) * 0.3;
    setLoupe(canvas, { ...eased });
    if (Math.abs(goal.x - eased.x) + Math.abs(goal.y - eased.y) > 0.4) frame = requestAnimationFrame(step);
  };
  const schedule = () => {
    frame ||= requestAnimationFrame(step);
  };
  const watch = () => {
    if (hasLoupe(canvas) || (target && inside(canvas.getBoundingClientRect(), target))) schedule();
  };

  watchers.add(watch);
  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(retry);
    setLoupe(canvas, null);
    watchers.delete(watch);
  };
}
