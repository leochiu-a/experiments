import { routeOf, withBase } from "@/lib/base-path";
// Press view (bundle 8166–8524). The slug's PRESS view button steps back from the page to the press:
// every page of the paper is on the web, one after another. Drag, wheel or arrow keys run the press;
// tapping the page in front (or Read) goes to it.

import { PRESS_PAGES } from "@/lib/pages";
import { motionOn } from "@/lib/proof";
import {
  cameraAlong,
  currentPath,
  degrees,
  frames,
  paperColour,
  rollElement,
  smoother,
  type CameraKey,
  type Vec3,
} from "./motion-maths";
import { createPress, type Press, type Shot } from "./press-gl";
import { freeCanvas, rasterize } from "./rasterize";

const GAP = 40;
const SHUTTER = 0.03;
const DRAG_SCALE = 0.42; // a drag of this share of the screen moves one page

type PressPage = (typeof PRESS_PAGES)[number];
type Phase = "closed" | "opening" | "open" | "entering";

const wrap = (value: number, count: number) => ((value % count) + count) % count;

/** Goes to a page on the roll the way a link would: the roll glides there and fires `fold:landed`. */
function goTo(path: string) {
  return new Promise<void>((resolve) => {
    const root = document.documentElement;
    const done = () => {
      clearTimeout(timer);
      root.removeEventListener("fold:landed", done);
      resolve();
    };
    const timer = window.setTimeout(done, 2500);
    root.addEventListener("fold:landed", done);
    const link = document.createElement("a");
    link.href = withBase(path);
    link.hidden = true;
    link.setAttribute("aria-hidden", "true");
    document.body.append(link);
    link.click();
    link.remove();
  });
}

const UNPRINTED_MARKS = [
  "data-rule",
  "data-unprinted",
  "data-apart",
  "data-slipping",
  "data-inking",
  "data-arriving",
];

