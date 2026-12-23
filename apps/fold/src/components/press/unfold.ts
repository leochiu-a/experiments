// Unfolding the front page (bundle 13058–13450). The copy is sold folded: below the fold there is
// nothing until the reader scrolls, and then the lower half swings up out of the fold on the press
// canvas, on a spring, and lies flat. After seven idle seconds at the top, the page nudges once.

import { clamp, cssTime, degrees, largeViewportHeight, smoother, type Vec3 } from "./motion-maths";
import { motionOn } from "@/lib/proof";
import { hasLoupe } from "@/lib/halftone/plate";
import { setLoupeRedirect, type LoupeRedirect } from "@/lib/halftone/loupe";
import { cameraMatrix, createPress, type Press } from "./press-gl";
import { freeCanvas, isVisibleColour, rasterize } from "./rasterize";

const FOLDED = Math.PI * 0.985;
const TURN = degrees(26);
const TIP = degrees(9);
const WIDEN = degrees(10);
const SPRING_MOVING = 13;
const SPRING_RESTING = 34;

type Patch = {
  from: HTMLCanvasElement;
  patch: HTMLCanvasElement;
  x: number;
  y: number;
  origin: number;
  left: number;
  top: number;
  width: number;
  height: number;
  down: number;
  ground: string;
};

