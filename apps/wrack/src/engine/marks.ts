// What the reader does to the beach: grooves in the sand, rings on the water.
import type { Ring, Stroke } from "./sea";

type Where = { cam: () => number; line: () => number };

/** The reader's eleven metres are measured like this: a window is as wide as a stride and a half. */
const metre = () => innerWidth / 3.2;

export function startMarks(root: HTMLElement, signal: AbortSignal, where: Where) {
  const strokes: Stroke[] = [];
  const rings: Ring[] = [];
  let length = 0;
  let lastRing = 0;

  /** Sand takes a mark above the line; water takes a ring. */
  const touch = (x0: number, y0: number, x1: number, y1: number, press: number) => {
    const far = Math.hypot(x1 - x0, y1 - y0);
    if (y1 < where.line()) {
      strokes.push({ x0, y0, x1, y1, press });
      if (press > 0.5) length += far / metre();
    } else if (performance.now() - lastRing > 130 && far > 1) {
      lastRing = performance.now();
      rings.unshift({ x: x1, y: y1, age: 0, strength: Math.min(1, 0.3 + far / 40) });
      rings.length = Math.min(rings.length, 4);
    }
  };

  let from: { x: number; y: number } | null = null;
  let pressed = false;
  const on = <K extends keyof HTMLElementEventMap>(
    name: K,
    act: (event: HTMLElementEventMap[K]) => void,
    passive = true,
  ) => root.addEventListener(name, act, { signal, passive });

  // Mouse and pen. Resting on the sand leaves the lightest line; pressing writes. On text, a press selects.
  on("pointerdown", (event) => {
    if (event.pointerType === "touch" || event.button) return;
    if ((event.target as Element).closest("[data-ink], button, a")) return;
    pressed = true;
    from = { x: event.clientX, y: event.clientY + where.cam() };
    touch(from.x, from.y, from.x + 0.1, from.y, 1);
  });
  addEventListener("pointerup", () => (pressed = false), { signal });
  addEventListener("blur", () => ((pressed = false), (from = null)), { signal });
  on("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    for (const point of event.getCoalescedEvents?.() ?? [event]) {
      const to = { x: point.clientX, y: point.clientY + where.cam() };
      if (from && Math.hypot(to.x - from.x, to.y - from.y) < 260)
        touch(from.x, from.y, to.x, to.y, pressed ? 1 : 0.36);
      from = to;
    }
  });
  on("pointerleave", () => (from = null));

  // Fingers. The finger that scrolls lowers the sea and marks the sand with one movement. Held still first, it only writes.
  let finger: { id: number; x: number; y: number; since: number; writes: boolean } | null = null;
  on("touchstart", (event) => {
    const touchPoint = event.changedTouches[0]!;
    if ((event.target as Element).closest("button, a") || event.touches.length > 1)
      return void (finger = null);
    finger = {
      id: touchPoint.identifier,
      x: touchPoint.clientX,
      y: touchPoint.clientY + where.cam(),
      since: event.timeStamp,
      writes: false,
    };
  });
  on(
    "touchmove",
    (event) => {
      const point = [...event.changedTouches].find((one) => one.identifier === finger?.id);
      if (!point || !finger) return;
      const x = point.clientX;
      const y = point.clientY + where.cam();
      if (
        !finger.writes &&
        event.timeStamp - finger.since > 260 &&
        Math.hypot(x - finger.x, y - finger.y) < 14
      )
        finger.writes = true;
      if (finger.writes && event.cancelable) event.preventDefault();
      if (Math.hypot(x - finger.x, y - finger.y) < 260)
        touch(finger.x, finger.y, x, y, finger.writes ? 1 : 0.62);
      finger.x = x;
      finger.y = y;
      if (!finger.writes) finger.since = event.timeStamp - 200;
    },
    false,
  );
  on("touchend", () => (finger = null));
  on("touchcancel", () => (finger = null));

  // Keys. The button takes the arrows while it is pressed in; Escape or leaving it gives them back.
  const stick = root.querySelector<HTMLButtonElement>("[data-stick]")!;
  const point = root.querySelector<HTMLElement>("[data-point]")!;
  const said = root.querySelector<HTMLElement>("[data-said]")!;
  let tip = { x: 0, y: 0 };
  const show = () => {
    point.style.transform = `translate(${tip.x}px, ${tip.y - where.cam()}px)`;
  };
  const hold = (held: boolean) => {
    stick.setAttribute("aria-pressed", String(held));
    point.hidden = !held;
    if (!held) return;
    const line = where.line() - where.cam();
    tip = { x: innerWidth * 0.42, y: where.cam() + Math.max(60, Math.min(innerHeight * 0.7, line - 120)) };
    show();
  };
  stick.addEventListener("click", () => hold(stick.getAttribute("aria-pressed") !== "true"), { signal });
  stick.addEventListener("blur", () => hold(false), { signal });
  stick.addEventListener(
    "keydown",
    (event) => {
      if (stick.getAttribute("aria-pressed") !== "true") return;
      if (event.key === "Escape") return hold(false);
      const step = event.shiftKey ? 34 : 12;
      const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
      if (!way) return;
      event.preventDefault();
      const cam = where.cam();
      const to = {
        x: Math.min(innerWidth - 10, Math.max(10, tip.x + way[0]! * step)),
        y: Math.min(cam + innerHeight - 10, Math.max(cam + 10, tip.y + way[1]! * step)),
      };
      const dry = to.y < where.line();
      touch(tip.x, tip.y, to.x, to.y, 1);
      tip = to;
      show();
      if (!event.repeat)
        said.textContent = dry ? `${length.toFixed(1)} metres written` : "Under water. Nothing stays";
    },
    { signal },
  );

  return {
    metres: () => Math.round(length * 10) / 10,
    /** Strokes since the last frame; what does not fit in one waits for the next. */
    take: () => strokes.splice(0, 12),
    rings: (dt: number) => {
      for (const ring of rings) ring.age += dt;
      return rings;
    },
  };
}
