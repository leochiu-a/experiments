import { href } from "@/lib/base-path";

// The yard from above, on a 2D canvas: one photograph of the empty floor, the trains as cut-outs on it, and the
// same yard as wires. Each of the four steps looks at another part of it, with other trains running.
// One unit is one unit of the Blender scene.

type Way = [number, number][];
/** A thing on wheels: which cut-out, the way it goes, and where on it (0..1) it is at a time (0..1). */
type Runner = { cars: string[]; way: Way; go: (t: number) => number; say?: string };
type Step = {
  /** Middle and width of what is seen. */
  eye: [number, number, number];
  /** How much of the picture is wires (0..1) at a time; the circle opens round `from`. */
  scan: (t: number) => number;
  from: [number, number];
  runners: Runner[];
  path?: true;
};

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const line = (x0: number, x1: number, y: number): Way => [
  [x0, y],
  [x1, y],
];
/** From a road of the shed round the bend and out along the second line, to the left. */
const out = (road: number, to: number): Way => [
  [road, 21],
  ...Array.from({ length: 19 }, (_, i): [number, number] => {
    const a = (-i / 18) * (Math.PI / 2);
    return [road - 3.4 + 3.4 * Math.cos(a), 7.6 + 3.4 * Math.sin(a)];
  }),
  [to, 4.2],
];

const EXPRESS = ["loco-red", "tender-red", "van-cream", "wagon-blue", "reel-green", "van-yellow"];
const SPACE: Record<string, number> = { loco: 4.35, tender: 3.65, van: 4.1, wagon: 4.1, reel: 4.1 };
const CYCLE = 11;

const STEPS: Step[] = [
  {
    eye: [2.5, 0.6, 21],
    scan: (t) => smooth(0.34, 0.6, t) * (1 - smooth(0.88, 0.97, t)),
    from: [6.4, 0],
    runners: [
      {
        cars: EXPRESS,
        way: line(-40, 40, 0),
        go: (t) => 0.27 + 0.31 * smooth(0, 0.42, t) + 0.42 * smooth(0.8, 1.05, t) ** 2,
        say: "HELD AT SIGNAL 2",
      },
    ],
  },
  {
    eye: [5.4, 10.4, 21],
    scan: () => 1,
    from: [5.5, 12],
    runners: [
      { cars: ["loco-blue"], way: out(0.5, -30), go: () => 0.13 },
      { cars: ["loco-blue", "wagon-blue"], way: out(5.5, -30), go: () => 0.13 },
      {
        cars: ["loco-red", "tender-red"],
        way: [...out(10.5, -30)].reverse(),
        go: (t) => 0.5 + 0.36 * smooth(0.04, 0.8, t),
        say: "ROAD 3 IS FREE",
      },
    ],
  },
  {
    eye: [-3.5, 5.6, 26],
    scan: (t) => 0.42 * smooth(0.2, 0.45, t) * (1 - smooth(0.75, 0.95, t)),
    from: [-6, 3],
    runners: [
      { cars: EXPRESS, way: line(-40, 40, 0), go: (t) => 0.3 + t * 0.62 },
      { cars: ["loco-blue", "van-cream", "van-yellow"], way: line(32, -36, 4.2), go: (t) => 0.14 + t * 0.7 },
    ],
  },
  {
    eye: [-2.4, 8.4, 24],
    scan: () => 1,
    from: [0, 4],
    path: true,
    runners: [
      {
        cars: ["loco-red", "tender-red", "van-cream", "reel-green"],
        way: out(5.5, -34),
        go: (t) => 0.06 + 0.9 * smooth(0, 1.1, t),
        say: "18:42 AWAY ON TIME",
      },
      { cars: ["loco-blue"], way: out(0.5, -30), go: () => 0.13 },
    ],
  },
];

/** The floor photograph: its middle, and how much of the yard it shows. */
const GROUND = { x: 0, y: 5, span: 48 };
const CARS = ["loco-red", "tender-red", "van-cream", "wagon-blue", "reel-green", "van-yellow"];
/** Where one car ends and the next begins in the scan, behind the engine. */
const ENDS = [20, -2.5, -6, -9.95, -14, -18.1, -40];
const OFFSETS = [0, -4.2, -7.95, -12, -16.05, -20.1];

const load = async (name: string) => {
  const image = new Image();
  image.src = href(`/img/${name}.webp`);
  await image.decode();
  return image;
};
const sheet = (width: number, height: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return [canvas, canvas.getContext("2d")!] as const;
};

