import { withBase } from "@/lib/base-path";
import { useRouter } from "@tanstack/react-router";
import { useEffect, useRef, type RefObject } from "react";
import { LAST_COPY_PATH } from "@/components/front/last-copy";
import { motionOn } from "@/lib/proof";
import { endRollPress, type EndRollPress, type PressCamera, type PressStage } from "./end-roll-press";

// The end of the roll. When the reader comes to rest at the very bottom of the paper, the last copy
// is cut from the web on the press and folded in half, and a panel rises: read it again, open it
// out, throw it away. Port of the original's `yi` (scripts/lastcopy.ts).

/** The copy is folded this far: just short of flat on itself. */
const FOLD = Math.PI * 0.985;
const SHUTTER = 0.03;
/** The reader must be at rest at the bottom this long before the copy is cut. */
const REST_MS = 380;
/** The thrown copy's press fades out over this long once the spike has it. */
const FADE_MS = 520;
/** Past this much folded, the copy counts as folded and the panel is up. */
const FOLDED = 0.86;

/** Smootherstep of a value clamped to 0..1. */
const smoother = (value: number) => {
  const t = Math.min(1, Math.max(0, value));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/**
 * Go to a page of the paper the way a reader would: click a link to it, which the roll intercepts.
 * False when nothing on the roll links there.
 */
async function goToPage(path: string): Promise<boolean> {
  const link = [
    ...document.querySelectorAll<HTMLAnchorElement>(`#stories a[href="${CSS.escape(withBase(path))}"]`),
  ].find((anchor) => !anchor.hasAttribute("data-taxi-ignore"));
  if (!link) return false;
  link.click();
  return true;
}

export type EndRollControls = { openItOut(): void; throwItAway(): void };

function foldTheLastCopy(
  section: HTMLElement,
  panel: HTMLElement,
  press: EndRollPress | null,
  navigate: (path: string) => Promise<boolean>,
): EndRollControls & { dispose(): void } {
  const view = section.closest("[data-taxi-view]");
  const root = document.documentElement;
  panel.inert = true;
  if (!view) return { openItOut() {}, throwItAway() {}, dispose() {} };

  let alive = true;
  let stage: PressStage | null = null;
  let frame = 0;
  let onPage = false;
  /** 0 flat on the web .. 1 cut and folded; eases toward its target. */
  let folded = 0;
  let restingSince = 0;
  /** The reader asked for it open; it stays open until they leave the bottom. */
  let keptOpen = false;
  let throwing = false;
  let print: HTMLCanvasElement | null = null;
  let plateScale = 1;
  let camera: PressCamera | null = null;
  let lastTime = 0;
  let lastScrollY = -1;

  const atBottom = () => window.scrollY >= root.scrollHeight - window.innerHeight - 2;

  const freePrint = () => {
    if (print) {
      print.width = 0;
      print.height = 0;
    }
    print = null;
  };

  const setUpStage = () => {
    const created = press?.createStage(section.offsetHeight) ?? null;
    if (!created || !press) return null;
    created.canvas.classList.add("endroll__press");
    plateScale = created.plateScale(1);
    print = press.printViews(
      [view],
      created.width,
      created.height,
      created.gap,
      plateScale,
      section.getBoundingClientRect().top,
    );
    created.mount(print, 1);
    return created;
  };

  const showStage = (show: boolean) => {
    if (!stage || show === onPage) return;
    onPage = show;
    if (show) document.body.append(stage.canvas);
    else stage.canvas.remove();
  };

  const tick = (time: number) => {
    frame = 0;
    if (!alive || throwing) return;
    const dt = Math.min(0.05, lastTime ? (time - lastTime) / 1000 : 1 / 60);
    lastTime = time;
    const scrolled = window.scrollY !== lastScrollY;
    lastScrollY = window.scrollY;
    const pressBusy =
      root.hasAttribute("data-turning") ||
      root.hasAttribute("data-press") ||
      document.querySelector(".pressview, canvas.press:not(.endroll__press)") !== null;
    const resting = atBottom() && !scrolled && !pressBusy && motionOn();
    if (resting) restingSince ||= time;
    else {
      restingSince = 0;
      if (!atBottom()) keptOpen = false;
    }
    const target = resting && !keptOpen && time - restingSince > REST_MS ? 1 : 0;
    if (target && !stage) stage = setUpStage();
    if (!stage) {
      lastTime = 0;
      if (atBottom() && !keptOpen) frame = requestAnimationFrame(tick);
      return;
    }

    // Folding is brisk; opening out is slow.
    folded += (target - folded) * (1 - (target ? 0.06 : 0.004) ** dt);
    if (Math.abs(target - folded) < 0.002) folded = target;
    const isFolded = folded > FOLDED;
    root.toggleAttribute("data-endroll-folded", isFolded);
    panel.inert = !isFolded;

    if (folded === 0) {
      showStage(false);
      stage.destroy();
      stage = null;
      freePrint();
      lastTime = 0;
      if (atBottom() && !keptOpen) frame = requestAnimationFrame(tick);
      return;
    }

    const { width, height, facing } = stage;
    const narrowness = 1 - Math.min(1, width / height);
    const cutting = smoother(folded / 0.3);
    const folding = smoother((folded - 0.24) / 0.76);
    const distance = facing * (1 + 0.22 * smoother(folded / 0.8) + 0.12 * narrowness * folding);
    const lift = (height / 4) * folding;
    camera = {
      eye: [Math.sin(time * 0.00041) * width * 0.012 * folding, lift + height * 0.03 * folding, distance],
      target: [0, lift, 0],
    };
    showStage(true);
    stage.canvas.style.top = `${Math.round(section.getBoundingClientRect().top)}px`;
    stage.canvas.style.pointerEvents = folded > 0.02 ? "auto" : "none";
    stage.render({
      ...camera,
      roll: 0,
      fov: stage.fov,
      offset: 0,
      speed: 0,
      shutter: SHUTTER,
      ink: 1,
      flat: 1 - 0.9 * smoother(folded / 0.5),
      light: 1 - 0.55 * folding,
      cut: 1 - (1 - cutting) ** 3,
      fold: FOLD * folding,
      focus: [0, 0, 0],
      aperture: 27 * smoother(folded / 0.5),
      time,
    });
    frame = requestAnimationFrame(tick);
  };

  const wake = () => {
    if (!frame && alive) frame = requestAnimationFrame(tick);
  };

  const throwItAway = async () => {
    if (throwing) return;
    if (!press || !stage || !print || !camera || folded < FOLDED) {
      // Nothing folded to hand over: just go to the basket.
      void navigate(LAST_COPY_PATH);
      return;
    }
    throwing = true;
    cancelAnimationFrame(frame);
    root.removeAttribute("data-endroll-folded");
    panel.inert = true;

    // Where the folded copy (the top half of the print, now facing the reader) stands on screen.
    const thrown = stage;
    const { width, height } = thrown;
    const matrix = press.viewProjection(thrown, { ...camera, roll: 0, fov: thrown.fov });
    const toScreen = (x: number, y: number) => {
      const w = matrix[3] * x + matrix[7] * y + matrix[15];
      return {
        x: ((matrix[0] * x + matrix[4] * y + matrix[12]) / w / 2 + 0.5) * width,
        y: (0.5 - (matrix[1] * x + matrix[5] * y + matrix[13]) / w / 2) * height,
      };
    };
    const topLeft = toScreen(-width / 2, height / 2);
    const foldRight = toScreen(width / 2, 0);
    const canvasBox = thrown.canvas.getBoundingClientRect();
    const copy = document.createElement("canvas");
    copy.width = print.width;
    copy.height = Math.round((height / 2) * plateScale);
    copy.getContext("2d")?.drawImage(print, 0, 0);
    press.handToSpike({
      print: copy,
      box: {
        left: canvasBox.left + topLeft.x,
        top: canvasBox.top + topLeft.y,
        width: foldRight.x - topLeft.x,
        height: foldRight.y - topLeft.y,
      },
    });

    // Off the roll, so the router takes it there; a full load would lose the copy in hand.
    await navigate(LAST_COPY_PATH);
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    thrown.canvas.style.pointerEvents = "none";
    await thrown.canvas
      .animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: FADE_MS,
        easing: "cubic-bezier(0.4, 0, 0.6, 1)",
        fill: "forwards",
      })
      .finished.catch(() => {});
    thrown.destroy();
    freePrint();
  };

  const openItOut = () => {
    keptOpen = true;
    wake();
  };

  // A change of width means a new print: start over flat.
  let windowWidth = window.innerWidth;
  const onResize = () => {
    if (window.innerWidth !== windowWidth) {
      windowWidth = window.innerWidth;
      cancelAnimationFrame(frame);
      frame = 0;
      showStage(false);
      stage?.destroy();
      stage = null;
      freePrint();
      folded = 0;
      restingSince = 0;
      lastTime = 0;
      root.removeAttribute("data-endroll-folded");
      panel.inert = true;
    }
    wake();
  };

  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", onResize);
  wake();

  return {
    openItOut,
    throwItAway: () => void throwItAway(),
    dispose() {
      alive = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", onResize);
      root.removeAttribute("data-endroll-folded");
      if (!throwing) {
        showStage(false);
        stage?.destroy();
        freePrint();
      }
    },
  };
}

/** Run the end roll on the last copy; returns the panel's actions. */
export function useEndRoll(
  section: RefObject<HTMLElement | null>,
  panel: RefObject<HTMLElement | null>,
): RefObject<EndRollControls | null> {
  const controls = useRef<EndRollControls | null>(null);
  const router = useRouter();
  useEffect(() => {
    if (!section.current || !panel.current) return;
    // Pages on the roll are glided to; anywhere else (the spiked page) is a client-side visit.
    const navigate = async (path: string) => {
      if (!(await goToPage(path))) await router.navigate({ href: withBase(path) });
      return true;
    };
    const endRoll = foldTheLastCopy(section.current, panel.current, endRollPress, navigate);
    controls.current = endRoll;
    return () => {
      controls.current = null;
      endRoll.dispose();
    };
  }, [section, panel, router]);
  return controls;
}
