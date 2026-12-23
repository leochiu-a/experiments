import { motionOn } from "@/lib/motion";
import { gsap, ScrollTrigger } from "./gsap";
import { scroller } from "./scroll";

type Zone = { tone: string; top: number; bottom: number; only?: string };

/** The header and the wind button take the colour that reads on what is under them. */
export function tones(root: Element) {
  const parts = [...root.querySelectorAll<HTMLElement>("[data-head], [data-hum]")];
  const nameOf = (el: HTMLElement) => (el.hasAttribute("data-head") ? "head" : "hum");
  let zones: Zone[] = [];
  const paint = () => {
    for (const el of parts) {
      const at = scrollY + (nameOf(el) === "head" ? 28 : innerHeight - 28);
      let tone = "dark";
      for (const zone of zones)
        if ((!zone.only || zone.only === nameOf(el)) && at >= zone.top && at < zone.bottom) tone = zone.tone;
      if (el.dataset.tone !== tone) el.dataset.tone = tone;
    }
  };
  const measure = () => {
    zones = [...root.querySelectorAll<HTMLElement>("[data-zone]")].map((el) => {
      const { top, bottom } = el.getBoundingClientRect();
      return {
        tone: el.dataset.zone ?? "dark",
        top: top + scrollY,
        bottom: bottom + scrollY,
        only: el.dataset.for,
      };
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

/** The header goes away on the way down and comes back on the way up. */
export function headroom(root: Element) {
  const head = root.querySelector<HTMLElement>("[data-head]");
  if (!head) return () => {};
  let last = scrollY;
  const look = () => {
    if (Math.abs(scrollY - last) < 6) return;
    head.toggleAttribute(
      "data-away",
      scrollY > last && scrollY > innerHeight && !head.contains(document.activeElement),
    );
    last = scrollY;
  };
  const back = () => head.removeAttribute("data-away");
  addEventListener("scroll", look, { passive: true });
  head.addEventListener("focusin", back);
  return () => {
    removeEventListener("scroll", look);
    head.removeEventListener("focusin", back);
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
      const x = ((event.clientX - left) / width - 0.5) * width;
      const y = ((event.clientY - top) / height - 0.5) * height;
      const to = { duration: 0.6, ease: "Out", overwrite: true };
      gsap.to(el, { ...to, x: x * 0.3, y: y * 0.3 });
      gsap.to(inner, { ...to, x: x * 0.14, y: y * 0.14 });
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

/** The pins of the map swell as the pointer comes near, and the paths shift under them. */
export function map(root: Element) {
  const box = root.querySelector<HTMLElement>("[data-map]");
  if (!box || !motionOn() || !matchMedia("(hover: hover)").matches) return () => {};
  const pins = [...box.querySelectorAll<HTMLElement>("[data-pin]")];
  const tracks = box.querySelector("[data-map-tracks]");
  const move = (event: PointerEvent) => {
    const { left, top, width, height } = box.getBoundingClientRect();
    for (const pin of pins) {
      const x = left + pin.offsetLeft;
      const y = top + pin.offsetTop;
      const near = Math.max(0, 1 - Math.hypot(event.clientX - x, event.clientY - y) / 240);
      gsap.to(pin, {
        scale: 1 + near * 0.5,
        opacity: 0.6 + near * 0.4,
        duration: 0.5,
        ease: "Out",
        overwrite: true,
      });
    }
    gsap.to(tracks, {
      x: -24 * ((event.clientX - left) / width - 0.5),
      y: -24 * ((event.clientY - top) / height - 0.5),
      duration: 1.2,
      ease: "Out",
      overwrite: true,
    });
  };
  const leave = () => {
    gsap.to(pins, { scale: 1, opacity: 1, duration: 0.8, ease: "Out", overwrite: true });
    gsap.to(tracks, { x: 0, y: 0, duration: 1.2, ease: "Out", overwrite: true });
  };
  box.addEventListener("pointermove", move);
  box.addEventListener("pointerleave", leave);
  return () => {
    box.removeEventListener("pointermove", move);
    box.removeEventListener("pointerleave", leave);
  };
}

/** The belt of words: always moving, faster while the page is, and the way the page goes. */
export function belt(root: Element) {
  const track = root.querySelector("[data-belt] > div");
  if (!track || !motionOn()) return () => {};
  const loop = gsap.to(track, { xPercent: -50, duration: 24, ease: "none", repeat: -1 });
  // Far from its start, so that it can also run backwards.
  loop.totalTime(24 * 50);
  let speed = 1;
  let way = 1;
  const tick = () => {
    const velocity = scroller()?.velocity ?? 0;
    if (Math.abs(velocity) > 0.5) way = Math.sign(velocity);
    speed += (way * (1 + Math.min(6, Math.abs(velocity) * 0.16)) - speed) * 0.08;
    loop.timeScale(speed);
  };
  gsap.ticker.add(tick);
  return () => gsap.ticker.remove(tick);
}