export async function board(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const pen = canvas.getContext("2d");
  if (!pen) return null;
  const [floor, wires, ...cars] = await Promise.all([
    load("ground"),
    fetch(href("/scan/wires.bin"), { signal }).then((answer) => answer.arrayBuffer()),
    ...[...CARS, "loco-blue"].map((name) => load(`car-${name}`)),
  ]);
  if (signal.aborted) return null;

  // The scan flattened: one sheet for the yard, one for each car.
  const PX = 38;
  const [yard, yardPen] = sheet(GROUND.span * PX, GROUND.span * PX);
  const drawn = CARS.map(() => sheet(640, 256));
  yardPen.setTransform(PX, 0, 0, -PX, yard.width / 2 - GROUND.x * PX, yard.height / 2 + GROUND.y * PX);
  for (const [, p] of drawn) p.setTransform(100, 0, 0, -100, 320, 128);
  for (const p of [yardPen, ...drawn.map((d) => d[1])]) {
    p.lineWidth = p === yardPen ? 1 / PX : 0.014;
    p.strokeStyle = p === yardPen ? "rgb(150 178 255 / 0.75)" : "rgb(190 212 255 / 0.95)";
    p.beginPath();
  }
  const s = new Int16Array(wires);
  for (let i = 0; i < s.length; i += 8) {
    const [x0, y0, kind, x1, y1] = [s[i] / 400, s[i + 1] / 400, s[i + 3], s[i + 4] / 400, s[i + 5] / 400];
    if (kind === 2 || Math.hypot(x1 - x0, y1 - y0) < 0.01) continue;
    const car = kind ? ENDS.findIndex((end, k) => (x0 + x1) / 2 < end && (x0 + x1) / 2 >= ENDS[k + 1]) : -1;
    const p = kind ? drawn[car]?.[1] : yardPen;
    if (!p) continue;
    const dx = kind ? OFFSETS[car] : 0;
    p.moveTo(x0 - dx, y0);
    p.lineTo(x1 - dx, y1);
  }
  for (const p of [yardPen, ...drawn.map((d) => d[1])]) p.stroke();
  const photos = new Map([...CARS, "loco-blue"].map((name, i) => [name, cars[i]]));
  const outlines = new Map(CARS.map((name, i) => [name, drawn[i][0]]));
  outlines.set("loco-blue", drawn[0][0]);
  const shades = new Map(
    [...photos].map(([name, image]) => {
      const [c, p] = sheet(160, 64);
      p.drawImage(image, 0, 0, 160, 64);
      p.globalCompositeOperation = "source-in";
      p.fillStyle = "#140a18";
      p.fillRect(0, 0, 160, 64);
      return [name, c];
    }),
  );

  const [dark, darkPen] = sheet(1, 1);
  const [shade, shadePen] = sheet(1, 1);
  const measured = new Map<Way, number[]>();
  const place = (way: Way, d: number): [number, number, number] => {
    let ends = measured.get(way);
    if (!ends) {
      ends = [0];
      for (let i = 1; i < way.length; i++)
        ends.push(ends[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]));
      measured.set(way, ends);
    }
    let i = 1;
    while (i < way.length - 1 && ends[i] < d) i++;
    const k = (d - ends[i - 1]) / (ends[i] - ends[i - 1]);
    const [a, b] = [way[i - 1], way[i]];
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[1] - a[1], b[0] - a[0])];
  };

  let now = 0;
  let since = 0;
  let before = 0;
  let turn = 1;
  let frame = 0;
  let last = 0;
  let clock = 0;
  let seen = false;

  function draw(time: number) {
    frame = 0;
    if (!seen || document.hidden || signal.aborted) return;
    frame = requestAnimationFrame(draw);
    clock += Math.min(0.1, Math.max(0, (time - last) / 1000));
    last = time;
    const k = Math.min(devicePixelRatio, 1.5);
    const [w, h] = [Math.round(canvas.clientWidth * k), Math.round(canvas.clientHeight * k)];
    if (!w || !h) return;
    for (const c of [canvas, dark])
      if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h });
    const [sw, sh] = [w >> 2, h >> 2];
    if (shade.width !== sw || shade.height !== sh) Object.assign(shade, { width: sw, height: sh });

    turn = Math.min(1, turn + 1 / 55);
    const step = STEPS[now];
    const e = smooth(0, 1, turn);
    const eye = step.eye.map((v, i) => STEPS[before].eye[i] + (v - STEPS[before].eye[i]) * e);
    const t = ((clock - since) / CYCLE) % 1;
    const zoom = Math.max(w / eye[2], h / 27);
    const view = (p: CanvasRenderingContext2D, scale = 1) =>
      p.setTransform(
        zoom * scale,
        0,
        0,
        -zoom * scale,
        (w / 2 - eye[0] * zoom) * scale,
        (h / 2 + eye[1] * zoom) * scale,
      );
    const laid = (p: CanvasRenderingContext2D, image: CanvasImageSource) => {
      const { x, y, span } = GROUND;
      p.save();
      p.translate(x, y);
      p.scale(1, -1);
      p.drawImage(image, -span / 2, -span / 2, span, span);
      p.restore();
    };
    const put = (p: CanvasRenderingContext2D, from: Map<string, CanvasImageSource>, dx = 0, dy = 0) => {
      for (const { cars: list, way, go } of step.runners) {
        const long = place(way, 0) && measured.get(way)!.at(-1)!;
        let d = go(t) * long;
        list.forEach((name, i) => {
          if (i) d -= SPACE[name.split("-")[0]] / 2 + SPACE[list[i - 1].split("-")[0]] / 2;
          const image = from.get(name);
          if (d < 0 || d > long || !image) return;
          const [x, y, a] = place(way, d);
          p.save();
          p.translate(x + dx, y + dy);
          p.rotate(a);
          p.scale(1, -1);
          p.drawImage(image, -3.2, -1.28, 6.4, 2.56);
          p.restore();
        });
      }
    };

    const open = turn < 1 && now !== before ? e : 1;
    const part = step.scan(t) * open + STEPS[before].scan(0.7) * (1 - open);
    const radius = part * Math.hypot(eye[2], 27) * 0.95;
    if (part < 0.999) {
      view(pen!);
      laid(pen!, floor);
      shadePen.setTransform(1, 0, 0, 1, 0, 0);
      shadePen.clearRect(0, 0, sw, sh);
      view(shadePen, 0.25);
      for (let i = 0; i < 12; i++) put(shadePen, shades, -0.37 * i, -0.33 * i);
      pen!.setTransform(1, 0, 0, 1, 0, 0);
      pen!.globalAlpha = 0.5;
      pen!.drawImage(shade, 0, 0, w, h);
      pen!.globalAlpha = 1;
      view(pen!);
      put(pen!, photos);
    }
    if (part > 0.001) {
      darkPen.setTransform(1, 0, 0, 1, 0, 0);
      darkPen.fillStyle = "#04060d";
      darkPen.fillRect(0, 0, w, h);
      view(darkPen);
      laid(darkPen, yard);
      if (step.path)
        for (const { way, say } of step.runners.slice(0, 1)) {
          darkPen.beginPath();
          for (const [x, y] of way) darkPen.lineTo(x, y);
          darkPen.strokeStyle = "#d4ff3a";
          darkPen.lineWidth = say ? 1.6 / zoom : 0;
          darkPen.stroke();
        }
      put(darkPen, outlines);
      pen!.setTransform(1, 0, 0, 1, 0, 0);
      pen!.save();
      if (part < 0.999) {
        const [x, y] = [w / 2 + (step.from[0] - eye[0]) * zoom, h / 2 - (step.from[1] - eye[1]) * zoom];
        pen!.beginPath();
        pen!.arc(x, y, radius * zoom, 0, Math.PI * 2);
        pen!.clip();
        pen!.drawImage(dark, 0, 0);
        pen!.restore();
        pen!.save();
        // The front of the scan is a belt of dots.
        pen!.fillStyle = "#eaf4ff";
        const gap = 11 * k;
        const r = radius * zoom;
        for (let gx = x % gap; gx < w; gx += gap)
          for (let gy = y % gap; gy < h; gy += gap) {
            const off = Math.abs(Math.hypot(gx - x, gy - y) - r) / (90 * k);
            if (off > 1) continue;
            const size = 2.6 * k * (1 - off);
            pen!.fillRect(gx - size / 2, gy - size / 2, size, size);
          }
      } else pen!.drawImage(dark, 0, 0);
      pen!.restore();
    }

    // What the office says about it.
    pen!.setTransform(1, 0, 0, 1, 0, 0);
    pen!.font = `500 ${11 * k}px "Martian Mono Variable", monospace`;
    pen!.textBaseline = "middle";
    for (const { way, go, say } of step.runners) {
      if (!say || turn < 1) continue;
      const [x, y] = place(way, go(t) * measured.get(way)!.at(-1)!);
      const [px, py] = [w / 2 + (x - eye[0]) * zoom, h / 2 - (y - eye[1]) * zoom];
      const wide = pen!.measureText(say).width + 24 * k;
      const left = Math.min(w - wide - 16 * k, Math.max(48 * k, px - wide / 2));
      const top = Math.min(h - 60 * k, py + 62 * k);
      if (px < 0 || px > w || py < 0 || py > h) continue;
      pen!.strokeStyle = pen!.fillStyle = "#d4ff3a";
      pen!.lineWidth = k;
      pen!.beginPath();
      pen!.arc(px, py, 7 * k, 0, 7);
      pen!.moveTo(px, py + 7 * k);
      pen!.lineTo(px, top);
      pen!.stroke();
      pen!.fillStyle = "rgb(8 12 26 / 0.86)";
      pen!.fillRect(left, top, wide, 28 * k);
      pen!.fillStyle = "#d4ff3a";
      pen!.fillText(say, left + 12 * k, top + 14.5 * k);
    }
  }

  const wake = () => {
    if (!frame && seen) frame = requestAnimationFrame(draw);
  };
  const watch = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    if (seen) wake();
  });
  watch.observe(canvas);
  document.addEventListener("visibilitychange", wake);
  return {
    stop: () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      document.removeEventListener("visibilitychange", wake);
      for (const c of [canvas, yard, dark, shade, ...outlines.values()]) c.width = c.height = 0;
    },
    show: (step: number) => {
      if (step === now) return;
      before = now;
      now = step;
      since = clock;
      turn = 0;
      wake();
    },
  };
}
