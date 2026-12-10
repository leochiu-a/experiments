// One clock for every looping animation on the page, so loops stay in step and cost nothing when
// nobody can see them: it ticks only while at least one loop is on screen and the tab is visible,
// at a fixed frame rate (a stepped, printed look; set FRAME_MS to 0 for every display frame).

const FRAME_MS = 1000 / 12.6;

type Loop = { draw: (time: number) => void; seen: boolean; held: boolean };

const loops = new Set<Loop>();
let frame = 0;
let last = 0;

function tick(now: number) {
  frame = 0;
  if (document.hidden || ![...loops].some((loop) => loop.seen)) return; // sleeps; wake() restarts it
  if (now - last >= FRAME_MS) {
    last = now;
    for (const loop of loops) if (loop.seen && !loop.held) loop.draw(now);
  }
  frame = requestAnimationFrame(tick);
}

function wake() {
  frame ||= requestAnimationFrame(tick);
}

/**
 * Runs `draw(time)` on the shared clock while `element` is on screen. Hovering with a mouse or pen
 * holds it still (so a loupe or tooltip can read it). Returns the cleanup.
 */
export function runLoop(element: Element, draw: (time: number) => void): () => void {
  const loop: Loop = { draw, seen: false, held: false };
  if (loops.size === 0) document.addEventListener("visibilitychange", wake);
  loops.add(loop);
  draw(performance.now());
  const sight = new IntersectionObserver(([entry]) => {
    loop.seen = entry.isIntersecting;
    wake();
  });
  sight.observe(element);
  const hold = (event: Event) => {
    if ((event as PointerEvent).pointerType !== "touch") loop.held = event.type === "pointerenter";
  };
  element.addEventListener("pointerenter", hold);
  element.addEventListener("pointerleave", hold);
  return () => {
    sight.disconnect();
    element.removeEventListener("pointerenter", hold);
    element.removeEventListener("pointerleave", hold);
    loops.delete(loop);
    if (loops.size === 0) {
      cancelAnimationFrame(frame);
      frame = 0;
      document.removeEventListener("visibilitychange", wake);
    }
  };
}
