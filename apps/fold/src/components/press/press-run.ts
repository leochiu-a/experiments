// The press run between pages (bundle 3278–3403 and 6753–6997). A page whose head carries
// `[data-pressrun]` is reached through the press: as the reader scrolls through that tall gap, a canvas
// shows the web running from the page before to this one, the camera stepping back to the side of the
// press and in again. `over` runs the web over the top deck to a second face; otherwise it runs
// down and round to the face below.

import { motionOn } from "@/lib/proof";
import {
  cameraAlong,
  clamp,
  degrees,
  largeViewportHeight,
  paperColour,
  smoother,
  type CameraKey,
  type Vec3,
} from "./motion-maths";
import { createPress, type Press } from "./press-gl";
import { freeCanvas, rasterize } from "./rasterize";

const SHUTTER = 0.034;
const TOP_SPEED = 9;
const REPRINT_AFTER = 500;

type Place = { moved: number; camera: number };

/** The camera and the web along a press run of the lower deck. */
function shootDown(press: Press, copies: number, place: Place, now: number, speed: number) {
  const second = press.machine.second;
  if (!second) return;
  const { width, height, facing } = press;
  const { unit } = press.machine;
  const narrow = Math.min(1, width / height);
  const low = -height * 0.7 - press.machine.radius;
  const z = second.z;
  const y = second.y;
  const keys: CameraKey[] = [
    { at: 0, eye: [0, 0, facing], target: [0, 0, 0], fov: press.fov, roll: 0 },
    {
      at: 0.3,
      eye: [width * (0.55 + 0.3 * narrow), low + height * 0.8, z + height * 0.6],
      target: [0, low, z * 0.35],
      fov: degrees(44),
      roll: 0.045,
    },
    {
      at: 0.58,
      eye: [width * (0.75 + 0.25 * narrow), low + height * 0.3, z + height * 1],
      target: [0, low - height * 0.3, z * 0.85],
      fov: degrees(42),
      roll: 0.02,
    },
    {
      at: 0.83,
      eye: [width * 0.22, y + height * 0.3, z + facing * 1.12],
      target: [0, y + height * 0.04, z],
      fov: degrees(32),
      roll: 0,
    },
    { at: 1, eye: [0, y, z + facing], target: [0, y, z], fov: press.fov, roll: 0 },
  ];
  const { moved, camera } = place;
  const pose = cameraAlong(keys, camera);
  const flat = Math.max(smoother(1 - camera / 0.16), smoother((camera - 0.78) / 0.22));
  const look = 1 - flat;
  const shake = unit * 0.0025 * look * Math.min(1, speed / 4);
  const jolt: Vec3 = [Math.sin(now * 0.067) * shake, Math.sin(now * 0.089 + 1.3) * shake, 0];
  press.render({
    eye: [pose.eye[0] + jolt[0], pose.eye[1] + jolt[1], pose.eye[2]],
    target: [pose.target[0] + jolt[0] * 0.4, pose.target[1] + jolt[1] * 0.4, pose.target[2]],
    roll: pose.roll,
    fov: pose.fov,
    offset: copies * moved,
    speed,
    shutter: SHUTTER,
    ink: 1,
    flat,
    focus: pose.target,
    aperture: 50 * look,
    time: now,
    lamp: (z + unit * 0.5) * smoother(camera / 0.7),
  });
}

/** The web's move and the camera's, eased, through a run that goes down. */
function easeDown(progress: number): Place {
  const t = clamp(progress);
  const s = t * t * (3 - 2 * t);
  return { moved: t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, camera: 0.45 * t + 0.55 * s };
}

/** Through a run that goes over, the web keeps pace with the scroll by `follow`. */
function easeOver(progress: number, follow: number): Place {
  const t = clamp(progress);
  const s = t * t * (3 - 2 * t);
  const f = clamp(follow);
  return { moved: f * t + (1 - f) * s, camera: 0.4 * t + 0.6 * s };
}

/** The camera and the web along a press run over the top: straight back, and down to the next face. */
function shootOver(press: Press, copies: number, place: Place, now: number, speed: number) {
  const second = press.machine.second;
  if (!second) return;
  const { height, facing } = press;
  const { unit } = press.machine;
  const z = second.z;
  const y = second.y;
  const back = z + facing * 1.3;
  const keys: CameraKey[] = [
    { at: 0, eye: [0, 0, facing], target: [0, 0, 0], fov: press.fov, roll: 0 },
    { at: 0.5, eye: [0, -height * 0.04, back], target: [0, -height * 0.04, 0], fov: press.fov, roll: 0 },
    {
      at: 0.8,
      eye: [0, y + height * 0.34, back + facing * 0.04],
      target: [0, y + height * 0.34, z],
      fov: press.fov,
      roll: 0,
    },
    { at: 1, eye: [0, y, z + facing], target: [0, y, z], fov: press.fov, roll: 0 },
  ];
  const { moved, camera } = place;
  const pose = cameraAlong(keys, camera);
  const flat = Math.max(smoother(1 - camera / 0.16), smoother((camera - 0.82) / 0.18));
  const look = 1 - flat;
  const shake = unit * 0.0025 * look * Math.min(1, speed / 4);
  const jolt: Vec3 = [Math.sin(now * 0.067) * shake, Math.sin(now * 0.089 + 1.3) * shake, 0];
  press.render({
    eye: [pose.eye[0] + jolt[0], pose.eye[1] + jolt[1], pose.eye[2]],
    target: [pose.target[0] + jolt[0] * 0.4, pose.target[1] + jolt[1] * 0.4, pose.target[2]],
    roll: pose.roll,
    fov: pose.fov,
    offset: copies * moved,
    speed,
    shutter: SHUTTER,
    ink: 1,
    flat,
    focus: pose.target,
    aperture: 36 * look,
    time: now,
    lamp: (z + unit * 0.5) * smoother(camera / 0.7),
  });
}