export function runUnfold(view: HTMLElement): () => void {
  const sheet = view.querySelector<HTMLElement>(".sheet");
  const fold = sheet?.querySelector<HTMLElement>(":scope > .fold");
  if (!sheet || !fold || !motionOn()) return () => {};
  const root = document.documentElement;
  const slug = document.querySelector<HTMLElement>(".slug");
  let live = true;
  let press: Press | null = null;
  let retry = 0;
  let frame = 0;
  const usable = () => window.innerHeight - (slug?.offsetHeight ?? 0);
  /** How open the copy should be, 0 folded to 1 flat, from where the fold is on the screen. */
  const openness = (foldLine: number) => {
    const t = clamp((usable() - foldLine) / Math.max(1, usable()));
    return t * t * (3 - 2 * t);
  };
  sheet.toggleAttribute("data-folded", openness(fold.getBoundingClientRect().bottom) < 1);

  let plate: HTMLCanvasElement | null = null;
  let plateScale = 1;
  let patches: Patch[] = [];

  // The plate: the top half (the screen above the fold) and the bottom half (what is under it).
  // Halftone canvases in view get patches, so moving pictures keep moving on the paper.
  const makePlate = () => {
    if (!press) return;
    const { width, height, gap } = press;
    root.setAttribute("data-plating", "");
    const foldLine = fold.getBoundingClientRect().bottom;
    const paper = getComputedStyle(root).getPropertyValue("--paper").trim() || "#eeeae3";
    plateScale = press.plateScale(1);
    const half = Math.round(height * plateScale);
    const next = document.createElement("canvas");
    next.width = Math.round(width * plateScale);
    next.height = Math.round((height * 2 + gap) * plateScale);
    const ctx = next.getContext("2d")!;
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, next.width, next.height);
    const upper = rasterize([view], width, height, 0, plateScale, foldLine - height);
    ctx.drawImage(upper.canvas, 0, 0);
    freeCanvas(upper.canvas);
    const below: Element[] = [fold];
    for (let element = fold.nextElementSibling; element; element = element.nextElementSibling)
      below.push(element);
    const lower = rasterize(below, width, height, 0, plateScale, foldLine).canvas;
    ctx.drawImage(lower, 0, half);
    freeCanvas(lower);
    press.mount(next, 1);
    freeCanvas(plate, ...patches.map((patch) => patch.patch));
    plate = next;
    patches = [];
    const snap = (value: number, up: boolean) => (up ? Math.ceil(value / 4) : Math.floor(value / 4)) * 4;
    for (const canvas of sheet.querySelectorAll<HTMLCanvasElement>("canvas[data-halftone]")) {
      const box = canvas.getBoundingClientRect();
      if (box.width <= 0 || box.bottom <= foldLine - height || box.top >= foldLine + height) continue;
      const lowerHalf = box.top >= foldLine - 1;
      const origin = lowerHalf ? half : 0;
      const top = box.top - (lowerHalf ? foldLine : foldLine - height);
      const x0 = clamp(snap(box.left * plateScale, false), 0, next.width);
      const y0 = clamp(snap(origin + top * plateScale, false), snap(origin, true), origin + half);
      const x1 = clamp(snap(box.right * plateScale, true), 0, snap(next.width, false));
      const y1 = clamp(snap(origin + (top + box.height) * plateScale, true), 0, snap(origin + half, false));
      if (x1 - x0 < 4 || y1 - y0 < 4) continue;
      let ground = paper;
      for (let node: Element | null = canvas; node && node !== sheet; node = node.parentElement) {
        const colour = getComputedStyle(node).backgroundColor;
        if (colour !== "transparent" && isVisibleColour(colour)) {
          ground = colour;
          break;
        }
      }
      const patch = document.createElement("canvas");
      patch.width = x1 - x0;
      patch.height = y1 - y0;
      patches.push({
        from: canvas,
        patch,
        x: x0,
        y: y0,
        origin,
        left: box.left,
        top,
        width: box.width,
        height: box.height,
        down: box.top - (foldLine - height),
        ground,
      });
    }
    root.removeAttribute("data-plating");
  };

  const repatch = (foldLine: number) => {
    if (!press || !plate) return;
    for (const patch of patches) {
      const y = foldLine - press.height + patch.down;
      if (y + patch.height < 0 || y > window.innerHeight || patch.from.width === 0) continue;
      const ctx = patch.patch.getContext("2d")!;
      const { width, height } = patch.patch;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(plate, patch.x, patch.y, width, height, 0, 0, width, height);
      ctx.setTransform(plateScale, 0, 0, plateScale, -patch.x, patch.origin - patch.y);
      ctx.fillStyle = patch.ground;
      ctx.fillRect(patch.left, patch.top, patch.width, patch.height);
      ctx.drawImage(patch.from, patch.left, patch.top, patch.width, patch.height);
      press.patch(patch.patch, patch.x, patch.y);
    }
  };

  // Where the pointer is on the page under the press canvas, so the halftone loupe follows it there.
  let camera: { matrix: Float32Array; line: number; fold: number } | null = null;
  const onPage = (x: number, y: number) => {
    if (!press || !camera) return null;
    const m = camera.matrix;
    const nx = (x / press.width) * 2 - 1;
    const ny = 1 - (y / press.height) * 2;
    const a = m[0] - nx * m[3];
    const b = m[4] - nx * m[7];
    const c = nx * m[15] - m[12];
    const d = m[1] - ny * m[3];
    const e = m[5] - ny * m[7];
    const f = ny * m[15] - m[13];
    const det = a * e - b * d;
    if (Math.abs(det) < 1e-9) return null;
    const px = (c * e - b * f) / det;
    const py = (a * f - c * d) / det;
    if (
      m[3] * px + m[7] * py + m[15] <= 0 ||
      Math.abs(px) > press.width / 2 ||
      py > press.height ||
      py < -press.height ||
      (py < 0 && camera.fold > 0.02)
    )
      return null;
    return { x: px + press.width / 2, y: camera.line - py };
  };
  let redirecting = false;
  const redirect = (on: boolean) => {
    if (on === redirecting) return;
    redirecting = on;
    // The loupe treats a null point as "not over the page".
    setLoupeRedirect(
      on && press ? { element: press.canvas, onPage: onPage as LoupeRedirect["onPage"] } : null,
    );
  };

  let shown = 0; // how open the copy is drawn
  let velocity = 0;
  let lastTime = 0;
  let onScreen = false;
  let fading: Animation | null = null;
  let repaints = 0;
  let lastScroll = window.scrollY;

  const show = (visible: boolean) => {
    if (!press) return;
    const canvas = press.canvas;
    if (visible) {
      if (fading) {
        const animation = fading;
        fading = null;
        animation.cancel();
      }
      if (!onScreen) {
        document.body.append(canvas);
        repaints = 40;
      }
      canvas.style.pointerEvents = "";
      onScreen = true;
      redirect(true);
      return;
    }
    if (!onScreen || fading) return;
    redirect(false);
    canvas.style.pointerEvents = "none";
    const animation = canvas.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: cssTime("--t-snap") || 120,
      easing: "linear",
      fill: "forwards",
    });
    fading = animation;
    animation.finished.then(
      () => {
        if (fading === animation) {
          fading = null;
          onScreen = false;
          canvas.remove();
          animation.cancel();
        }
      },
      () => {},
    );
  };

  const render = (now: number, foldLine: number) => {
    if (!press) return;
    const { width, height, facing } = press;
    const narrow = Math.min(1, width / height);
    const swing = Math.sin(Math.PI * clamp(shown));
    const look = smoother(swing / 0.5);
    const below = foldLine - height / 2;
    const distance = facing * (1 + (0.16 + 0.12 * narrow) * swing);
    const sway = Math.sin(now * 42e-5) * degrees(0.7) * swing;
    const turn = TURN * swing + sway;
    const tip = TIP * swing;
    const eye: Vec3 = [
      Math.sin(turn) * Math.cos(tip) * distance,
      below - Math.sin(tip) * distance,
      Math.cos(turn) * Math.cos(tip) * distance,
    ];
    const opened = smoother((clamp(shown) - 0.07) / 0.68);
    const target: Vec3 = [0, below, 0];
    const roll = 0.035 * swing;
    const fov = press.fov + WIDEN * swing;
    const foldAngle = FOLDED * (1 - opened);
    camera = { matrix: cameraMatrix(press, { eye, target, roll, fov }), line: foldLine, fold: foldAngle };
    press.render({
      eye,
      target,
      roll,
      fov,
      offset: 0,
      speed: 0,
      shutter: 0,
      ink: 1,
      flat: 1 - 0.92 * look,
      light: 1 - 0.6 * look,
      cut: 1,
      fold: foldAngle,
      focus: [0, 0, 0],
      aperture: 24 * look,
      time: now,
    });
  };

  const step = (now: number) => {
    frame = 0;
    if (!live) return;
    const foldLine = fold.getBoundingClientRect().bottom;
    const goal = openness(foldLine);
    if (!press || document.querySelector(".pressview")) {
      shown = goal;
      velocity = 0;
      lastTime = 0;
      if (press && onScreen) {
        fading?.cancel();
        fading = null;
        onScreen = false;
        redirect(false);
        press.canvas.remove();
      }
      sheet.toggleAttribute("data-folded", goal < 1);
      return;
    }
    const dt = Math.min(0.05, lastTime ? (now - lastTime) / 1000 : 1 / 60);
    lastTime = now;
    const resting = goal <= 0 || goal >= 1;
    // A critically damped spring towards the goal.
    const stiffness = resting ? SPRING_RESTING : SPRING_MOVING;
    const offset = shown - goal;
    const decay = Math.exp(-stiffness * dt);
    const pull = velocity + stiffness * offset;
    shown = goal + (offset + pull * dt) * decay;
    velocity = (velocity - stiffness * pull * dt) * decay;
    if (Math.abs(shown - goal) < 8e-4 && Math.abs(velocity) < 0.01) {
      shown = goal;
      velocity = 0;
    }
    if (window.scrollY !== lastScroll) {
      lastScroll = window.scrollY;
      repaints = 40;
    }
    if (resting) {
      sheet.toggleAttribute("data-folded", goal < 1);
      show(false);
      if (!onScreen) {
        shown = goal;
        velocity = 0;
        lastTime = 0;
        return;
      }
    } else {
      show(true);
      sheet.setAttribute("data-folded", "");
    }
    if (onScreen && !fading && press && redirecting) {
      setLoupeRedirect({ element: press.canvas, onPage: onPage as LoupeRedirect["onPage"] });
    }
    if (patches.some((patch) => hasLoupe(patch.from))) repaints = Math.max(repaints, 2);
    if (repaints > 0) {
      repaints -= 1;
      repatch(foldLine);
    }
    render(now, foldLine);
    frame = requestAnimationFrame(step);
  };
  const wake = () => {
    if (live && !frame) frame = requestAnimationFrame(step);
  };

  let waits = 0;
  const build = () => {
    if (!live || press) return;
    if (document.querySelector("canvas.press:not(.unfold__press), [data-leaving], .pressview")) {
      retry = window.setTimeout(build, 140);
      return;
    }
    const busy = sheet
      .getAnimations({ subtree: true })
      .some(
        (animation) =>
          !(animation instanceof CSSAnimation) &&
          !(animation instanceof CSSTransition) &&
          animation.playState === "running",
      );
    if (busy && waits < 14) {
      waits += 1;
      retry = window.setTimeout(build, 140);
      return;
    }
    waits = 0;
    const built = createPress(true, largeViewportHeight());
    if (!built) {
      sheet.removeAttribute("data-folded");
      return;
    }
    built.canvas.classList.add("unfold__press");
    press = built;
    makePlate();
    shown = openness(fold.getBoundingClientRect().bottom) < 0.5 ? 0 : 1;
    velocity = 0;
    lastTime = 0;
    wake();
  };

  const teardown = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    clearTimeout(retry);
    fading = null;
    onScreen = false;
    camera = null;
    redirect(false);
    press?.destroy();
    press = null;
    freeCanvas(plate, ...patches.map((patch) => patch.patch));
    plate = null;
    patches = [];
  };
  const rebuild = (delay: number) => {
    teardown();
    if (motionOn()) {
      sheet.toggleAttribute("data-folded", openness(fold.getBoundingClientRect().bottom) < 1);
      retry = window.setTimeout(build, delay);
    } else sheet.removeAttribute("data-folded");
  };

  // Far down the paper the press is put away, and built again on the way back.
  let stowed = false;
  const onFarScroll = () => {
    const foldLine = fold.getBoundingClientRect().bottom;
    if (!stowed && press && foldLine < -window.innerHeight * 2.5) {
      stowed = true;
      teardown();
      sheet.removeAttribute("data-folded");
    } else if (stowed && foldLine > -window.innerHeight * 1.5) {
      stowed = false;
      if (motionOn()) retry = window.setTimeout(build, 60);
    }
  };
  window.addEventListener("scroll", onFarScroll, { passive: true });

  // After seven idle seconds at the top, the page lifts a little and settles: there is more below.
  let nudgeFrame = 0;
  const stopNudge = () => {
    cancelAnimationFrame(nudgeFrame);
    nudgeFrame = 0;
  };
  const nudge = () => {
    if (!live || window.scrollY > 2 || fold.getBoundingClientRect().top > window.innerHeight) return;
    if (!press || document.querySelector("canvas.press:not(.unfold__press)")) {
      nudgeTimer = window.setTimeout(nudge, 1500);
      return;
    }
    const start = performance.now();
    const reach = Math.min(150, window.innerHeight * 0.17);
    const move = (now: number) => {
      const t = (now - start) / 1300;
      if (t >= 1) {
        window.scrollTo(0, 0);
        nudgeFrame = 0;
        return;
      }
      const lift = t < 0.4 ? 1 - (1 - t / 0.4) ** 3 : (1 - (t - 0.4) / 0.6) ** 2;
      window.scrollTo(0, reach * lift);
      nudgeFrame = requestAnimationFrame(move);
    };
    nudgeFrame = requestAnimationFrame(move);
  };
  let nudgeTimer = window.setTimeout(nudge, 7000);
  const cancelNudge = () => {
    clearTimeout(nudgeTimer);
    stopNudge();
  };

  let lastWidth = window.innerWidth;
  const onResize = () => {
    if (window.innerWidth === lastWidth) wake();
    else {
      lastWidth = window.innerWidth;
      rebuild(500);
    }
  };
  const onProof = () => rebuild(300);
  const listeners: [EventTarget, string, EventListener][] = [
    [window, "scroll", wake],
    [window, "resize", onResize],
    [root, "fold:proof", onProof],
    [window, "wheel", cancelNudge],
    [window, "touchstart", cancelNudge],
    [window, "keydown", cancelNudge],
    [window, "pointerdown", cancelNudge],
  ];
  listeners.forEach(([target, type, listener]) => target.addEventListener(type, listener, { passive: true }));
  let startFrame = 0;
  document.fonts.ready.then(() => {
    if (!live) return;
    startFrame = requestAnimationFrame(
      () => (startFrame = requestAnimationFrame(() => (startFrame = requestAnimationFrame(build)))),
    );
  });

  return () => {
    window.removeEventListener("scroll", onFarScroll);
    live = false;
    cancelAnimationFrame(startFrame);
    clearTimeout(nudgeTimer);
    stopNudge();
    listeners.forEach(([target, type, listener]) => target.removeEventListener(type, listener));
    teardown();
    sheet.removeAttribute("data-folded");
  };
}
