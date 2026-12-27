import type Lenis from "lenis";
import { clamp, ease } from "@/lib/math";
import { type Box, createCrowd, type Frame, MOST, ribbonHalf } from "./crowd";
import { cues } from "./cues";
import { CROWD_LASTS, CROWD_SCENE, SCENES } from "./scenes";
import { createSprites } from "./sprites";

const root = document.documentElement;
/** How fast the opening runs, and where its two halves meet (engine/crowd.ts counts the same seconds). */
const PACE = 1.25;
const LEAVE = 1.75;
const OVER = 3;

/** One loop: where the page is, what each scene makes of that, then the pictures behind it. */
export function story(
  page: HTMLElement,
  lenis: Lenis,
  pick: (index: number | null) => void,
  sheets: string[],
) {
  const gone = new AbortController();
  const { signal } = gone;
  const host = document.querySelector<HTMLElement>("[data-crowd]")!;
  const count = document.querySelector<HTMLElement>("[data-count]");
  const words = [...document.querySelectorAll<HTMLElement>("[data-word]")];
  const steps = [...document.querySelectorAll<HTMLElement>("[data-step]")];
  const sections = [...page.querySelectorAll<HTMLElement>("[data-scene]")];

  const chrome = [...document.querySelectorAll<HTMLElement>("[data-chrome]")];

  let size = { width: 0, height: 0 };
  let unit = 1;
  const measure = () => {
    // Scrolling is counted in small windows (without the bars of a phone); a stage is as high as the large one.
    unit = root.clientHeight;
    size = { width: root.clientWidth, height: page.querySelector<HTMLElement>(".stage")!.offsetHeight };
    return sections.map((el) => {
      const name = el.dataset.scene!;
      const top = el.offsetTop;
      return { el, name, top, long: el.offsetHeight / unit, ...SCENES[name](el, size) };
    });
  };
  let scenes = measure();
  const texts = sections.map(cues);
  let marks = steps.map((el) => document.getElementById(el.dataset.step!)!.offsetTop);

  // The opening runs only at the very beginning of the page.
  let opening = location.hash || scrollY > 10 ? OVER : 0;
  let lifted = false;
  let crowd: ReturnType<typeof createCrowd> | null = null;
  let resizeSprites = () => {};
  let come = 0; // the pictures fade in when they arrive after the opening
  let stale = true;
  const hurry = () => {
    if (opening > 0 && opening < LEAVE) opening = LEAVE;
  };
  for (const type of ["wheel", "touchstart", "keydown", "pointerdown"])
    addEventListener(type, hurry, { signal, passive: true });

  const sprites = createSprites(
    host,
    MOST,
    sheets,
    (part) => count && (count.textContent = String(Math.round(part * 64))),
  ).then((made) => {
    if (signal.aborted) return made?.destroy();
    if (!made) return void (root.dataset.pictures = "none");
    crowd = createCrowd(made);
    resizeSprites = made.resize;
    stops.push(made.destroy);
    stale = true;
  });
  const lift = () => {
    if (lifted || signal.aborted) return;
    lifted = true;
    if (!crowd) opening = OVER;
    else come = 1;
    if (opening < OVER) root.dataset.opening = "ribbon";
    delete root.dataset.loading;
    stale = true;
  };
  const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
  void Promise.race([Promise.all([sprites, document.fonts.ready, wait(500)]), wait(2600)]).then(lift, lift);

  const target: [number, number] = [0, 0];
  const pointer: [number, number] = [0, 0];
  let mouse: [number, number] | null = null;
  const plain = (event: Event) =>
    !(event.target instanceof Element && event.target.closest("a, button, aside, nav, .menu"));
  const under = (x: number, y: number) =>
    crowd && field > 0.6
      ? crowd.boxes.findIndex((b) => b.seen > 0.5 && x > b.left && x < b.right && y > b.top && y < b.bottom)
      : -1;
  addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      mouse = plain(event) ? [event.clientX, event.clientY] : null;
      target[0] = (event.clientX / innerWidth) * 2 - 1;
      target[1] = (event.clientY / innerHeight) * 2 - 1;
    },
    { signal, passive: true },
  );
  document.addEventListener("pointerleave", () => (mouse = null), { signal });
  addEventListener(
    "click",
    (event) => {
      const found = plain(event) ? under(event.clientX, event.clientY) : -1;
      if (found >= 0) pick(found);
    },
    { signal },
  );
  let later = 0;
  const resize = () => {
    clearTimeout(later);
    later = window.setTimeout(() => {
      resizeSprites();
      scenes = measure();
      marks = steps.map((el) => document.getElementById(el.dataset.step!)!.offsetTop);
      stale = true;
    }, 120);
  };
  addEventListener("resize", resize, { signal });

  let field = 0;
  let hover = -1;
  let grow = 0;
  const dim = Array.from({ length: 10 }, () => 0);
  let last = 0;
  let at = -1;
  let ground = "";

  const settle = (dt: number) => {
    let moving = false;
    const to = (now: number, goal: number, speed: number) => {
      if (Math.abs(goal - now) < 0.002) return goal;
      moving = true;
      return now + (goal - now) * (1 - Math.exp(-dt * speed));
    };
    pointer[0] = to(pointer[0], target[0], 5);
    pointer[1] = to(pointer[1], target[1], 5);
    if (crowd) come = to(come, 1, 4);
    const now = mouse && opening >= OVER ? under(...mouse) : -1;
    if (now >= 0 && now !== hover) {
      hover = now;
      grow = 0;
    }
    grow = to(grow, now >= 0 ? 1 : 0, 10);
    root.toggleAttribute("data-on-thing", now >= 0);
    const chosen = page.querySelector<HTMLElement>("[data-ring]:not([data-out]) [aria-pressed=true]");
    for (let i = 0; i < dim.length; i++)
      dim[i] = to(dim[i], chosen && Number(chosen.dataset.group) !== i ? 1 : 0, 9);
    if (lifted && opening < OVER) {
      opening += dt * PACE;
      moving = true;
      if (opening >= LEAVE) root.dataset.opening = "field";
      if (opening >= OVER) delete root.dataset.opening;
    }
    return moving;
  };

  const frame = (time: number) => {
    lenis.raf(time);
    const dt = Math.min(0.05, (time - last) / 1000);
    last = time;
    const moving = settle(dt);
    const y = lenis.scroll;
    if (!moving && !stale && y === at) return;
    at = y;
    stale = false;

    let dark = false;
    let colour = "white";
    let inCrowd: number | null = null;
    const clear: Box[] = chrome.flatMap((el) => {
      const { left, right, top, bottom } = el.getBoundingClientRect();
      return right > left ? [{ left, right, top, bottom, seen: 1 }] : [];
    });
    let drift = 0;
    scenes.forEach((scene, i) => {
      const u = (y - scene.top) / unit;
      if (u > -0.5) colour = scene.ground?.(u) ?? scene.el.dataset.ground!;
      const near = u > -1.05 && u < scene.long + 0.05;
      scene.el.toggleAttribute("data-far", !near);
      if (u >= -0.02) drift = scene.field?.(u) ?? 0;
      if (!near) return;
      texts[i].show(u);
      scene.at?.(u);
      dark ||= scene.dark?.(u) ?? false;
      if (scene.name === CROWD_SCENE && u >= 0) {
        if (u < CROWD_LASTS) inCrowd = u;
        else drift = 1;
      }
    });
    scenes.forEach((scene, i) => {
      if (!scene.el.hasAttribute("data-far")) clear.push(...texts[i].clear());
    });
    if (field > 0.5 && drift <= 0.5) pick(null);
    field = drift;
    root.toggleAttribute("data-dark", dark);
    root.toggleAttribute("data-things", drift > 0.5 && inCrowd === null);
    root.toggleAttribute("data-moved", y > unit * 0.4);
    if (colour !== ground) root.style.setProperty("--ground", (ground = colour));

    const end = scenes[scenes.length - 1].top;
    marks.forEach((from, i) => {
      const to = marks[i + 1] ?? end;
      const here = y >= from - unit * 0.5 && y < to - unit * 0.5;
      if (here) steps[i].setAttribute("aria-current", "true");
      else steps[i].removeAttribute("aria-current");
      steps[i].style.setProperty("--part", clamp((y - from) / (to - from)).toFixed(3));
    });

    if (opening < OVER && words.length) {
      const wide = ribbonHalf(size.width);
      const grown = 1 - (1 - clamp((opening - 0.1) / 1.25)) ** 3;
      words.forEach((el, i) => {
        const x = (wide * grown + size.height * (size.width < 1000 ? 0.032 : 0.055)) * (i ? 1 : -1);
        el.style.transform = `translate(${i ? "0%" : "-100%"}, -50%) translateX(${x}px)`;
        el.style.opacity = String(ease(0, 0.35, opening) * (1 - ease(LEAVE - 0.1, LEAVE + 0.35, opening)));
      });
    }

    const f: Frame = {
      ...size,
      far: y / unit,
      field: field * come,
      opening: lifted ? opening : 0,
      crowd: inCrowd,
      pointer,
      clear,
      hover,
      lift: grow,
      dim,
    };
    crowd?.draw(f);
  };
  let raf = requestAnimationFrame(function loop(time) {
    raf = requestAnimationFrame(loop);
    frame(time);
  });

  const stops: (() => void)[] = [];
  return () => {
    gone.abort();
    cancelAnimationFrame(raf);
    clearTimeout(later);
    for (const stop of stops) stop();
    for (const text of texts) text.stop();
    for (const name of ["opening", "dark", "things", "moved", "onThing", "pictures"])
      delete root.dataset[name];
    root.style.removeProperty("--ground");
  };
}
