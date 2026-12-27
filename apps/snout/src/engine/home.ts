// The first screen, on one 2D canvas: a night seen through an opening in the shape of a mole's hand. Sky and hills
// are drawn once and slid about; the three figures are drawn anew every frame.
import { gsap } from "gsap";
import { blink, dot, klopp, morris } from "@/art/cast";
import { blob, curve, dice, oval, PAPER, Pen, tube, type Pt } from "@/art/pen";
import {
  GRASS,
  GRASS_DARK,
  hill,
  ladder,
  moon,
  NIGHT_LIGHT,
  SOIL,
  SOIL_DARK,
  SOIL_LIGHT,
  stars,
  tree,
  wisp,
} from "@/art/places";
import { motionOn } from "@/lib/motion";
import { beatAt, ease, loop } from "./loop";
import { arrive } from "./passage";

const GROUND = "#ffcf4a";
const SPARE = 60;

type Place = { x: number; y: number; s: number };
type Plan = {
  /** Pixels per unit; the origin of everything is the middle of the window's lower edge. */
  u: number;
  dot: Place;
  worm: Pt[];
  wormWidth: number;
  klopp: Place;
  moon: Place;
  ladder: [Pt, Pt];
  mound: Pt[];
  hand: { x: number; y: number; rx: number; ry: number };
};

function plan(w: number, h: number): Plan {
  if (w / h < 0.8)
    return {
      u: Math.min(w / 560, h / 1210),
      dot: { x: 0, y: -372, s: 1.16 },
      worm: [
        [-250, -190],
        [-215, -300],
        [-168, -390],
        [-196, -478],
      ],
      wormWidth: 38,
      klopp: { x: 176, y: -170, s: 0.94 },
      moon: { x: 60, y: -700, s: 212 },
      ladder: [
        [250, -400],
        [210, -760],
      ],
      mound: [
        [-900, -190],
        [-420, -230],
        [-190, -250],
        [0, -280],
        [190, -240],
        [420, -215],
        [900, -190],
      ],
      hand: { x: 0, y: -600, rx: 760, ry: 900 },
    };
  return {
    u: Math.min(w / 1440, h / 900),
    dot: { x: 0, y: -168, s: 1.2 },
    worm: [
      [-520, -70],
      [-500, -210],
      [-405, -300],
      [-436, -420],
      [-392, -520],
    ],
    wormWidth: 46,
    klopp: { x: 424, y: -120, s: 1.1 },
    moon: { x: 60, y: -462, s: 246 },
    ladder: [
      [268, -200],
      [206, -640],
    ],
    mound: [
      [-1600, -300],
      [-900, -220],
      [-600, -160],
      [-330, -128],
      [0, -196],
      [330, -128],
      [600, -160],
      [900, -230],
      [1600, -300],
    ],
    hand: { x: 0, y: -400, rx: 520, ry: 455 },
  };
}

/** The opening: a palm and five fingers with claws. */
function hand({ x, y, rx, ry }: Plan["hand"], open: number): Pt[][] {
  const fingers = [-1.62, -0.98, 0, 0.98, 1.62].map((a) => {
    // The middle one is broad: the title stands on it.
    const wide = a ? 0.27 : 0.46;
    const [dx, dy] = [Math.sin(a), -Math.cos(a)];
    const at = (k: number): Pt => [
      x + dx * rx * k * open,
      y + dy * ry * k * open + Math.abs(dx) * ry * 0.1 * open,
    ];
    return tube(
      curve([at(0.3), at(0.95), at(1.3), at(1.62)]),
      (k) => ry * wide * open * (k < 0.72 ? 1 : Math.max(0.04, 1 - ((k - 0.72) / 0.28) ** 1.5)),
    );
  });
  return [oval(x, y, rx * open, ry * open), ...fingers];
}

type Clock = { x: number; y: number; vx: number; vy: number; s: number; turn: number };
type Seed = { x: number; y: number; vx: number; vy: number; life: number };

