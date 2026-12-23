// The opening press run (bundle 2958–3280): on the first load, the paper comes off a running press,
// slows, and stops at the page. With `?intro=folded` on the front page, the copy is then cut from the
// web and folded. `?at=0.4` holds the run at that point (for proofing).

import { cameraAlong, cssTime, degrees, smoother, type CameraKey, type Vec3 } from "./motion-maths";
import { createPress } from "./press-gl";
import { freeCanvas, rasterize } from "./rasterize";

const RUN = 3600; // the press running and slowing to a stop
const CUT = 280; // the copy cut from the web
const FOLD = 1050; // the lower half folded up
const RUN_AND_FOLD = 4930;
const COAST_FROM = 0.3; // the share of the run at full speed
const TOP_SPEED = 4.5; // copies a second
const SHUTTER = 0.027;
const CAMERA_DONE = 0.86;
const BACK_OFF = 2.3; // how far back the camera stands over the folded copy, in facings
const GIVE_UP = 8000; // if the run has not started by then, the cover goes
const FOLDED = Math.PI * 0.985;

/** Ends the opening: the slug bar comes up and the page is free. */
export function endOpening() {
  const root = document.documentElement;
  root.setAttribute("data-bar", "");
  root.removeAttribute("data-press");
  root.removeAttribute("data-hold");
}

const coverGone = () => Number(getComputedStyle(document.body, "::before").opacity) < 0.5;