type Run = {
  press: Press;
  sheet: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  pages: HTMLElement[];
  count: number;
  first: number;
  last: number;
  scale: number;
  slot: number;
  copies: number;
  at: (progress: number) => Place;
  steps: (() => void)[];
};

const pageHead = (view: Element) =>
  view.querySelector<HTMLElement>(":scope > .press-margin") ?? (view as HTMLElement);

/** Drives the press run in `view`'s `[data-pressrun]`; the gap is hidden when WebGL cannot draw it. */
export function runPressRun(view: HTMLElement): () => void {
  const run = view.querySelector<HTMLElement>(":scope > [data-pressrun]");
  if (!run) return () => {};
  const root = document.documentElement;
  const where = document.querySelector<HTMLElement>("[data-slug-where]");
  const over = run.dataset.pressrun === "over";
  let live = true;
  let state: Run | null = null;
  let failed = false;
  let near = false;
  let shown = false;
  let frame = 0;
  let lastTime = 0;
  let lastMoved = 0;
  let speed = 0;
  const printedAt = { first: 0, last: 0 };

  const pagesBefore = () => {
    const views = [...(view.parentElement?.children ?? [])].filter(
      (element): element is HTMLElement =>
        element instanceof HTMLElement && element.hasAttribute("data-taxi-view"),
    );
    return views.slice(0, views.indexOf(view));
  };
  const somethingElseOnTop = () =>
    root.hasAttribute("data-turning") ||
    root.hasAttribute("data-press") ||
    root.hasAttribute("data-stone") ||
    document.querySelector(".pressview, canvas.press:not(.pressrun__press)") !== null;

  // Hides the tall gap when the run cannot be drawn, keeping what the reader sees where it is.
  const showGap = () => {
    const hide = failed || !motionOn();
    if (run.hidden === hide) return;
    const above = view.previousElementSibling !== null && pageHead(view).getBoundingClientRect().top <= 1;
    const before = run.offsetHeight;
    run.hidden = hide;
    const change = run.offsetHeight - before;
    if (change !== 0 && above) {
      requestAnimationFrame(() => window.scrollTo({ top: window.scrollY + change, behavior: "instant" }));
    }
  };
  showGap();

  const printPage = (target: Run, y: number, page: HTMLElement, top: number) => {
    root.dispatchEvent(new CustomEvent("fold:plating", { detail: page }));
    const image = rasterize(
      [page],
      target.press.width,
      target.press.height,
      target.press.gap,
      target.scale,
      top,
    ).canvas;
    target.ctx.drawImage(image, 0, y);
    freeCanvas(image);
  };
  const printLeaving = (target: Run, now: number) => {
    const last = target.pages[target.pages.length - 1];
    printPage(target, target.first, last, run.getBoundingClientRect().top - target.press.height);
    printedAt.first = now;
  };
  const printArriving = (target: Run, now: number) => {
    root.dispatchEvent(new CustomEvent("fold:firstscreen", { detail: view }));
    printPage(target, target.last, view, run.getBoundingClientRect().bottom);
    printedAt.last = now;
  };

  const build = () => {
    const pages = pagesBefore();
    if (pages.length === 0) return;
    const press = createPress(false, largeViewportHeight(), 3);
    const second = press?.machine.second;
    if (!press || !second) {
      press?.destroy();
      failed = true;
      showGap();
      return;
    }
    press.canvas.classList.add("pressrun__press");
    const count = pages.length + 2;
    const scale = press.plateScale(count, 8192);
    const sheet = document.createElement("canvas");
    sheet.width = Math.round(press.width * scale);
    const slot = Math.round((press.height + press.gap) * scale);
    sheet.height = slot * count;
    const ctx = sheet.getContext("2d")!;
    ctx.fillStyle = paperColour();
    ctx.fillRect(0, 0, sheet.width, sheet.height);
    const slotOf = (index: number) => (((-index % count) + count) % count) * slot;
    const arriving = over ? 1 : count - 1;
    let copies = (((arriving - second.copies) % count) + count) % count;
    while (copies < 2) copies += count;
    const target: Run = {
      press,
      sheet,
      ctx,
      pages,
      count,
      first: slotOf(0),
      last: slotOf(arriving),
      scale,
      slot,
      copies,
      at: over
        ? (progress) =>
            easeOver(progress, (run.offsetHeight + press.height) / (copies * (press.height + press.gap)))
        : easeDown,
      steps: [],
    };
    const finishPlate = () => {
      const now = performance.now();
      printLeaving(target, now);
      printArriving(target, now);
      press.mount(sheet, count);
    };
    // The earlier pages are printed one a frame, so the reader does not feel it.
    target.steps = [
      ...pages.map(
        (page, index) => () =>
          printPage(target, slotOf(index + (over ? 2 : 1)), page, pageHead(page).getBoundingClientRect().top),
      ),
      finishPlate,
    ];
    state = target;
  };

  const showCanvas = (visible: boolean) => {
    if (!state || visible === shown) return;
    shown = visible;
    if (visible) {
      document.body.append(state.press.canvas);
      root.setAttribute("data-run", "");
    } else {
      state.press.canvas.remove();
      root.removeAttribute("data-run");
    }
  };
  const teardown = () => {
    showCanvas(false);
    state?.press.destroy();
    freeCanvas(state?.sheet);
    state = null;
  };

  const step = (now: number) => {
    frame = 0;
    if (!live || !near) return;
    frame = requestAnimationFrame(step);
    const box = run.getBoundingClientRect();
    if (box.height < 1 || somethingElseOnTop()) {
      showCanvas(false);
      return;
    }
    if (state && (state.pages.length !== pagesBefore().length || state.press.width !== window.innerWidth))
      teardown();
    if (!state && !failed && document.fonts.status === "loaded") build();
    if (!state) return;
    const target = state;
    const screen = target.press.height;
    const progress = (screen - box.top) / (box.height + screen);
    const inRun = screen - box.top > 0.5 && box.bottom > 2;
    if (inRun) while (target.steps.length) target.steps.shift()!();
    else target.steps.shift()?.();
    if (!inRun) {
      showCanvas(false);
      return;
    }
    if (!shown) {
      // Entering the run: reprint the pages at either end if they may have changed.
      if (now - Math.min(printedAt.first, printedAt.last) > REPRINT_AFTER) {
        printLeaving(target, now);
        printArriving(target, now);
        target.press.mount(target.sheet, target.count);
      }
      lastMoved = target.at(progress).moved;
      speed = 0;
      lastTime = now;
    }
    const dt = Math.min(0.1, Math.max(0.004, (now - lastTime) / 1000));
    lastTime = now;
    const place = target.at(progress);
    const moved = place.moved;
    const pace = Math.min(TOP_SPEED, (Math.abs(moved - lastMoved) * target.copies) / dt);
    lastMoved = moved;
    speed += (pace - speed) * (1 - 5e-4 ** dt);
    if (speed < 0.01) speed = 0;
    (over ? shootOver : shootDown)(target.press, target.copies, place, now, speed);
    showCanvas(true);
    if (where) {
      const text =
        moved > 0.02 && moved < 0.98
          ? "On the press"
          : progress < 0.5
            ? "Leaving the page"
            : over
              ? "The next page"
              : "The last page";
      if (where.textContent !== text) where.textContent = text;
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      near = entries.some((entry) => entry.isIntersecting);
      if (near && !frame) frame = requestAnimationFrame(step);
      if (!near) teardown();
    },
    { rootMargin: "300% 0px 300% 0px" },
  );
  observer.observe(run);
  const onProof = () => {
    teardown();
    failed = false;
    showGap();
  };
  const onResize = () => {
    if (state && (state.press.width !== window.innerWidth || state.press.height !== largeViewportHeight()))
      teardown();
  };
  root.addEventListener("fold:proof", onProof);
  window.addEventListener("resize", onResize);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  reduced.addEventListener("change", onProof);

  return () => {
    live = false;
    cancelAnimationFrame(frame);
    observer.disconnect();
    root.removeEventListener("fold:proof", onProof);
    window.removeEventListener("resize", onResize);
    reduced.removeEventListener("change", onProof);
    teardown();
  };
}

/** With motion off (or before any run), the gaps are closed, keeping the reader's place. */
export function closePressRuns(scope: ParentNode = document) {
  for (const run of scope.querySelectorAll<HTMLElement>("[data-pressrun]")) {
    if (run.hidden) continue;
    const view = run.closest("[data-taxi-view]");
    const above =
      view?.previousElementSibling != null && view ? pageHead(view).getBoundingClientRect().top <= 1 : false;
    const before = run.offsetHeight;
    run.hidden = true;
    const change = run.offsetHeight - before;
    if (change !== 0 && above) window.scrollTo({ top: window.scrollY + change, behavior: "instant" });
  }
}