export function runPressView(): () => void {
  const root = document.documentElement;
  const pages: PressPage[] = PRESS_PAGES;
  if (pages.length < 3) return () => {};
  const count = pages.length;
  let cacheKey = "";
  let cache = new Map<string, Promise<HTMLCanvasElement | null>>();
  let plate: HTMLCanvasElement | null = null;
  let alive = true;

  const sizeKey = () =>
    `${window.innerWidth}x${window.innerHeight}|${root.dataset.edition ?? ""}|${getComputedStyle(root).getPropertyValue("--dot-pitch").trim()}`;
  const pageScale = () =>
    Math.min(
      2,
      window.devicePixelRatio || 1,
      8192 / window.innerWidth,
      8192 / (count * (window.innerHeight + GAP)),
    );

  // The first screen of a page, printed from a copy of it set off screen (as the original fetched it).
  const printPage = async (path: string): Promise<HTMLCanvasElement | null> => {
    const source = document.querySelector<HTMLElement>(`[data-taxi-view][data-path="${path}"]`);
    if (!source) return null;
    const width = root.clientWidth;
    const height = window.innerHeight;
    const stage = document.createElement("div");
    stage.className = "pressview-stage";
    stage.setAttribute("aria-hidden", "true");
    stage.inert = true;
    stage.style.width = `${width}px`;
    stage.style.height = `${height}px`;
    const copy = source.cloneNode(true) as HTMLElement;
    copy.removeAttribute("data-taxi-view");
    copy.removeAttribute("style");
    copy.classList.remove("held");
    for (const mark of UNPRINTED_MARKS) {
      if (copy.hasAttribute(mark)) copy.removeAttribute(mark);
      copy.querySelectorAll(`[${mark}]`).forEach((element) => element.removeAttribute(mark));
    }
    const sourceCanvases = [...source.querySelectorAll("canvas")];
    copy.querySelectorAll("canvas").forEach((canvas, index) => {
      const from = sourceCanvases[index];
      if (!from || from.width === 0 || from.height === 0) return;
      canvas.width = from.width;
      canvas.height = from.height;
      try {
        canvas.getContext("2d")?.drawImage(from, 0, 0);
      } catch {}
    });
    stage.append(copy);
    stage.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
    document.body.append(stage);
    await document.fonts.ready;
    await frames(4);
    const image = rasterize(
      [stage],
      width,
      height,
      GAP,
      pageScale(),
      stage.getBoundingClientRect().top,
    ).canvas;
    stage.querySelectorAll("canvas").forEach((canvas) => freeCanvas(canvas));
    stage.remove();
    return image;
  };
  const pageImage = (path: string) => {
    if (sizeKey() !== cacheKey) {
      cacheKey = sizeKey();
      cache = new Map();
    }
    let image = cache.get(path);
    if (!image) {
      image = printPage(path);
      cache.set(path, image);
    }
    return image;
  };
  const prepare = async () => {
    for (const { path } of pages) {
      if (phase !== "closed" || !motionOn() || !alive) return;
      if (path !== currentPath()) {
        await pageImage(path);
        await new Promise((resolve) => setTimeout(resolve, 350));
      }
    }
  };

  let phase: Phase = "closed";
  let press: Press | null = null;
  let overlay: HTMLDivElement | null = null;
  let opener: HTMLElement | null = null;
  let frame = 0;
  let position = 0; // where the web is, in pages
  let goal = 0;
  let pull = 0; // how far the camera has stepped back, 0 to 1
  let pullFrom = 0;
  let pullTo = 0;
  let pullStart = 0;
  let pullLength = 1;
  let speed = 0;
  let lastTime = 0;
  let home = -1; // the page the reader was on
  let drag: { y: number; position: number; moved: number; at: number } | null = null;
  let keys: CameraKey[] = [];

  const inFront = () => pages[wrap(Math.round(position), count)];
  const shot = (now: number): Shot => {
    const pose = cameraAlong(keys, pull);
    const flat = 1 - smoother(pull / 0.55);
    return {
      eye: pose.eye,
      target: pose.target,
      roll: pose.roll,
      fov: pose.fov,
      offset: position,
      speed,
      shutter: SHUTTER,
      ink: 1,
      flat,
      focus: [0, 0, 0],
      aperture: 16 * (1 - flat),
      time: now,
    };
  };
  const label = () => {
    if (!overlay) return;
    const page = inFront();
    const read = overlay.querySelector<HTMLElement>('[data-pv="read"]');
    if (read) read.innerHTML = `Read page ${page.page} · <b>${page.name}</b>`;
  };
  const step = (now: number) => {
    frame = 0;
    if (!press || phase === "closed") return;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    const before = position;
    if (!drag) position += (goal - position) * (1 - Math.exp(-dt * 7.5));
    const velocity = (position - before) / dt;
    speed += (Math.abs(velocity) - speed) * 0.35;
    if (pullStart) {
      const t = Math.min(1, (now - pullStart) / pullLength);
      pull = pullFrom + (pullTo - pullFrom) * smoother(t);
      if (t >= 1) pullStart = 0;
    }
    press.render(shot(now));
    label();
    frame = requestAnimationFrame(step);
  };
  const moveCamera = (to: number, duration: number) => {
    pullFrom = pull;
    pullTo = to;
    pullLength = duration;
    pullStart = performance.now();
    return new Promise((resolve) => setTimeout(resolve, duration));
  };

  const close = async () => {
    if (!press) return;
    const fading = press.canvas.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 140,
      easing: "linear",
      fill: "forwards",
    });
    overlay?.remove();
    overlay = null;
    await fading.finished.catch(() => {});
    cancelAnimationFrame(frame);
    frame = 0;
    press.destroy();
    press = null;
    freeCanvas(plate);
    plate = null;
    phase = "closed";
    root.removeAttribute("data-pressview");
    window.removeEventListener("keydown", onKey);
    document.removeEventListener("click", onDocumentClick, true);
    opener?.focus({ preventScroll: true });
    opener = null;
  };
  const enter = async (index: number) => {
    if (phase !== "open" || !press) return;
    phase = "entering";
    drag = null;
    const ahead = wrap(index - Math.round(position), count);
    goal = Math.round(position) + (ahead > count / 2 ? ahead - count : ahead);
    overlay?.setAttribute("data-leaving", "");
    const page = pages[wrap(index, count)];
    const going = page.path === currentPath() ? Promise.resolve() : goTo(page.path).catch(() => {});
    await Promise.all([moveCamera(0, 900), going]);
    await frames(3);
    await close();
  };
  const leaveFor = async (path: string) => {
    if (phase !== "open" || !press) return;
    phase = "entering";
    drag = null;
    overlay?.setAttribute("data-leaving", "");
    await goTo(path).catch(() => {});
    await frames(3);
    await close();
  };

  const open = async (button: HTMLElement | null) => {
    if (phase !== "closed" || !motionOn()) return;
    const built = createPress();
    if (!built) return;
    press = built;
    phase = "opening";
    opener = button;
    const { width, height, facing } = built;
    const { unit, deck, far } = built.machine;
    const narrow = Math.min(1, width / height);
    const facingPose: [Vec3, Vec3] = [
      [0, 0, facing],
      [0, 0, 0],
    ];
    const asidePose: [Vec3, Vec3] = [
      [width * (0.55 + 0.35 * narrow), deck + unit * 0.7, unit * (1.9 - 0.3 * narrow)],
      [0, deck * 0.55, -far * 0.25],
    ];
    const toward = (t: number, which: 0 | 1) =>
      facingPose[which].map((value, axis) => value + (asidePose[which][axis] - value) * t) as Vec3;
    const tall = 1 - narrow;
    const eyeAt = (t: number): Vec3 => {
      const eye = toward(t, 0);
      return [eye[0], eye[1] + unit * 0.5 * tall * t, eye[2] * (1 + 1.25 * tall * t)];
    };
    keys = [
      { at: 0, eye: facingPose[0], target: facingPose[1], fov: built.fov, roll: 0 },
      { at: 0.5, eye: eyeAt(0.26), target: toward(0.22, 1), fov: degrees(33 + 3 * tall), roll: 0.012 },
      { at: 1, eye: eyeAt(0.6), target: toward(0.6, 1), fov: degrees(38 + 6 * tall), roll: 0.03 },
    ];
    const scale = built.plateScale(count, 8192);
    const slot = Math.round((height + built.gap) * scale);
    const sheet = document.createElement("canvas");
    sheet.width = Math.round(width * scale);
    sheet.height = slot * count;
    const ctx = sheet.getContext("2d")!;
    ctx.fillStyle = paperColour();
    ctx.fillRect(0, 0, sheet.width, sheet.height);
    const place = (index: number, image: HTMLCanvasElement) =>
      ctx.drawImage(image, 0, 0, image.width, image.height, 0, wrap(-index, count) * slot, sheet.width, slot);
    home = pages.findIndex((page) => page.path === currentPath());
    const roll = rollElement();
    if (home >= 0 && roll) {
      const screen = rasterize([roll], width, height, built.gap, scale).canvas;
      place(home, screen);
      freeCanvas(screen);
    }
    built.mount(sheet, count);
    freeCanvas(plate);
    plate = sheet;
    position = goal = Math.max(0, home);
    pull = 0;
    speed = 0;
    built.render(shot(performance.now()));
    document.body.append(built.canvas);
    if (home < 0) built.canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "linear" });
    root.setAttribute("data-pressview", "");
    pages.forEach(({ path }, index) => {
      if (index === home) return;
      pageImage(path).then((image) => {
        if (image && press === built) {
          place(index, image);
          built.mount(sheet, count);
        }
      });
    });
    overlay = document.createElement("div");
    overlay.className = "pressview agate";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Press view: every page of the paper, on the press");
    overlay.innerHTML = `
      <p class="pressview__head"><b>Press view</b> <span>Drag to run the press. Tap to read the page in front.</span></p>
      <button type="button" class="pressview__close" data-pv="close">Close <span aria-hidden="true">×</span></button>
      <div class="pressview__foot">
        <button type="button" data-pv="earlier" aria-label="The page before"><span aria-hidden="true">☜</span></button>
        <button type="button" class="pressview__read" data-pv="read"></button>
        <button type="button" data-pv="later" aria-label="The page after"><span aria-hidden="true">☞</span></button>
      </div>`;
    document.body.append(overlay);
    label();
    overlay.addEventListener("click", onOverlayClick);
    overlay.addEventListener("pointerdown", onPointerDown);
    overlay.addEventListener("pointermove", onPointerMove);
    overlay.addEventListener("pointerup", onPointerUp);
    overlay.addEventListener("pointercancel", onPointerUp);
    overlay.addEventListener("wheel", onWheel, { passive: false });
    overlay.addEventListener("touchmove", (event) => event.preventDefault(), { passive: false });
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onDocumentClick, true);
    lastTime = performance.now();
    frame = requestAnimationFrame(step);
    await moveCamera(1, 950);
    if (phase === "opening") phase = "open";
    overlay?.querySelector<HTMLElement>('[data-pv="read"]')?.focus({ preventScroll: true });
  };

  const shift = (by: number) => {
    if (phase === "open") goal = Math.round(goal) + by;
  };
  const onOverlayClick = (event: MouseEvent) => {
    const control = (event.target as Element).closest<HTMLElement>("[data-pv]");
    if (!control) return;
    const action = control.dataset.pv;
    if (action === "earlier") shift(-1);
    else if (action === "later") shift(1);
    else if (action === "read") enter(Math.round(goal));
    else if (action === "close") enter(home >= 0 ? home : Math.round(goal));
  };
  // While the press view is open, the slug's home link and the contents go there through the press.
  const onDocumentClick = (event: MouseEvent) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>(".slug__home, [data-contents] a[href]");
    if (!link) return;
    event.preventDefault();
    event.stopPropagation();
    const path = routeOf(new URL(link.href, location.href).pathname);
    const index = pages.findIndex((page) => page.path === path);
    if (index >= 0) enter(index);
    else leaveFor(path);
  };
  const onPointerDown = (event: PointerEvent) => {
    if (phase !== "open" || (event.target as Element).closest("[data-pv]")) return;
    drag = { y: event.clientY, position, moved: 0, at: performance.now() };
    overlay?.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!drag || !press) return;
    const dy = event.clientY - drag.y;
    drag.moved = Math.max(drag.moved, Math.abs(dy));
    position = drag.position - dy / (press.height * DRAG_SCALE);
  };
  const onPointerUp = (event: PointerEvent) => {
    if (!drag) return;
    const ended = drag;
    drag = null;
    overlay?.releasePointerCapture(event.pointerId);
    if (ended.moved < 8 && performance.now() - ended.at < 500) enter(Math.round(position));
    else goal = Math.round(position + Math.sign(position - ended.position) * Math.min(0.35, speed * 0.12));
  };
  let wheelTimer = 0;
  const onWheel = (event: WheelEvent) => {
    event.preventDefault();
    if (phase !== "open" || !press) return;
    goal += event.deltaY / (press.height * 1.2);
    clearTimeout(wheelTimer);
    wheelTimer = window.setTimeout(() => (goal = Math.round(goal)), 140);
  };
  const onKey = (event: KeyboardEvent) => {
    if (phase !== "open") return;
    if (event.key === "Escape") enter(home >= 0 ? home : Math.round(goal));
    else if (event.key === "ArrowDown" || event.key === "ArrowRight") shift(1);
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") shift(-1);
    else return;
    event.preventDefault();
  };

  const onPressViewClick = (event: MouseEvent) => {
    const button = (event.target as Element | null)?.closest<HTMLElement>("[data-press-view]");
    if (!button) return;
    event.preventDefault();
    open(button);
  };
  document.addEventListener("click", onPressViewClick);

  // On a desktop with data to spare, the other pages are printed ahead of time.
  const saveData =
    (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  const small = matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
  const prepareTimer =
    !saveData && !small ? window.setTimeout(() => void document.fonts.ready.then(prepare), 2200) : 0;

  return () => {
    alive = false;
    clearTimeout(prepareTimer);
    clearTimeout(wheelTimer);
    document.removeEventListener("click", onPressViewClick);
    window.removeEventListener("keydown", onKey);
    document.removeEventListener("click", onDocumentClick, true);
    cancelAnimationFrame(frame);
    overlay?.remove();
    press?.destroy();
    press = null;
    freeCanvas(plate);
    phase = "closed";
    root.removeAttribute("data-pressview");
  };
}