/** Runs the opening over `view` (the page the reader opened). Returns a cleanup. */
export function runOpening(view: HTMLElement): () => void {
  const root = document.documentElement;
  const sheet = view.querySelector<HTMLElement>(".sheet");
  const hasHalves = view.querySelector(".half--top") !== null;
  if (!sheet || view.querySelector("[data-spike]")) {
    endOpening();
    return () => {};
  }
  const query = new URLSearchParams(location.search);
  const heldAt = query.has("at") ? Math.min(1, Math.max(0, Number(query.get("at")) || 0)) : null;
  const runOnly = !hasHalves || query.get("intro") !== "folded";
  const length = runOnly ? RUN : RUN_AND_FOLD;
  const press = root.hasAttribute("data-press") && !coverGone() ? createPress(true) : null;
  if (!press) {
    endOpening();
    return () => {};
  }
  const { width, height, facing } = press;
  const { unit, deck, far } = press.machine;
  const narrow = Math.min(1, width / height);
  const keys: CameraKey[] = [
    {
      at: 0,
      eye: [width * 0.15, deck + unit * 0.12, -far * 0.06],
      target: [-width * 0.05, deck + unit * 0.05, -far * 0.85],
      fov: degrees(56),
      roll: -0.1,
    },
    {
      at: 0.46,
      eye: [width * (0.55 + 0.35 * narrow), deck + unit * 0.7, unit * (1.9 - 0.3 * narrow)],
      target: [0, deck * 0.55, -far * 0.25],
      fov: degrees(42),
      roll: 0.045,
    },
    {
      at: 0.8,
      eye: [width * 0.22, height * 0.3, facing * BACK_OFF * 1.12],
      target: [0, height * 0.04, 0],
      fov: degrees(32),
      roll: 0,
    },
    { at: 1, eye: [0, 0, facing * BACK_OFF], target: [0, 0, 0], fov: press.fov, roll: 0 },
  ];
  if (runOnly) {
    // The run ends facing the top half of the copy: the screen the reader will see.
    const half = height / 2;
    keys[2] = {
      at: 0.8,
      eye: [width * 0.22, half + height * 0.3, facing * 1.12],
      target: [0, half + height * 0.04, 0],
      fov: degrees(32),
      roll: 0,
    };
    keys[3] = { at: 1, eye: [0, half, facing], target: [0, half, 0], fov: press.fov, roll: 0 };
  }
  let live = true;
  const roll = sheet.closest<HTMLElement>("[data-taxi]") ?? sheet.closest<HTMLElement>("#stories") ?? sheet;

  // The plate: the screen as it is, above; below it, what lies under the fold (or the next screen).
  const makePlate = () => {
    const scale = press.plateScale(1);
    const plate = document.createElement("canvas");
    plate.width = Math.round(width * scale);
    plate.height = Math.round((height * 2 + press.gap) * scale);
    const ctx = plate.getContext("2d")!;
    const rootStyle = getComputedStyle(root);
    const paper = rootStyle.getPropertyValue("--paper").trim() || "#eeeae3";
    const screen = rasterize([roll], width, height, 0, scale);
    ctx.drawImage(screen.canvas, 0, 0);
    freeCanvas(screen.canvas);
    const fold = sheet.querySelector(":scope > .fold");
    const foldLine = fold ? fold.getBoundingClientRect().bottom : height;
    ctx.fillStyle = paper;
    if (foldLine < height) ctx.fillRect(0, foldLine * scale, plate.width, (height - foldLine) * scale);
    if (fold) {
      const below: Element[] = [];
      for (let next = fold.nextElementSibling; next; next = next.nextElementSibling) below.push(next);
      const lower = rasterize(below, width, height, 0, scale, foldLine).canvas;
      ctx.drawImage(lower, 0, Math.round(height * scale));
      freeCanvas(lower);
    } else {
      const lower = rasterize([roll], width, height, 0, scale, height).canvas;
      ctx.drawImage(lower, 0, Math.round(height * scale));
      freeCanvas(lower);
    }
    ctx.fillRect(0, height * 2 * scale, plate.width, press.gap * scale);
    ctx.strokeStyle = rootStyle.getPropertyValue("--ink").trim() || "#2d2926";
    ctx.lineWidth = scale;
    ctx.setLineDash([6 * scale, 6 * scale]);
    ctx.beginPath();
    ctx.moveTo(0, (height * 2 + press.gap / 2) * scale);
    ctx.lineTo(plate.width, (height * 2 + press.gap / 2) * scale);
    ctx.stroke();
    press.mount(plate, 1);
    freeCanvas(plate);
  };

  const where = document.querySelector<HTMLElement>("[data-slug-where]");
  const whereBefore = where?.textContent ?? "";
  const runSeconds = RUN / 1000;
  const coastDistance = TOP_SPEED * 0.7 * runSeconds;
  let frame = 0;
  let restoreWhere = 0;
  let startedAt = 0;

  const draw = (elapsed: number, now: number) => {
    if (elapsed < RUN || runOnly) {
      const progress = Math.min(1, elapsed / RUN);
      const slowing = Math.max(0, (progress - COAST_FROM) / 0.7);
      const offset =
        progress < COAST_FROM
          ? coastDistance / 3 + TOP_SPEED * (COAST_FROM - progress) * runSeconds
          : (coastDistance / 3) * (1 - slowing) ** 3;
      const speed = progress < COAST_FROM ? TOP_SPEED : TOP_SPEED * (1 - slowing) ** 2;
      const camera = 1 - (1 - Math.min(1, progress / CAMERA_DONE)) ** 1.5;
      const pose = cameraAlong(keys, camera);
      const flat = smoother((camera - 0.74) / 0.26);
      const shake = unit * 0.003 * (speed / TOP_SPEED) * (1 - flat);
      const jolt: Vec3 = [Math.sin(now * 0.067) * shake, Math.sin(now * 0.089 + 1.3) * shake, 0];
      const focusing = smoother(camera / 0.8);
      press.render({
        eye: [pose.eye[0] + jolt[0], pose.eye[1] + jolt[1], pose.eye[2]],
        target: [pose.target[0] + jolt[0] * 0.4, pose.target[1] + jolt[1] * 0.4, pose.target[2]],
        roll: pose.roll,
        fov: pose.fov,
        offset,
        speed,
        shutter: SHUTTER,
        ink: 1,
        flat,
        focus: [0, deck * (1 - focusing), -far * 0.3 * (1 - focusing)],
        aperture: 60,
        time: now,
      });
      if (where) {
        const copies = Math.round(speed * 36) * 100;
        const text =
          copies > 0 ? `Press running, ${copies.toLocaleString("en-GB")} copies an hour` : "Press slowing";
        if (where.textContent !== text) where.textContent = text;
      }
      return;
    }
    const cut = Math.min(1, (elapsed - RUN) / CUT);
    const folding = smoother((elapsed - RUN - CUT) / FOLD);
    const closing = smoother((elapsed - RUN - CUT * 0.5) / 1190);
    const distance = facing * (BACK_OFF + -1.2999999999999998 * closing);
    const lift = (height / 2) * closing;
    press.render({
      eye: [0, lift, distance],
      target: [0, lift, 0],
      roll: 0,
      fov: press.fov,
      offset: 0,
      speed: 0,
      shutter: SHUTTER,
      ink: 1,
      flat: 1,
      light: 1 - 0.5 * Math.sin(Math.PI * closing),
      cut: 1 - (1 - cut) ** 3,
      fold: FOLDED * folding,
      focus: [0, 0, 0],
      aperture: 0,
      time: now,
    });
    if (where) where.textContent = cut < 1 ? "Press stopped. Cut" : "Folded";
  };

  const blocked = ["wheel", "touchmove"] as const;
  const block = (event: Event) => {
    if (event.cancelable) event.preventDefault();
    event.stopImmediatePropagation();
  };
  const scrollKeys = new Set([" ", "Spacebar", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"]);
  const startWidth = window.innerWidth;
  const onResize = () => {
    if (window.innerWidth !== startWidth) finish();
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Escape") finish();
    else if (
      scrollKeys.has(event.key) &&
      !(event.target as Element | null)?.closest?.("input, textarea, select, button, a, [contenteditable]")
    )
      event.preventDefault();
  };
  const unlisten = () => {
    cancelAnimationFrame(frame);
    clearTimeout(giveUp);
    blocked.forEach((type) => window.removeEventListener(type, block, true));
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("resize", onResize);
  };

  const finish = () => {
    if (!live) return;
    live = false;
    unlisten();
    endOpening();
    if (!startedAt) {
      press.destroy();
      return;
    }
    fadeAndDestroy();
    root.dispatchEvent(new CustomEvent("fold:page", { detail: view }));
    if (where && hasHalves) {
      where.textContent = "This copy is yours. Unfold to read";
      restoreWhere = window.setTimeout(() => {
        if (where.textContent?.startsWith("This copy")) where.textContent = whereBefore;
      }, 2400);
    }
  };
  const fadeAndDestroy = () => {
    press.canvas
      .animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: cssTime("--t-snap") || 120,
        easing: "linear",
        fill: "forwards",
      })
      .finished.finally(() => press.destroy());
  };

  const tick = (now: number) => {
    const elapsed = now - startedAt;
    draw(elapsed, now);
    if (elapsed >= length) finish();
    else frame = requestAnimationFrame(tick);
  };

  const start = () => {
    if (!live) return;
    if (heldAt === null && coverGone()) {
      finish();
      return;
    }
    makePlate();
    document.body.append(press.canvas);
    root.setAttribute("data-press", "run");
    startedAt = performance.now();
    draw(heldAt === null ? 0 : heldAt * length, startedAt);
    if (heldAt === null) frame = requestAnimationFrame(tick);
  };

  if (heldAt === null) {
    blocked.forEach((type) => window.addEventListener(type, block, { passive: false, capture: true }));
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
  }
  const giveUp = window.setTimeout(() => {
    if (!startedAt && heldAt === null) finish();
  }, GIVE_UP);
  let waitFrame = 0;
  const afterFrames = (count: number, then: () => void) => {
    waitFrame = requestAnimationFrame(() => (count > 1 ? afterFrames(count - 1, then) : then()));
  };
  document.fonts.ready.then(() => {
    if (live) afterFrames(3, start);
  });

  return () => {
    clearTimeout(restoreWhere);
    cancelAnimationFrame(waitFrame);
    if (live) {
      live = false;
      unlisten();
      press.destroy();
      // Before the run has started (a remount), the cover stays for the next mount to run under.
      if (startedAt) endOpening();
    }
    if (where) where.textContent = whereBefore;
  };
}
