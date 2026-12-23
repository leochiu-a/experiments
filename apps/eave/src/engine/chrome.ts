import { gsap, ScrollTrigger } from "./gsap";
import { scroller, scrollTo } from "./scroll";
import { motionOn } from "@/lib/motion";

// The header: its colours follow the part of the page under it, its ring turns with the scroll, and
// the line at the left edge says how far down the page is, or takes the reader there.

type Zone = { tone: string; top: number; bottom: number; left: number; right: number };

export function tones(root: Element) {
  const parts = [...root.querySelectorAll<HTMLElement>("header [data-tone]")];
  let zones: Zone[] = [];
  let spots: { el: HTMLElement; x: number; y: number }[] = [];
  const paint = () => {
    for (const { el, x, y } of spots) {
      const at = y + scrollY;
      let tone = "light";
      for (const zone of zones)
        if (at >= zone.top && at < zone.bottom && x >= zone.left && x <= zone.right) tone = zone.tone;
      if (el.dataset.tone !== tone) el.dataset.tone = tone;
    }
  };
  const measure = () => {
    zones = [...root.querySelectorAll<HTMLElement>("[data-zone]")].flatMap((el) => {
      const { top, bottom, left, right, height } = el.getBoundingClientRect();
      if (!height) return [];
      return { tone: el.dataset.zone ?? "light", top: top + scrollY, bottom: bottom + scrollY, left, right };
    });
    spots = parts.map((el) => {
      const { top, left, width, height } = el.getBoundingClientRect();
      return { el, x: left + width / 2, y: top + height / 2 };
    });
    paint();
  };
  measure();
  ScrollTrigger.addEventListener("refresh", measure);
  addEventListener("scroll", paint, { passive: true });
  const size = new ResizeObserver(measure);
  size.observe(root);
  return () => {
    size.disconnect();
    ScrollTrigger.removeEventListener("refresh", measure);
    removeEventListener("scroll", paint);
  };
}

export function ring(root: Element) {
  const rings = [...root.querySelectorAll("[data-ring]")];
  let turn = 0;
  let speed = 30;
  let way = 1;
  const tick = (_: number, elapsed: number) => {
    const velocity = scroller()?.velocity ?? 0;
    if (velocity) way = Math.sign(velocity);
    speed += (way * (30 + 10 * Math.abs(velocity)) - speed) * Math.min(1, elapsed / 160);
    turn = (turn + (speed * Math.min(elapsed, 100)) / 1000) % 360;
    gsap.set(rings, { rotation: turn });
  };
  gsap.ticker.add(tick);
  return () => gsap.ticker.remove(tick);
}

export function depth(root: Element) {
  const bar = root.querySelector<HTMLElement>("[data-depth]");
  const line = bar?.querySelector<HTMLElement>(".depth__line");
  const thumb = bar?.querySelector<HTMLElement>(".depth__thumb");
  if (!bar || !line || !thumb) return () => {};
  const length = () => document.documentElement.scrollHeight - innerHeight;
  const paint = () => {
    const share = Math.min(1, Math.max(0, scrollY / length()));
    const percent = Math.round(share * 100);
    line.style.setProperty("--at", `${share * 100}%`);
    thumb.style.transform = `translateY(${share * bar.offsetHeight}px)`;
    thumb.textContent = `${percent}`.padStart(2, "0");
    thumb.setAttribute("aria-valuenow", `${percent}`);
  };
  const drag = (event: PointerEvent) => {
    if (!thumb.hasPointerCapture(event.pointerId)) return;
    const { top, height } = bar.getBoundingClientRect();
    scrollTo(Math.min(1, Math.max(0, (event.clientY - top) / height)) * length(), true);
  };
  const press = (event: PointerEvent) => thumb.setPointerCapture(event.pointerId);
  const key = (event: KeyboardEvent) => {
    const screen = innerHeight;
    const to = {
      ArrowDown: scrollY + screen / 2,
      ArrowRight: scrollY + screen / 2,
      ArrowUp: scrollY - screen / 2,
      ArrowLeft: scrollY - screen / 2,
      PageDown: scrollY + 2 * screen,
      PageUp: scrollY - 2 * screen,
      Home: 0,
      End: length(),
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    scrollTo(Math.min(length(), Math.max(0, to)));
  };
  paint();
  addEventListener("scroll", paint, { passive: true });
  thumb.addEventListener("pointerdown", press);
  thumb.addEventListener("pointermove", drag);
  thumb.addEventListener("keydown", key);
  return () => {
    removeEventListener("scroll", paint);
    thumb.removeEventListener("pointerdown", press);
    thumb.removeEventListener("pointermove", drag);
    thumb.removeEventListener("keydown", key);
  };
}

/** The circle follows the pointer a little, its words a little more, and both spring back. */
export function magnets(root: Element) {
  if (!motionOn() || !matchMedia("(hover: hover)").matches) return () => {};
  const undo: (() => void)[] = [];
  for (const el of root.querySelectorAll<HTMLElement>("[data-magnet]")) {
    const inner = el.querySelector("[data-magnet-inner]");
    const host = el.parentElement ?? el;
    const move = (event: PointerEvent) => {
      const { left, top, width, height } = host.getBoundingClientRect();
      const x = (event.clientX - left) / width - 0.5;
      const y = (event.clientY - top) / height - 0.5;
      gsap.to(el, { x: x * width * 0.3, y: y * height * 0.3, duration: 0.6, ease: "Out", overwrite: true });
      gsap.to(inner, {
        x: x * width * 0.14,
        y: y * height * 0.14,
        duration: 0.6,
        ease: "Out",
        overwrite: true,
      });
    };
    const leave = () =>
      gsap.to([el, inner], { x: 0, y: 0, duration: 1.6, ease: "elastic.out(1, 0.3)", overwrite: true });
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    undo.push(() => {
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    });
  }
  return () => undo.forEach((fn) => fn());
}
