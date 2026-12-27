// One of the three on a card of its own, playing while it is in the window.
import { blink, dot, klopp, morris } from "@/art/cast";
import { Pen } from "@/art/pen";
import { motionOn } from "@/lib/motion";
import { beatAt, loop } from "./loop";

const POSES = {
  dot: (p: Pen) =>
    p.at(250, 480, 1, 0, () =>
      dot(p, {
        mouth: "grin",
        lids: blink(p.t),
        left: [-150, -300 + Math.sin(p.t * 6) * 16],
        right: [116, -96],
        look: [Math.sin(p.t), -0.3],
        lean: 0.12,
      }),
    ),
  morris: (p: Pen) => {
    const sway = Math.sin(p.t * 1.2) * 14;
    morris(
      p,
      [
        [80, 470],
        [250, 440],
        [390, 380],
        [300, 290],
        [190 + sway * 0.5, 220],
        [250 + sway, 110],
      ],
      { width: 42, lids: 0.45 + 0.55 * blink(p.t, 4.6), look: [Math.sin(p.t * 0.7), 0.1], headTurn: 0.06 },
    );
  },
  klopp: (p: Pen) =>
    p.at(250, 480, 1.04, 0, () =>
      klopp(p, {
        lantern: true,
        right: [142, -214 + Math.sin(p.t * 1.4) * 6],
        left: [-122, -140],
        look: [Math.sin(p.t * 0.6) * 0.8, 0.2],
        lids: Math.max(0.35, blink(p.t, 5)),
      }),
    ),
};

export function startPortrait(canvas: HTMLCanvasElement, who: keyof typeof POSES) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  canvas.width = canvas.height = Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio || 1));
  const p = new Pen(ctx);
  const draw = (t: number) => {
    p.t = t;
    p.beat = beatAt(t);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(canvas.width / 500, canvas.width / 500);
    POSES[who](p);
  };
  draw(0.6);
  if (!motionOn()) return () => {};
  let seen = false;
  const sight = new IntersectionObserver(([entry]) => (seen = entry.isIntersecting));
  sight.observe(canvas);
  const halt = loop((t) => seen && draw(t + 0.6));
  return () => {
    halt();
    sight.disconnect();
  };
}
