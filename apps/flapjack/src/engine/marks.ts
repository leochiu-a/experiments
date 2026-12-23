import { MARKS, type MarkName } from "@/lib/glyph";
import { motionOn } from "@/lib/motion";
import { gsap } from "./gsap";

/** The mark in the header: twelve squares by twelve, turned over one by one when it changes. */
export function markOn(canvas: HTMLCanvasElement) {
  const SIDE = 12;
  const px = 6;
  canvas.width = canvas.height = SIDE * px;
  const c = canvas.getContext("2d");
  let shown = "";
  const set = (x: number, y: number, on: boolean) => {
    if (!c) return;
    if (on) c.fillRect(x * px, y * px, px, px);
    else c.clearRect(x * px, y * px, px, px);
  };
  const ink = () => {
    if (c) c.fillStyle = getComputedStyle(canvas).color;
  };
  const show = (name: MarkName, still = !motionOn()) => {
    if (name === shown || !c) return;
    const old = shown ? MARKS[shown as MarkName] : undefined;
    shown = name;
    ink();
    const rows = MARKS[name];
    const changes: [number, number, boolean][] = [];
    for (let y = 0; y < SIDE; y++)
      for (let x = 0; x < SIDE; x++) {
        const on = rows[y][x] === "#";
        if (on !== (old?.[y][x] === "#")) changes.push([x, y, on]);
      }
    if (still) return changes.forEach((change) => set(...change));
    gsap.utils.shuffle(changes);
    let done = 0;
    const at = { n: 0 };
    gsap.to(at, {
      n: changes.length,
      duration: 0.3,
      ease: "none",
      onUpdate: () => {
        while (done < Math.floor(at.n)) set(...changes[done++]);
      },
      onComplete: () => {
        while (done < changes.length) set(...changes[done++]);
      },
    });
  };
  /** Again in the colour the header has now. */
  const repaint = () => {
    const name = shown as MarkName;
    if (!name) return;
    c?.clearRect(0, 0, canvas.width, canvas.height);
    shown = "";
    show(name, true);
  };
  return { show, repaint };
}
