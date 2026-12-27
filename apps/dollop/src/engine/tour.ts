import type Lenis from "lenis";
import { PEAKS } from "@/lib/copy";
import { clamp, ease } from "@/lib/math";
import { home, nowhere, type Page, peak, type Size } from "./scenes";
import { type Box, createWorld, type World } from "./world";

const root = document.documentElement;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Seconds: the colours go, the way there, the colours come. */
const GREY = 0.5;
const COLOUR = 1.5;
const way = (from: number, to: number) => 1 + 0.62 * Math.abs(to - from);

/**
 * One loop for the whole site. The canvas and this loop outlive a page change: `arrive` is told which page React has
 * put in the document, and the camera goes there.
 */
export function tour(host: HTMLElement, lenis: Lenis, first: number) {
  const gone = new AbortController();
  const { signal } = gone;
  const words = [...document.querySelectorAll<HTMLElement>("[data-way]")];
  const line = document.querySelector<HTMLElement>("[data-progress]");
  const ring = document.querySelector<HTMLElement>("[data-ring]");
  const chrome = [...document.querySelectorAll<HTMLElement>("[data-chrome]")];

  let world: World | null = null;
  let page: Page | null = null;
  let size: Size = { width: root.clientWidth, height: innerHeight };
  let lit: HTMLElement[] = [];
  let read: HTMLElement[] = [];
  let zones: { ink: string; top: number }[] = [];
  let pins: { el: HTMLElement; lon: number; lat: number; wide: number }[] = [];

  let at = first; // where the camera is, 0 to 3
  let trip: { from: number; to: number; time: number } | null = null;
  let bound: number | null = null; // where a new page wants it, until the next frame
  let colour = 0;
  let lifted = false;
  let veil = 1;
  let hurry = 1;

  const measure = () => {
    size = { width: root.clientWidth, height: innerHeight };
    page?.measure();
    zones = [...document.querySelectorAll<HTMLElement>("[data-ink]")].map((el) => ({
      ink: el.dataset.ink!,
      top: el.getBoundingClientRect().top + scrollY,
    }));
  };

  const land = () => {
    delete root.dataset.travel;
    lenis.start();
    hurry = 1;
    // A reader without a pointer starts the new page at its title.
    if (scrollY < 10) document.querySelector<HTMLElement>("main h1")?.focus({ preventScroll: true });
  };

  const arrive = (index: number) => {
    const main = document.querySelector<HTMLElement>("main[data-page]");
    delete root.dataset.leaving;
    page = null;
    lit = main ? [...main.querySelectorAll<HTMLElement>("[data-lit]")] : [];
    read = main ? [...main.querySelectorAll<HTMLElement>("[data-read]")] : [];
    pins = main
      ? [...main.querySelectorAll<HTMLElement>("[data-pin]")].map((el) => {
          const [lon, lat] = el.dataset.pin!.split(" ").map((d) => (Number(d) * Math.PI) / 180);
          return { el, lon, lat, wide: el.offsetWidth + 8 };
        })
      : [];
    if (main) page = index ? peak(main, index, PEAKS[index - 1]) : home(main);
    lenis.resize();
    measure();
    if (trip ? trip.to === index : at === index) return;
    root.dataset.travel = "";
    bound = index;
  };

  /** One frame after a page has arrived: by then the router has put the scroll position where it belongs. */
  const depart = (index: number) => {
    bound = null;
    // Coming back to the middle of a page there is no mountain to be seen, so there is nothing to travel past.
    if (scrollY > innerHeight || !world) {
      trip = null;
      at = index;
      veil = 1;
      return land();
    }
    trip = { from: at, to: index, time: 0 };
    lenis.stop();
  };

  const lift = () => {
    if (lifted || signal.aborted) return;
    lifted = true;
    delete root.dataset.loading;
  };
  const come = createWorld(
    host,
    first,
    (part) => line?.style.setProperty("--come", String(part)),
    () => {
      // The driver took the context away: the still pictures take over.
      world = null;
      root.dataset.world = "none";
    },
  ).then((made) => {
    if (signal.aborted) return made?.destroy();
    if (!made) return void (root.dataset.world = "none");
    world = made;
    root.dataset.world = "on";
  });
  void Promise.race([Promise.all([come, document.fonts.ready, wait(700)]), wait(2600)]).then(lift, lift);

  const target: [number, number] = [0, 0];
  const pointer: [number, number] = [0, 0];
  const spot: [number, number] = [-100, -100];
  const mouse: [number, number] = [-100, -100];
  addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      if (mouse[0] < 0) spot.splice(0, 2, event.clientX, event.clientY);
      mouse[0] = event.clientX;
      mouse[1] = event.clientY;
      target[0] = (event.clientX / innerWidth) * 2 - 1;
      target[1] = (event.clientY / innerHeight) * 2 - 1;
      root.dataset.pointer = (event.target as Element | null)?.closest?.("a, button") ? "over" : "free";
    },
    { signal, passive: true },
  );
  document.addEventListener("pointerleave", () => delete root.dataset.pointer, { signal });
  // Whoever cannot wait gets there faster.
  for (const type of ["wheel", "touchmove", "keydown", "pointerdown"])
    addEventListener(type, () => trip && (hurry = 3.2), { signal, passive: true });
  let later = 0;
  const resize = () => {
    clearTimeout(later);
    later = window.setTimeout(() => {
      world?.resize();
      measure();
    }, 120);
  };
  addEventListener("resize", resize, { signal });
  // Texts that open push what follows down; the scenes follow the layout.
  const grown = new ResizeObserver(() => {
    lenis.resize();
    measure();
  });
  grown.observe(document.body);

  const travel = (dt: number) => {
    if (!trip) {
      if (lifted && world) colour = Math.min(1, colour + dt / COLOUR);
      return 0;
    }
    trip.time += dt * hurry;
    const long = way(trip.from, trip.to);
    const t = trip.time;
    const u = clamp((t - GREY * 0.5) / long);
    at = trip.from + (trip.to - trip.from) * (u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2);
    const there = GREY * 0.5 + long;
    if (t < there) colour = Math.max(0, colour - dt / GREY);
    else colour = Math.min(1, (t - there) / COLOUR);
    const salt = ease(0, 0.6, t) * (1 - ease(there, there + 0.7, t));
    words.forEach((el, i) => {
      const x = (i - at) * Math.max(size.width * 0.4, 230);
      el.style.transform = `translate(-50%, -50%) translateX(${x.toFixed(1)}px)`;
      el.style.opacity = String(
        (1 - 0.75 * clamp(Math.abs(i - at))) * ease(0.1, 0.5, t) * (1 - ease(there, there + 0.5, t)),
      );
    });
    if (t > there + 0.45) land();
    if (t > there + COLOUR) trip = null;
    return salt;
  };

  let inks = "";
  let last = 0;
  let clock = 0;
  const frame = (now: number) => {
    lenis.raf(now);
    if (bound !== null) depart(bound);
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    clock += dt;
    const k = 1 - Math.exp(-dt * 4);
    pointer[0] += (target[0] - pointer[0]) * k;
    pointer[1] += (target[1] - pointer[1]) * k;
    if (ring && mouse[0] >= 0) {
      const f = 1 - Math.exp(-dt * 16);
      spot[0] += (mouse[0] - spot[0]) * f;
      spot[1] += (mouse[1] - spot[1]) * f;
      ring.style.transform = `translate(${spot[0].toFixed(1)}px, ${spot[1].toFixed(1)}px)`;
    }
    const salt = travel(dt);
    const goal = "leaving" in root.dataset && scrollY > innerHeight * 0.5 ? 1 : lifted ? 0 : 1;
    veil = goal > veil ? Math.min(1, veil + dt / 0.35) : Math.max(0, veil - dt / 0.9);

    const y = lenis.scroll;
    const { width: W, height: H } = size;
    const inkAt = (place: number) => zones.findLast((zone) => zone.top <= y + place)?.ink ?? "dark";
    const next = `${inkAt(70)} ${inkAt(H - 60)}`;
    if (next !== inks) [root.dataset.high, root.dataset.low] = (inks = next).split(" ");

    for (const el of lit) {
      const box = el.getBoundingClientRect();
      if (box.top > H * 1.1 || box.bottom < -40) continue;
      const p = clamp((H * 0.96 - box.top) / (box.height * 0.6 + H * 0.24));
      el.style.setProperty("--p", p.toFixed(3));
    }
    if (!world || document.hidden) return;

    const look = page ? page.look(y, size) : nowhere(at);
    look.range.at = at;
    look.range.colour = colour;
    look.range.salt = salt;
    look.veil = veil;
    const clear: Box[] = [];
    if (look.vessel || look.sea || look.range.seen > 0)
      for (const el of read) {
        const b = el.getBoundingClientRect();
        if (b.bottom > -80 && b.top < H + 80 && b.width)
          clear.push([b.left - 6, b.top - 4, b.right + 6, b.bottom + 4]);
      }
    look.clear = trip ? [] : clear;
    world.draw(look, y, clock, pointer);

    const s = look.sprout;
    if (pins.length && s) {
      const boxes = [...read, ...chrome].map((el) => el.getBoundingClientRect());
      for (const { el, lon, lat, wide } of pins) {
        // The way back from the shader: turn about the pole, then tilt.
        const a = lon - s.spin;
        const [x0, y0, z0] = [Math.cos(lat) * Math.sin(a), Math.sin(lat), Math.cos(lat) * Math.cos(a)];
        const ct = Math.cos(s.tilt);
        const st = Math.sin(s.tilt);
        const up = y0 * ct - z0 * st;
        const near = y0 * st + z0 * ct;
        const x = s.x + x0 * s.r;
        const yy = s.y - up * s.r;
        const hidden = boxes.some(
          (b) => b.width && x + wide > b.left && x - 10 < b.right && yy + 16 > b.top && yy - 16 < b.bottom,
        );
        const seen =
          ease(0.12, 0.3, near) *
          s.seen *
          (1 - s.night) *
          (x > 16 && x < W - wide && yy > 30 ? 1 : 0) *
          (hidden ? 0 : 1);
        el.style.transform = `translate(${x.toFixed(1)}px, ${yy.toFixed(1)}px)`;
        el.toggleAttribute("data-seen", seen > 0.4);
      }
    } else for (const { el } of pins) el.removeAttribute("data-seen");
  };
  let raf = requestAnimationFrame(function loop(now) {
    raf = requestAnimationFrame(loop);
    frame(now);
  });

  return {
    arrive,
    stop() {
      gone.abort();
      cancelAnimationFrame(raf);
      clearTimeout(later);
      grown.disconnect();
      world?.destroy();
      for (const name of ["travel", "leaving", "world", "pointer", "high", "low"]) delete root.dataset[name];
    },
  };
}
