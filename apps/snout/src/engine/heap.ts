// A heap of the three of them, as balls: they pour in from both sides, pile up, and roll out of the pointer's way.
import { dotHead, kloppHead, morris, morrisHead } from "@/art/cast";
import { dice, oval, Pen, type Pt } from "@/art/pen";
import { button } from "@/art/places";
import { motionOn } from "@/lib/motion";
import { loop } from "./loop";

type Ball = {
  x: number;
  y: number;
  px: number;
  py: number;
  r: number;
  kind: number;
  turn: number;
  spin: number;
};

const PICTURES: ((p: Pen) => void)[] = [
  (p) => p.at(0, 8, 0.72, 0, () => dotHead(p, { mouth: "grin", look: [0.3, -0.4] })),
  (p) => p.at(0, 8, 0.72, 0, () => dotHead(p, { lids: 1, mouth: "flat" })),
  (p) => {
    const coil = Array.from({ length: 18 }, (_, i): Pt => {
      const a = 0.4 + i * 0.52;
      const r = 78 - i * 1.4;
      return [Math.cos(a) * r, Math.sin(a) * r];
    });
    morris(p, coil, { width: 21, hat: false });
    p.shape(oval(0, 0, 40), "#ff7f50", { lw: 0 });
    p.at(0, 4, 1.05, 0, () => morrisHead(p, { lids: 0.4 }));
  },
  (p) => p.at(0, 34, 0.84, 0, () => kloppHead(p, { lids: 0.35, look: [-0.5, 0] })),
  (p) => button(p, 0, 0, 92),
];

export function startHeap(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const roll = dice(23);
  const moving = motionOn();
  let [w, h, dpr] = [0, 0, 1];
  let balls: Ball[] = [];
  let pictures: HTMLCanvasElement[] = [];
  const pointer = { x: -9999, y: 0, vx: 0 };

  const layout = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const big = w < 700 ? 44 : 68;
    pictures = PICTURES.map((draw) => {
      const picture = document.createElement("canvas");
      picture.width = picture.height = Math.round(big * 3.2 * dpr);
      const p = new Pen(picture.getContext("2d")!);
      p.ctx.translate(picture.width / 2, picture.height / 2);
      p.ctx.scale((big * dpr) / 100, (big * dpr) / 100);
      draw(p);
      return picture;
    });
    // As many as fill rather more than half of the canvas.
    const count = Math.min(70, Math.round((w * h * 0.72) / (big * big * 3.9)));
    balls = Array.from({ length: count }, (_, i) => {
      const side = i % 2 ? 1 : -1;
      const r = big * (i % 5 === 4 ? 0.5 : 0.8 + roll() * 0.22);
      const x = side < 0 ? -big - i * big * 0.8 : w + big + i * big * 0.8;
      const y = h * 0.24 + roll() * h * 0.2;
      return {
        x,
        y,
        px: x + side * (5 + roll() * 3),
        py: y,
        r,
        kind: i % 5,
        turn: (roll() - 0.5) * 1.4,
        spin: 0,
      };
    });
    if (!moving) {
      for (let i = 0; i < 900; i += 1) step(1 / 60);
      draw();
    }
  };

  function step(dt: number) {
    for (const ball of balls) {
      const [vx, vy] = [(ball.x - ball.px) * 0.995, (ball.y - ball.py) * 0.995];
      [ball.px, ball.py] = [ball.x, ball.y];
      // Those still outside are pushed in.
      const inward = ball.x < ball.r ? 900 : ball.x > w - ball.r ? -900 : 0;
      ball.x += vx + inward * dt * dt;
      ball.y += vy + (inward ? 0 : 1500) * dt * dt;
      const [dx, dy] = [ball.x - pointer.x, ball.y - pointer.y];
      const near = Math.hypot(dx, dy) || 1;
      const reach = ball.r + 46;
      if (near < reach) {
        ball.x += (dx / near) * (reach - near) * 0.35;
        ball.y += (dy / near) * (reach - near) * 0.35;
      }
    }
    for (let pass = 0; pass < 6; pass += 1) {
      for (let i = 0; i < balls.length; i += 1) {
        const a = balls[i];
        for (let k = i + 1; k < balls.length; k += 1) {
          const b = balls[k];
          const [dx, dy] = [b.x - a.x, b.y - a.y];
          const far = a.r + b.r;
          if (Math.abs(dx) > far || Math.abs(dy) > far) continue;
          const near = Math.hypot(dx, dy) || 1;
          if (near >= far) continue;
          const push = ((far - near) / near) * 0.5;
          a.x -= dx * push;
          a.y -= dy * push;
          b.x += dx * push;
          b.y += dy * push;
        }
        if (a.y > h - a.r) {
          a.y = h - a.r;
          a.px += (a.x - a.px) * 0.1;
        }
      }
    }
    for (const ball of balls) {
      ball.spin += ((ball.x - ball.px) / ball.r - ball.spin) * 0.2;
      ball.turn += ball.spin;
    }
  }

  function draw() {
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.clearRect(0, 0, w, h);
    const big = w < 700 ? 44 : 68;
    for (const { x, y, r, kind, turn } of balls) {
      const s = (r / big) * big * 3.2;
      ctx!.save();
      ctx!.translate(x, y);
      ctx!.rotate(turn);
      ctx!.drawImage(pictures[kind], -s / 2, -s / 2, s, s);
      ctx!.restore();
    }
  }

  const sizes = new ResizeObserver(() => {
    if (canvas.clientWidth !== w) layout();
  });
  sizes.observe(canvas);
  layout();
  if (!moving) return () => sizes.disconnect();
  const move = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    [pointer.x, pointer.y] = [event.clientX - box.left, event.clientY - box.top];
  };
  window.addEventListener("pointermove", move);
  let seen = true;
  const sight = new IntersectionObserver(([entry]) => (seen = entry.isIntersecting));
  sight.observe(canvas);
  let spare = 0;
  const halt = loop((_, dt) => {
    if (!seen) return;
    for (spare += dt; spare > 1 / 120; spare -= 1 / 120) step(1 / 120);
    draw();
  });
  return () => {
    halt();
    sizes.disconnect();
    sight.disconnect();
    window.removeEventListener("pointermove", move);
  };
}