export function startHome(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const p = new Pen(ctx);
  const back = [document.createElement("canvas"), document.createElement("canvas")];
  const moving = motionOn();
  const calm = matchMedia("(pointer: coarse)").matches;
  const state = { open: moving ? 0 : 1, rise: moving ? 0 : 1, boop: 0 };
  const pointer = { x: 0, y: 0, px: -9999, py: -9999, ex: 0, ey: 0 };
  let [w, h, dpr] = [0, 0, 1];
  let place = plan(1440, 900);

  const layout = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    dpr = Math.min(2, devicePixelRatio || 1);
    place = plan(w, h);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const { u } = place;
    // Units visible to the left and right of the middle, and above the lower edge.
    const [half, tall] = [(w / 2 + SPARE) / u, (h + SPARE) / u];
    back.forEach((layer, i) => {
      layer.width = Math.round((w + SPARE * 2) * dpr);
      layer.height = Math.round((h + SPARE * 2) * dpr);
      const q = new Pen(layer.getContext("2d")!);
      q.ctx.scale(dpr, dpr);
      q.ctx.translate(w / 2 + SPARE, h + SPARE);
      q.ctx.scale(u, u);
      if (i === 0) {
        const sky = q.ctx.createLinearGradient(0, -tall, 0, -100);
        sky.addColorStop(0, "#222b9c");
        sky.addColorStop(0.65, "#4a4fdc");
        sky.addColorStop(1, "#9a7cf5");
        q.ctx.fillStyle = sky;
        q.ctx.fillRect(-half, -tall, half * 2, tall + SPARE / u);
        q.at(-half, -tall, 1, 0, () => stars(q, half * 2, tall * 0.8, Math.round(half / 8), 11));
        moon(q, place.moon.x, place.moon.y, place.moon.s);
        wisp(q, -half * 0.62, -tall * 0.62, 520, NIGHT_LIGHT);
        wisp(q, half * 0.7, -tall * 0.72, 460, NIGHT_LIGHT);
        wisp(q, half * 0.55, -tall * 0.47, 620, "#8d8bff");
        wisp(q, -half * 0.4, -tall * 0.42, 560, "#8d8bff");
      } else {
        ladder(q, place.ladder[0], place.ladder[1], 27, 11);
        const low = -place.mound[Math.floor(place.mound.length / 2)][1];
        hill(
          q,
          [
            [-half, -low - 150],
            [-half * 0.6, -low - 215],
            [-120, -low - 130],
            [half * 0.4, -low - 190],
            [half, -low - 140],
          ],
          200,
          GRASS_DARK,
          "#0d4a48",
        );
        for (const [x, y, s] of [
          [-0.86, 178, 96],
          [-0.74, 190, 66],
          [-0.5, 196, 84],
          [0.34, 168, 74],
          [0.72, 160, 100],
          [0.88, 142, 70],
        ])
          tree(q, half * x, -low - y, s);
        hill(
          q,
          [
            [-half, -low - 40],
            [-half * 0.5, -low - 120],
            [0, -low - 60],
            [half * 0.5, -low - 110],
            [half, -low - 30],
          ],
          200,
          GRASS,
          GRASS_DARK,
        );
      }
    });
    if (!moving) draw(0, 0);
  };

  const roll = dice(41);
  const clocks: Clock[] = Array.from({ length: 6 }, (_, i) => ({
    x: (i / 5 - 0.5) * 1.7,
    y: roll(),
    vx: 0,
    vy: 0,
    s: 0.6 + roll() * 0.55,
    turn: roll() * 6,
  }));
  const seeds: Seed[] = [];
  const flies = Array.from({ length: calm ? 14 : 34 }, (_, i) => ({
    x: roll(),
    y: roll() * 0.7,
    vx: 0,
    vy: 0,
    k: i,
  }));

  const puff = (x: number, y: number, s: number, turn: number) =>
    p.at(x, y, s, turn, () => {
      p.line(
        [
          [0, 0],
          [5, 60],
          [-4, 128],
        ],
        6,
        "#dff5d8",
        0.4,
      );
      for (let i = 0; i < 16; i += 1) {
        const a = (i / 16) * Math.PI * 2 + Math.sin(p.t + i) * 0.05;
        const [cx, cy] = [Math.cos(a), Math.sin(a)];
        p.line(
          [
            [cx * 8, cy * 8],
            [cx * 42, cy * 42],
          ],
          3,
          PAPER,
          0,
        );
        for (const b of [-0.5, 0, 0.5])
          p.line(
            [
              [cx * 38, cy * 38],
              [cx * 38 + Math.cos(a + b) * 17, cy * 38 + Math.sin(a + b) * 17],
            ],
            3,
            PAPER,
            0.4,
          );
      }
      p.shape(oval(0, 0, 11), "#c97a3e", { lw: 3 });
    });

  /** Dot's nose, in pixels. */
  const nose = () => {
    const { u, dot: d } = place;
    return [w / 2 + d.x * u, h + (d.y - (296 - 30) * d.s) * u] as const;
  };

  function draw(t: number, dt: number) {
    const { u } = place;
    p.t = t;
    p.beat = beatAt(t);
    pointer.ex = ease(pointer.ex, calm ? Math.sin(t * 0.5) * 0.5 : pointer.x, 4, dt);
    pointer.ey = ease(pointer.ey, calm ? Math.cos(t * 0.4) * 0.3 : pointer.y, 4, dt);
    const slide = (depth: number) => [-pointer.ex * depth, -pointer.ey * depth * 0.5] as const;
    const units = (depth: number, body: () => void) => {
      const [sx, sy] = slide(depth);
      ctx!.save();
      ctx!.translate(w / 2 + sx, h + sy);
      ctx!.scale(u, u);
      body();
      ctx!.restore();
    };
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.fillStyle = GROUND;
    ctx!.fillRect(0, 0, w, h);
    if (state.open <= 0.001) return;

    // The opening: its ink first, all of it, then the night cut to all of it.
    const parts = hand(place.hand, state.open);
    units(-6, () => {
      for (const part of parts) p.shape(part, null, { lw: 8 });
    });
    ctx!.save();
    ctx!.beginPath();
    const [hx, hy] = slide(-6);
    for (const part of parts) {
      part.forEach(([x, y], i) => ctx![i ? "lineTo" : "moveTo"](w / 2 + hx + x * u, h + hy + y * u));
      ctx!.closePath();
    }
    ctx!.clip();
    const lay = (layer: HTMLCanvasElement, depth: number, drop: number) => {
      const [sx, sy] = slide(depth);
      ctx!.drawImage(layer, sx - SPARE, sy - SPARE + drop, w + SPARE * 2, h + SPARE * 2);
    };
    lay(back[0], 10, 0);
    lay(back[1], 20, (1 - state.rise) * 260 * u);
    for (const c of clocks) {
      // They dissolve before they rise behind the title.
      ctx!.globalAlpha = Math.max(0, Math.min(1, (c.y - 0.26) / 0.1));
      puff(w / 2 + c.x * w * 0.5, c.y * h, c.s * 0.85 * u, c.turn);
    }
    ctx!.restore();

    const look: Pt = calm ? [Math.sin(t * 0.7) * 0.8, -0.3] : [pointer.ex * 1.1, pointer.ey];
    const up = (late: number) => (1 - Math.min(1, Math.max(0, state.rise * 1.5 - late))) * 900;
    units(30, () => {
      const { x, y, s } = place.dot;
      p.at(x, y + up(0), s, 0, () => {
        const reach = Math.sin(t * 1.5) * 9;
        const tip: Pt = [222 + reach, -424 + reach * 0.6];
        const grip: Pt = [150 + reach * 0.4, -262];
        p.shape(
          tube([[grip[0] - 36, grip[1] + 110], tip], () => 6),
          "#d98a4e",
        );
        p.at(tip[0], tip[1], 1, 0.3 + reach * 0.006, () => {
          p.shape(
            blob([
              [-46, -8],
              [46, -8],
              [52, 40],
              [70 + reach, 98],
              [26, 74],
              [-34, 46],
            ]),
            "#fff3dcb0",
            { lw: 4 },
          );
          for (const k of [-0.5, 0, 0.5])
            p.line(
              [
                [k * 60, 0],
                [k * 60 + 16, 60],
              ],
              3,
            );
          p.shape(oval(0, -8, 54, 17), "#c5402f");
          p.shape(oval(0, -8, 43, 9), SOIL_DARK, { lw: 0 });
        });
        dot(p, {
          sunk: true,
          look,
          left: [-142, -132],
          right: grip,
          mouth: state.boop > 0.1 ? "oh" : "grin",
          brow: state.boop,
          lids: state.boop > 0.5 ? 1 : blink(t),
          lean: 0.05 + reach * 0.003,
        });
      });
    });
    units(26, () => {
      const wave = Math.sin(t * 1.1) * 10;
      const path = place.worm.map(([x, y], i): Pt => [x + wave * (i / 4), y + up(0.2)]);
      morris(p, path, {
        width: place.wormWidth,
        look,
        lids: 0.4 + 0.6 * blink(t, 5.3, 1),
        headTurn: 0.12 + Math.sin(t * 1.1) * 0.05,
      });
    });
    units(40, () => {
      const { x, y, s } = place.klopp;
      p.at(x, y + up(0.35), s, 0, () =>
        klopp(p, {
          lantern: true,
          look,
          right: [142, -236 + Math.sin(t * 1.3) * 5],
          left: [-118, -138],
          lids: Math.max(0.32, blink(t, 4.4, 2)),
        }),
      );
    });
    units(54, () => {
      p.shape(
        [...curve(place.mound.map(([x, y]) => [x, y + up(0.1) * 0.4])), [1700, 200], [-1700, 200]],
        SOIL,
        {
          lw: 7,
          shade: { color: SOIL_LIGHT, dx: 0, dy: 16 },
          inside: () => {
            const seed = dice(17);
            for (let i = 0; i < 130; i += 1)
              p.dot(
                (seed() - 0.5) * 2600,
                -seed() * 270 + 40,
                3 + seed() * 6,
                i % 3 ? SOIL_DARK : SOIL_LIGHT,
              );
          },
        },
      );
    });
    for (const seed of seeds) {
      ctx!.globalAlpha = Math.min(1, seed.life);
      p.line(
        [
          [seed.x, seed.y],
          [seed.x + seed.vx * 0.03, seed.y + 12],
        ],
        2.5,
        PAPER,
        0,
      );
      p.dot(seed.x, seed.y, 3.4, PAPER);
      ctx!.globalAlpha = 1;
    }
    for (const fly of flies) {
      const glow = 0.55 + 0.45 * Math.sin(t * 3 + fly.k * 1.7);
      ctx!.globalAlpha = glow * 0.3;
      p.dot(fly.x * w, fly.y * h, 8, "#ffe788");
      ctx!.globalAlpha = glow;
      p.dot(fly.x * w, fly.y * h, 2.4, "#fffbe2");
      ctx!.globalAlpha = 1;
    }
  }

  function step(dt: number) {
    const tall = h * 1.25;
    for (const c of clocks) {
      const [x, y] = [w / 2 + c.x * w * 0.5, c.y * h];
      const [dx, dy] = [x - pointer.px, y - pointer.py];
      const near = Math.hypot(dx, dy) || 1;
      const push = Math.max(0, 1 - near / 190) * 900;
      c.vx = ease(c.vx + (dx / near) * push * dt, Math.sin(c.turn * 3 + y * 0.01) * 12, 1.4, dt);
      c.vy = ease(c.vy + (dy / near) * push * dt, -34 * c.s, 1.4, dt);
      c.x += (c.vx * dt) / (w * 0.5);
      c.y += (c.vy * dt) / h;
      c.turn = ease(c.turn, Math.max(-0.5, Math.min(0.5, c.vx * 0.006)), 2, dt);
      if (c.y * h < -160) [c.y, c.x, c.vx, c.vy] = [tall / h, (Math.random() - 0.5) * 1.8, 0, 0];
    }
    for (const fly of flies) {
      const a = fly.k * 2.4 + p.t * 0.5;
      const spread = 40 + (fly.k % 7) * 17;
      const lured = pointer.px > 0 && fly.k % 2 === 0;
      const [tx, ty] = lured
        ? [(pointer.px + Math.cos(a) * spread) / w, (pointer.py + Math.sin(a * 1.3) * spread) / h]
        : [0.5 + 0.48 * Math.sin(fly.k * 1.9 + p.t * 0.07), 0.36 + 0.3 * Math.sin(fly.k * 3.1 + p.t * 0.11)];
      fly.x = ease(fly.x, tx, lured ? 2.2 : 0.6, dt);
      fly.y = ease(fly.y, ty, lured ? 2.2 : 0.6, dt);
    }
    for (let i = seeds.length - 1; i >= 0; i -= 1) {
      const seed = seeds[i];
      seed.vx = ease(seed.vx, 20, 1.2, dt);
      seed.vy = ease(seed.vy, 34, 1.2, dt);
      seed.x += seed.vx * dt;
      seed.y += seed.vy * dt;
      seed.life -= dt * 0.55;
      if (seed.life <= 0) seeds.splice(i, 1);
    }
  }

  const sizes = new ResizeObserver(layout);
  sizes.observe(canvas);
  layout();
  if (!moving) return () => sizes.disconnect();

  const move = (event: PointerEvent) => {
    [pointer.px, pointer.py] = [event.clientX, event.clientY];
    pointer.x = (event.clientX / w) * 2 - 1;
    pointer.y = (event.clientY / h) * 2 - 1;
  };
  const leave = () => ([pointer.px, pointer.py] = [-9999, -9999]);
  const press = (event: PointerEvent) => {
    const [nx, ny] = nose();
    if (Math.hypot(event.clientX - nx, event.clientY - ny) < 70 * place.u) {
      gsap.fromTo(state, { boop: 1.4 }, { boop: 0, duration: 1.1, ease: "power2.in" });
      return;
    }
    for (const c of clocks) {
      const [x, y] = [w / 2 + c.x * w * 0.5, c.y * h];
      if (Math.hypot(event.clientX - x, event.clientY - y) > 70 * c.s) continue;
      for (let i = 0; i < 26; i += 1) {
        const a = Math.random() * Math.PI * 2;
        const far = 90 + Math.random() * 240;
        seeds.push({ x, y, vx: Math.cos(a) * far, vy: Math.sin(a) * far, life: 1.2 + Math.random() });
      }
      [c.y, c.vx, c.vy] = [1.3, 0, 0];
      return;
    }
  };
  window.addEventListener("pointermove", move);
  document.addEventListener("pointerleave", leave);
  canvas.addEventListener("pointerdown", press);
  const halt = loop((t, dt) => {
    step(dt);
    draw(t, dt);
  });
  const left = arrive({
    enter: () => {
      gsap.to(state, { open: 1, duration: 1.5, ease: "elastic.out(1, 0.7)" });
      gsap.to(state, { rise: 1, duration: 1.5, delay: 0.15, ease: "back.out(1.2)" });
    },
    shut: () =>
      new Promise((done) => {
        document.documentElement.dataset.shut = "";
        gsap.killTweensOf(state);
        gsap.to(state, { rise: 0, duration: 0.55, ease: "back.in(1.2)" });
        gsap.to(state, {
          open: 0,
          duration: 0.6,
          delay: 0.12,
          ease: "back.in(1.3)",
          onComplete: () => done(),
        });
      }),
  });
  return () => {
    halt();
    left();
    gsap.killTweensOf(state);
    delete document.documentElement.dataset.shut;
    sizes.disconnect();
    window.removeEventListener("pointermove", move);
    document.removeEventListener("pointerleave", leave);
    for (const layer of back) layer.width = layer.height = 0;
  };
}
