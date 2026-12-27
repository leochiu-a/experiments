// Getting from page to page. A page hands over a scene when it has drawn its first picture (`arrive`); the cover
// waits for that. There are two ways out: the first screen shuts its paw, everything else goes under a curtain with a
// wavy hem, which for a chapter is dark and shows a match burning.
import { gsap } from "gsap";
import { FACES } from "@/art/letters";
import { motionOn } from "@/lib/motion";

const root = document.documentElement;
const pause = (seconds: number) => new Promise<void>((done) => gsap.delayedCall(seconds, () => done()));

let fonts: Promise<unknown> | undefined;
/** The faces the canvases write with. */
export const fontsIn = () =>
  (fonts ??= Promise.all(FACES.map((face) => document.fonts.load(face))).catch(() => {}));

type Scene = {
  /** Plays the way in. */
  enter?: () => void;
  /** Plays the way out to the boxes, if the page has one of its own. */
  shut?: () => Promise<void>;
};

let scene: Scene | null = null;
let arrived: (() => void) | null = null;
let busy = false;

/** Called by a page once its first picture stands. Returns what to call when the page goes. */
export function arrive(next: Scene) {
  scene = next;
  arrived?.();
  if (!busy) void open();
  return () => {
    if (scene === next) scene = null;
  };
}

/** Lifts the loader of a first visit, or simply plays the way in after Back or Forward. */
async function open() {
  if ("loading" in root.dataset) {
    const line = document.querySelector("[data-loader-line]");
    const spent = performance.now() / 1000;
    if (line)
      gsap.to(line, { strokeDashoffset: 0, duration: Math.max(0.25, 0.9 - spent), ease: "power2.inOut" });
    await pause(Math.max(0.3, 1 - spent));
    delete root.dataset.loading;
  }
  scene?.enter?.();
}

function hem(level: number, bend: number) {
  // A sheet from `level` down (0 top, 1 bottom of the window) with a wave along its upper edge.
  const y = level * 100;
  return `M0 ${y} C 22 ${y + bend}, 34 ${y + bend}, 52 ${y} S 84 ${y - bend}, 100 ${y} V 240 H 0 Z`;
}

export type Way = { to: string; ground: string; title?: string };

/** Leaves for another page. `navigate` changes the route and settles when it has. */
export async function go({ to, ground, title }: Way, navigate: () => Promise<void>) {
  if (busy) return;
  if (!motionOn()) return navigate();
  busy = true;
  const next = new Promise<void>((done) => (arrived = done));
  const patience = Promise.race([next, pause(4)]);
  if (scene?.shut && to === "/chapters/") {
    await scene.shut();
    await navigate();
    await patience;
  } else {
    const sheet = document.querySelector<HTMLElement>("[data-curtain]")!;
    const path = sheet.querySelector("path")!;
    const words = sheet.querySelector<HTMLElement>("[data-curtain-words]")!;
    const burnt = sheet.querySelector<HTMLElement>("[data-curtain-match]")!;
    const at = { level: 1.12, bend: 10 };
    const draw = () => path.setAttribute("d", hem(at.level, at.bend));
    sheet.style.setProperty("--curtain", ground);
    sheet.querySelector("[data-curtain-title]")!.textContent = title ?? "";
    draw();
    root.dataset.curtain = title ? "match" : "plain";
    await new Promise<void>((done) => {
      gsap.to(at, {
        level: -0.12,
        bend: -9,
        duration: 0.7,
        ease: "power2.inOut",
        onUpdate: draw,
        onComplete: () => done(),
      });
      if (title) {
        gsap.fromTo(
          burnt,
          { "--burnt": 0 },
          { "--burnt": 1, duration: 1.5, delay: 0.35, ease: "power1.inOut" },
        );
        gsap.fromTo(words, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.4, delay: 0.4 });
      }
    });
    const seen = title ? pause(1.1) : Promise.resolve();
    await navigate();
    window.scrollTo(0, 0);
    await patience;
    await seen;
    if (title) gsap.to(words, { autoAlpha: 0, y: -24, duration: 0.25 });
    // The same sheet leaves upwards: it is turned over, so that its hem is at the bottom.
    path.setAttribute("transform", "translate(0 100) scale(1 -1)");
    at.level = -0.12;
    at.bend = -9;
    draw();
    gsap.to(at, {
      level: 1.12,
      bend: 12,
      duration: 0.75,
      ease: "power2.inOut",
      onUpdate: draw,
      onComplete: () => {
        delete root.dataset.curtain;
        path.removeAttribute("transform");
      },
    });
    await pause(0.2);
  }
  arrived = null;
  busy = false;
  scene?.enter?.();
}
