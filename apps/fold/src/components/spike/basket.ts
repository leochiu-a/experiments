// The wastepaper basket on the spiked page (bundle `Mr`, 9367–10186): a wire basket under the press
// room's lamp, the pages of this edition screwed up into balls in it, drawn in WebGL. A ball can be
// picked up and thrown; a tap lifts it to the reader and smooths it out to be read, and a tap on
// the floor (or "Screw it up again") screws it up and throws it back. The last copy thrown at the
// end of the roll arrives held up to the reader, is screwed up and lands with the rest.

import {
  add,
  blendTurn,
  clamp,
  cross,
  dot,
  length,
  mix,
  normalize,
  scale,
  smooth,
  sub,
  turnFromAxes,
  viewMatrix,
  type Quat,
  type Vec3,
} from "@/components/stone/maths";
import { SCREEN_VERTEX } from "@/components/stone/shaders";
import { basketMesh, FLOOR, sheetMesh, type Mesh } from "./meshes";
import { printPage, type PrintedPage } from "./print";
import { BASKET_FRAGMENT, BASKET_LENS, BASKET_VERTEX } from "./shaders";
import { BALL, BASKET, FOV, GRAVITY, REACH, ROOM, SHEET } from "./sizes";

export type SpikedEntry = PrintedPage & { href: string };

export type BasketOptions = {
  /** The `[data-spike]` section, laid out as the stage (`data-live`). The scene is drawn inside it. */
  stage: HTMLElement;
  pages: SpikedEntry[];
  /** The last copy thrown from the end roll: its print, and its box relative to the stage. */
  arriving?: { print: HTMLCanvasElement; box: { left: number; top: number; width: number; height: number } };
  /** A ball has been smoothed out and is being read, or put back (null). */
  onRead(entry: SpikedEntry | null): void;
  /** The reader tapped the sheet being read: follow it. */
  onFollow(): void;
};

export type BasketScene = {
  /** Screw the page being read up again and throw it back in the basket. */
  putBack(): void;
  destroy(): void;
};

type Mode = "free" | "held" | "rising" | "read" | "closing" | "waiting";

type Ball = {
  page: SpikedEntry;
  place: Vec3;
  speed: Vec3;
  turn: Quat;
  spin: Vec3;
  /** 0 screwed up, 1 smoothed out. */
  open: number;
  mode: Mode;
  thrown: boolean;
  touching: boolean;
  seed: number;
  print: WebGLTexture | null;
  /** When the ball's present motion began, on the scene's clock. */
  since: number;
  /** A ball lifted out of the basket goes up over its rim first. */
  via: Vec3 | null;
  /** A sheet that is not the usual size (the last copy): how much wider and taller. */
  shape: [number, number];
};

type View = { eye: Vec3; target: Vec3 };
type Hold = { x: number; y: number; startX: number; startY: number; at: number; depth: number };

const PITCH = (21 * Math.PI) / 180;
const STEP = 1 / 180;
const LIFT_TIME = 1.05;
const INTRO_TIME = 2.3;
const LANDED: Vec3[] = [
  [-0.27, BALL, 0.07],
  [0.25, BALL, 0.17],
];

const normalizeQuat = (q: Quat): Quat => {
  const size = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / size, q[1] / size, q[2] / size, q[3] / size];
};

/** A turn spun on by `spin` (radians a second about each axis) for `dt` seconds. */
function spun(q: Quat, [x, y, z]: Vec3, dt: number): Quat {
  return normalizeQuat([
    q[0] + 0.5 * dt * (x * q[3] + y * q[2] - z * q[1]),
    q[1] + 0.5 * dt * (y * q[3] + z * q[0] - x * q[2]),
    q[2] + 0.5 * dt * (z * q[3] + x * q[1] - y * q[0]),
    q[3] + 0.5 * dt * (-x * q[0] - y * q[1] - z * q[2]),
  ]);
}

function axes({ eye, target }: View) {
  const back = normalize(sub(eye, target));
  const right = normalize(cross([0, 1, 0], back));
  return { back, right, up: cross(back, right) };
}

/** Builds the basket in the stage, or returns null where WebGL2 can't draw it. */
export function buildBasket({ stage, pages, arriving, onRead, onFollow }: BasketOptions): BasketScene | null {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
    preserveDrawingBuffer: true,
  });
  if (!gl) return null;
  canvas.className = "spike__scene";
  canvas.setAttribute("role", "img");
  canvas.setAttribute(
    "aria-label",
    "A wire wastepaper basket under a lamp. The pages of this edition are in it, screwed up into balls.",
  );

  // Programs.
  const program = (vertex: string, fragment: string) => {
    const built = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        console.warn("The basket could not be built.", gl.getShaderInfoLog(shader));
      gl.attachShader(built, shader);
    }
    gl.linkProgram(built);
    if (!gl.getProgramParameter(built, gl.LINK_STATUS)) {
      console.warn("The basket could not be built.", gl.getProgramInfoLog(built));
      return null;
    }
    const places = new Map<string, WebGLUniformLocation | null>();
    return {
      program: built,
      at(name: string) {
        if (!places.has(name)) places.set(name, gl.getUniformLocation(built, name));
        return places.get(name) ?? null;
      },
    };
  };
  const room = program(BASKET_VERTEX, BASKET_FRAGMENT);
  const lens = program(SCREEN_VERTEX, BASKET_LENS);
  if (!room || !lens) return null;

  const upload = ({ data, index }: Mesh) => {
    const array = gl.createVertexArray();
    gl.bindVertexArray(array);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    for (const [name, size, offset] of [
      ["aPosition", 3, 0],
      ["aNormal", 3, 12],
      ["aUV", 2, 24],
    ] as const) {
      const at = gl.getAttribLocation(room.program, name);
      if (at < 0) continue;
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, 32, offset);
    }
    if (index) {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    }
    return { array, count: index ? index.length : data.length / 8 };
  };
  const floor = upload(FLOOR);
  const basket = upload(basketMesh());
  const sheet = upload(sheetMesh());
  const screen = gl.createVertexArray();
  gl.bindVertexArray(screen);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(lens.program, "aCorner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  // The scene is drawn multisampled, then resolved into a texture the lens reads.
  const sceneTexture = gl.createTexture();
  const colourBuffer = gl.createRenderbuffer();
  const depthBuffer = gl.createRenderbuffer();
  const drawn = gl.createFramebuffer();
  const resolved = gl.createFramebuffer();
  let width = 1;
  let height = 1;
  let ratio = 1;
  const size = () => {
    const box = stage.getBoundingClientRect();
    width = Math.max(1, Math.round(box.width));
    height = Math.max(1, Math.round(box.height));
    ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, sceneTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    gl.bindRenderbuffer(gl.RENDERBUFFER, colourBuffer);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA8, canvas.width, canvas.height);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depthBuffer);
    gl.renderbufferStorageMultisample(
      gl.RENDERBUFFER,
      samples,
      gl.DEPTH_COMPONENT24,
      canvas.width,
      canvas.height,
    );
    gl.bindFramebuffer(gl.FRAMEBUFFER, drawn);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, colourBuffer);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthBuffer);
    gl.bindFramebuffer(gl.FRAMEBUFFER, resolved);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sceneTexture, 0);
  };
  size();
  gl.bindFramebuffer(gl.FRAMEBUFFER, drawn);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return null;

  // What each ball has printed on it, set in the headline face.
  const banner = stage.querySelector(".banner");
  const face = (banner && getComputedStyle(banner).fontFamily) || "Georgia, serif";
  const anisotropy = gl.getExtension("EXT_texture_filter_anisotropic");
  const printOn = (ball: Ball) => {
    gl.activeTexture(gl.TEXTURE0);
    ball.print ??= gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, ball.print);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      arriving && ball.page.lost ? arriving.print : printPage(ball.page, face),
    );
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (anisotropy)
      gl.texParameterf(
        gl.TEXTURE_2D,
        anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(8, gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
      );
  };

  // The same throw of the dice every time.
  let dice = 20261115;
  const random = () => {
    dice = (dice * 16807) % 2147483647;
    return dice / 2147483647;
  };
  const randomTurn = (): Quat =>
    normalizeQuat([random() - 0.5, random() - 0.5, random() - 0.5, random() - 0.5]);

  // The balls: two landed on the floor beside the basket, the rest dropped in from above.
  const balls: Ball[] = pages.slice(0, 8).map((page, n) => ({
    page,
    place:
      !page.lost && n >= pages.length - 1 - LANDED.length && n < pages.length - 1
        ? [...LANDED[pages.length - 2 - n]]
        : [(random() - 0.5) * 0.08, 0.3 + n * 0.17, (random() - 0.5) * 0.08],
    speed: [0, 0, 0],
    turn: randomTurn(),
    spin: [0, 0, 0],
    open: 0,
    mode: "free",
    thrown: false,
    touching: false,
    seed: n * 1.618 + 0.37,
    print: null,
    since: 0,
    via: null,
    shape: [1, 1],
  }));
  balls.forEach(printOn);
  let live = true;
  document.fonts.ready.then(() => live && balls.forEach(printOn));

  // The floor is the page's own paper; by night the lamp is what lights it.
  const swatch = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  let ground: Vec3 = [0.93, 0.92, 0.89];
  let night = 0;
  const readPaper = () => {
    swatch.fillStyle = "#eeeae3";
    swatch.fillStyle = getComputedStyle(stage).getPropertyValue("--paper").trim() || "#eeeae3";
    swatch.fillRect(0, 0, 1, 1);
    const [r, g, b] = swatch.getImageData(0, 0, 1, 1).data;
    ground = [r / 255, g / 255, b / 255];
    night = +(r + g + b < 384);
  };
  readPaper();

  // The camera, framed to the stage, and the walls of the room the stage leaves the balls.
  let wall = ROOM.side;
  let distance = 1.3;
  let spread = 0.4;
  let lift = 0;
  const frame = (): View => {
    const aspect = width / height;
    const away = clamp(0.4 / (Math.tan(FOV / 2) * aspect), 1.3, 2.5);
    wall = clamp(Math.tan(FOV / 2) * aspect * away - BALL * 1.15, 0.3, 0.62);
    distance = away;
    spread = Math.tan(FOV / 2) * aspect;
    // The picture is lifted clear of the headline over it.
    const head = stage.querySelector<HTMLElement>(".spike__head");
    lift =
      -(head ? clamp((head.offsetTop + head.offsetHeight) / height, 0, 0.5) : 0) * (aspect < 1 ? 0.94 : 0.5);
    const target: Vec3 = [0, BASKET.tall * 0.52, 0];
    return { eye: add(target, [0, away * Math.sin(PITCH), away * Math.cos(PITCH)]), target };
  };
  let home = frame();
  let view = home;

  /** Where a sheet is held up to be read: square to the camera, as big as the stage allows. */
  const readingPose = (seen: View) => {
    const { back, right, up } = axes(seen);
    const aspect = width / height;
    const margin = aspect < 1 ? 0.8 : 0.36 / aspect + 0.18;
    const fitWide = SHEET.wide / (margin * 2 * Math.tan(FOV / 2) * aspect);
    const fitTall = SHEET.tall / (1.2 * Math.tan(FOV / 2));
    let away = Math.max(fitWide, fitTall);
    const at = (d: number) =>
      add(add(seen.eye, scale(back, -d)), scale(up, d * Math.tan(FOV / 2) * (0.16 - lift)));
    const level = normalize([back[0], 0, back[2]]);
    // Nearer, if it can be, as long as it stays clear of the basket's rim.
    for (let i = 0; i < 40; i += 1) {
      const place = at(away);
      const low = add(
        place,
        scale(up, clamp((BASKET.tall - place[1]) / (up[1] || 1), -SHEET.tall / 2, SHEET.tall / 2)),
      );
      if (low[1] > BASKET.tall + 0.03 || dot(low, level) > BASKET.rim + 0.06) break;
      away -= 0.025;
    }
    return { place: at(away), turn: turnFromAxes(right, up, back) };
  };

  /** The speed to throw a ball from `place` so that it drops into the basket. */
  const throwIn = (place: Vec3): Vec3 => {
    const target: Vec3 = [(random() - 0.5) * 0.05, BASKET.tall + 0.16, (random() - 0.5) * 0.05];
    const time = 0.4 + 0.13 * length(sub(target, place));
    const speed = scale(sub(target, place), 1 / time);
    speed[1] += 0.5 * GRAVITY * time;
    return speed;
  };

  /** A ball meets a surface: it bounces (if hard enough), drags along it and rolls. */
  const bounce = (ball: Ball, normal: Vec3, restitution: number, friction: number, dt: number) => {
    const into = dot(ball.speed, normal);
    if (into < 0) {
      const back = into < -0.45 ? restitution : 0;
      ball.speed = sub(ball.speed, scale(normal, (1 + back) * into));
    }
    const along = sub(ball.speed, scale(normal, dot(ball.speed, normal)));
    ball.speed = sub(ball.speed, scale(along, Math.min(1, friction * dt)));
    const roll = scale(cross(normal, ball.speed), 1 / BALL);
    ball.spin = mix(ball.spin, roll, 0.25);
    ball.touching = true;
    ball.thrown = false;
  };

  /** One step of the physics: gravity, the floor, the walls, the basket's wire and each other. */
  const step = (dt: number, holdAt: Vec3 | null) => {
    const moving = balls.filter((ball) => ball.mode === "free" || ball.mode === "held");
    for (const ball of moving) {
      ball.touching = false;
      if (ball.mode === "held" && holdAt) {
        const pull = scale(sub(holdAt, ball.place), 20);
        const fast = length(pull);
        ball.speed = fast > 6 ? scale(pull, 6 / fast) : pull;
      } else {
        ball.speed[1] -= GRAVITY * dt;
        if (!ball.thrown) ball.speed = scale(ball.speed, 1 - 0.5 * dt);
      }
      ball.place = add(ball.place, scale(ball.speed, dt));
      ball.turn = spun(ball.turn, ball.spin, dt);
      ball.spin = scale(ball.spin, 1 - 0.6 * dt);
    }
    for (let pass = 0; pass < 3; pass += 1) {
      for (const ball of moving) {
        const p = ball.place;
        if (p[1] < BALL) {
          p[1] = BALL;
          bounce(ball, [0, 1, 0], 0.34, 5.5, dt);
        }
        const side = clamp(spread * (distance - p[2] * 0.93) - BALL * 1.15, BALL * 2, wall);
        if (Math.abs(p[0]) > side) {
          p[0] = Math.sign(p[0]) * side;
          bounce(ball, [-Math.sign(p[0]), 0, 0], 0.4, 2, dt);
        }
        if (p[2] < ROOM.back) {
          p[2] = ROOM.back;
          bounce(ball, [0, 0, 1], 0.4, 2, dt);
        } else if (p[2] > ROOM.front) {
          p[2] = ROOM.front;
          bounce(ball, [0, 0, -1], 0.4, 2, dt);
        }
        if (p[1] > 1.5) {
          p[1] = 1.5;
          if (ball.speed[1] > 0) ball.speed[1] = 0;
        }
        // The basket's side and its floor, as two lines in the plane through its axis.
        const out = Math.hypot(p[0], p[2]);
        const way = out > 1e-5 ? [p[0] / out, p[2] / out] : [1, 0];
        for (const [r0, y0, r1, y1] of [
          [BASKET.foot, BASKET.base, BASKET.rim, BASKET.tall],
          [0, BASKET.base, BASKET.foot, BASKET.base],
        ]) {
          const dr = r1 - r0;
          const dy = y1 - y0;
          const t = clamp(((out - r0) * dr + (ball.place[1] - y0) * dy) / (dr * dr + dy * dy));
          const fr = out - (r0 + dr * t);
          const fy = ball.place[1] - (y0 + dy * t);
          const gap = Math.hypot(fr, fy);
          if (gap >= BALL || gap < 1e-6) continue;
          const normal: Vec3 = [(fr / gap) * way[0], fy / gap, (fr / gap) * way[1]];
          ball.place = add(ball.place, scale(normal, BALL - gap));
          bounce(ball, normal, 0.28, 7, dt);
        }
      }
      for (let i = 0; i < moving.length; i += 1)
        for (let j = i + 1; j < moving.length; j += 1) {
          const a = moving[i];
          const b = moving[j];
          const apart = sub(b.place, a.place);
          const gap = length(apart);
          if (gap >= BALL * 2 || gap < 1e-6) continue;
          const normal = scale(apart, 1 / gap);
          const share = a.mode === "held" ? 0 : b.mode === "held" ? 1 : 0.5;
          a.place = sub(a.place, scale(normal, (BALL * 2 - gap) * share));
          b.place = add(b.place, scale(normal, (BALL * 2 - gap) * (1 - share)));
          const closing = dot(sub(b.speed, a.speed), normal);
          if (closing < 0) {
            const push = (-1.25 * closing) / 2;
            a.speed = sub(a.speed, scale(normal, push));
            b.speed = add(b.speed, scale(normal, push));
          }
          a.touching = b.touching = true;
          a.thrown = b.thrown = false;
        }
    }
    for (const ball of moving)
      if (ball.mode === "free" && ball.touching && length(ball.speed) < 0.05) {
        ball.speed = [0, 0, 0];
        ball.spin = [0, 0, 0];
      }
  };

  // The reader's hand.
  let held: Ball | null = null;
  let reading: Ball | null = null;
  let hold: Hold | null = null;
  let clock = 0;

  /** The ray from the eye through a point on the stage. */
  const ray = (x: number, y: number) => {
    const { back, right, up } = axes(view);
    const t = Math.tan(FOV / 2);
    const way = normalize(
      add(
        add(
          scale(right, ((x / width) * 2 - 1) * t * (width / height)),
          scale(up, (1 - (y / height) * 2 - lift) * t),
        ),
        scale(back, -1),
      ),
    );
    return { from: view.eye, way };
  };
  /** The free ball under a point on the stage, nearest first. */
  const ballAt = (x: number, y: number) => {
    const { from, way } = ray(x, y);
    let found: Ball | null = null;
    let nearest = Infinity;
    for (const ball of balls) {
      if (ball.mode !== "free") continue;
      const to = sub(ball.place, from);
      const along = dot(to, way);
      if (length(sub(to, scale(way, along))) < BALL * 1.45 && along < nearest) {
        nearest = along;
        found = ball;
      }
    }
    return found;
  };
  /** Whether a point on the stage is on the sheet being read. */
  const onSheet = (x: number, y: number) => {
    if (!reading) return false;
    const { from, way } = ray(x, y);
    const { back, right, up } = axes(view);
    const hit = sub(
      add(from, scale(way, dot(sub(reading.place, from), back) / dot(way, back))),
      reading.place,
    );
    return Math.abs(dot(hit, right)) < SHEET.wide / 2 && Math.abs(dot(hit, up)) < SHEET.tall / 2;
  };
  /** Where the held ball is pulled to: under the pointer, coming forward as it is raised. */
  const holdTarget = (): Vec3 | null => {
    if (!hold || !held) return null;
    const { from, way } = ray(hold.x, hold.y);
    if (Math.abs(way[2]) < 1e-4) return null;
    const raised = smooth(
      (add(from, scale(way, (hold.depth - from[2]) / way[2]))[1] - BASKET.tall * 0.7) / (BASKET.tall * 0.6),
    );
    const depth = hold.depth * (1 - raised);
    const at = add(from, scale(way, (depth - from[2]) / way[2]));
    return [clamp(at[0], -wall, wall), clamp(at[1], BALL, 1.4), depth];
  };

  const liftToRead = (ball: Ball) => {
    if (reading) putDown(reading);
    ball.via =
      Math.hypot(ball.place[0], ball.place[2]) < BASKET.rim && ball.place[1] < BASKET.tall + BALL
        ? [ball.place[0] * 0.4, BASKET.tall + 0.25, ball.place[2] * 0.4]
        : null;
    ball.mode = "rising";
    ball.since = clock;
    ball.speed = [0, 0, 0];
    ball.spin = [0, 0, 0];
    reading = ball;
    onRead(ball.page);
  };
  const putDown = (ball: Ball) => {
    if (ball.mode !== "rising" && ball.mode !== "read") return;
    ball.mode = "closing";
    ball.since = clock;
    if (reading === ball) reading = null;
    onRead(null);
  };

  const press = (x: number, y: number) => {
    if (intro) return false;
    if (reading) {
      hold = { x, y, startX: x, startY: y, at: performance.now(), depth: 0 };
      return true;
    }
    const ball = ballAt(x, y);
    if (!ball) return false;
    held = ball;
    ball.mode = "held";
    ball.thrown = false;
    hold = { x, y, startX: x, startY: y, at: performance.now(), depth: ball.place[2] };
    stage.setAttribute("data-holding", "");
    wake();
    return true;
  };
  const drag = (x: number, y: number) => {
    if (hold) {
      hold.x = x;
      hold.y = y;
    }
  };
  const release = () => {
    if (!hold) return;
    const tap =
      performance.now() - hold.at < 320 && Math.hypot(hold.x - hold.startX, hold.y - hold.startY) < 10;
    const ball = held;
    const { startX, startY } = hold;
    hold = null;
    held = null;
    stage.removeAttribute("data-holding");
    if (ball) {
      ball.mode = "free";
      if (tap) liftToRead(ball);
      else {
        const fast = length(ball.speed);
        if (fast > 4.2) ball.speed = scale(ball.speed, 4.2 / fast);
        ball.thrown = fast > 1;
        ball.spin = [(random() - 0.5) * 9, (random() - 0.5) * 9, (random() - 0.5) * 9];
      }
    } else if (reading && tap) {
      const ball = reading;
      if (ball.mode === "read" && onSheet(startX, startY)) onFollow();
      else putDown(ball);
    }
    wake();
  };

  const onStage = (event: { clientX: number; clientY: number }) => {
    const box = canvas.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top] as const;
  };
  const onTouchStart = (event: TouchEvent) => {
    if (event.touches.length > 1) return;
    const [x, y] = onStage(event.changedTouches[0]);
    if (press(x, y)) event.preventDefault();
  };
  const onTouchMove = (event: TouchEvent) => {
    if (!hold) return;
    const [x, y] = onStage(event.changedTouches[0]);
    drag(x, y);
    event.preventDefault();
  };
  const onMouseDown = (event: MouseEvent) => {
    const [x, y] = onStage(event);
    if (press(x, y)) event.preventDefault();
  };
  let pointer: [number, number] = [0, 0];
  let leaning: [number, number] = [0, 0];
  const onMouseMove = (event: MouseEvent) => {
    const [x, y] = onStage(event);
    if (hold) drag(x, y);
    else canvas.style.cursor = !intro && (reading || ballAt(x, y)) ? "pointer" : "";
    pointer = [clamp((x / width) * 2 - 1, -1, 1), clamp((y / height) * 2 - 1, -1, 1)];
    wake();
  };
  canvas.addEventListener("touchstart", onTouchStart, { passive: false });
  canvas.addEventListener("touchmove", onTouchMove, { passive: false });
  canvas.addEventListener("touchend", release);
  canvas.addEventListener("touchcancel", release);
  canvas.addEventListener("mousedown", onMouseDown);
  window.addEventListener("mousemove", onMouseMove);
  window.addEventListener("mouseup", release);

  // The last copy (or the way to the front) is first seen held up to be read; the camera then
  // draws back while it is screwed up and the rest fall in.
  const lastCopy = balls.find((ball) => ball.page.lost) ?? null;
  let intro = lastCopy !== null;
  const introView = (): View => {
    const { right } = axes(home);
    const away = length(sub(home.eye, home.target));
    const angle = (31 * Math.PI) / 180;
    const target = add(home.target, [0, 0.06, 0]);
    return {
      eye: add(
        add(target, [0, away * 0.94 * Math.sin(angle), away * 0.94 * Math.cos(angle)]),
        scale(right, 0.06),
      ),
      target,
    };
  };
  if (lastCopy) {
    const pose = readingPose(introView());
    lastCopy.mode = "read";
    lastCopy.open = 1;
    lastCopy.place = pose.place;
    lastCopy.turn = pose.turn;
    if (arriving) {
      // Exactly where the folded copy was on the screen when it was thrown, and as big.
      const seen = introView();
      const { back, right, up } = axes(seen);
      const away = dot(sub(seen.eye, pose.place), back);
      const half = Math.tan(FOV / 2) * away;
      const aspect = width / height;
      const { box } = arriving;
      const x = ((box.left + box.width / 2) / width) * 2 - 1;
      const y = 1 - ((box.top + box.height / 2) / height) * 2;
      lastCopy.place = add(
        add(add(seen.eye, scale(back, -away)), scale(right, half * aspect * x)),
        scale(up, half * (y - lift)),
      );
      lastCopy.shape = [
        ((box.width / width) * 2 * half * aspect) / SHEET.wide,
        ((box.height / height) * 2 * half) / SHEET.tall,
      ];
    }
  }
  let falling = 0;
  for (const ball of balls) {
    if (ball === lastCopy || ball.place[1] <= BALL * 1.01) continue;
    if (intro) {
      ball.mode = "waiting";
      ball.since = 0.8 + falling * 0.18;
      falling += 1;
    }
  }
  // Without an intro the basket is seen as it has settled.
  if (!intro) for (let i = 0; i < 900; i += 1) step(STEP, null);

  const holdFor = arriving ? 0.5 : 0.75;
  let frameId = 0;
  let last = 0;
  let owed = 0;
  let inView = true;
  let still = 0;
  const ballData = new Float32Array(32);

  const draw = (now: number) => {
    const { back } = axes(view);
    gl.bindFramebuffer(gl.FRAMEBUFFER, drawn);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(ground[0], ground[1], ground[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(room.program);
    const matrix = viewMatrix(view.eye, view.target, 0, FOV, width / height, 0.05, 30);
    for (let column = 0; column < 4; column += 1) matrix[column * 4 + 1] += lift * matrix[column * 4 + 3];
    gl.uniformMatrix4fv(room.at("uView"), false, matrix);
    gl.uniform3fv(room.at("uEye"), view.eye);
    gl.uniform3fv(room.at("uGround"), ground);
    gl.uniform1f(room.at("uNight"), night);
    gl.uniform2f(room.at("uSize"), canvas.width, canvas.height);
    const raised = balls.reduce(
      (most, ball) =>
        Math.max(
          most,
          ball.mode === "free" || ball.mode === "held" || ball.mode === "waiting" ? 0 : ball.open,
        ),
      0,
    );
    gl.uniform1f(room.at("uHeld"), raised);
    gl.uniform1f(room.at("uReach"), REACH);
    balls.forEach((ball, i) =>
      ballData.set(
        ball.mode === "waiting" ? [0, 60, 0, 0] : [ball.place[0], ball.place[1], ball.place[2], ball.open],
        i * 4,
      ),
    );
    gl.uniform4fv(room.at("uBalls[0]"), ballData);
    gl.uniform1i(room.at("uCount"), balls.length);
    gl.uniform1i(room.at("uPrint"), 0);
    gl.uniform1f(room.at("uOpen"), 0);
    gl.uniform1i(room.at("uSelf"), -1);
    gl.uniform1i(room.at("uKind"), 0);
    gl.bindVertexArray(floor.array);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.uniform1i(room.at("uKind"), 1);
    gl.bindVertexArray(basket.array);
    gl.drawElements(gl.TRIANGLES, basket.count, gl.UNSIGNED_SHORT, 0);
    gl.uniform1i(room.at("uKind"), 2);
    gl.bindVertexArray(sheet.array);
    gl.activeTexture(gl.TEXTURE0);
    balls.forEach((ball, i) => {
      if (ball.mode === "waiting") return;
      gl.bindTexture(gl.TEXTURE_2D, ball.print);
      gl.uniform3fv(room.at("uPlace"), ball.place);
      gl.uniform4fv(room.at("uTurn"), ball.turn);
      gl.uniform1f(room.at("uOpen"), ball.open);
      gl.uniform1f(room.at("uSeed"), ball.seed);
      gl.uniform2f(room.at("uShape"), ball.shape[0], ball.shape[1]);
      gl.uniform1i(room.at("uSelf"), i);
      gl.drawElements(gl.TRIANGLES, sheet.count, gl.UNSIGNED_SHORT, 0);
    });
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, drawn);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, resolved);
    gl.blitFramebuffer(
      0,
      0,
      canvas.width,
      canvas.height,
      0,
      0,
      canvas.width,
      canvas.height,
      gl.COLOR_BUFFER_BIT,
      gl.NEAREST,
    );

    // The lens: focus on the sheet being read, else on the basket.
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(lens.program);
    gl.bindVertexArray(screen);
    gl.uniform1i(lens.at("uScene"), 1);
    gl.uniform2f(lens.at("uSize"), canvas.width, canvas.height);
    const up = balls.find((ball) => ball.mode !== "free" && ball.mode !== "held" && ball.mode !== "waiting");
    const toSheet = up ? dot(sub(view.eye, up.place), back) : 0;
    const toBasket = length(sub(view.eye, [0, BASKET.tall * 0.6, 0]));
    gl.uniform1f(lens.at("uFocus"), (toBasket + (toSheet - toBasket) * smooth(raised * 1.4)) / REACH);
    gl.uniform1f(lens.at("uAperture"), (26 + 34 * raised) * ratio);
    gl.uniform1f(lens.at("uTime"), (now % 1000) * 0.37);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const tick = (now: number) => {
    frameId = 0;
    if (!live) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
    last = now;
    clock += dt;
    leaning = [leaning[0] + (pointer[0] - leaning[0]) * 0.06, leaning[1] + (pointer[1] - leaning[1]) * 0.06];
    // The camera breathes, and leans a little with the pointer.
    const { right } = axes(home);
    const sway = add(scale(right, leaning[0] * 0.05 + Math.sin(clock * 0.31) * 0.006), [
      0,
      -leaning[1] * 0.03 + Math.sin(clock * 0.23 + 1) * 0.004,
      0,
    ]);
    const swaying: View = { eye: add(home.eye, sway), target: home.target };
    if (intro && lastCopy) {
      const from = introView();
      const t = smooth((clock - holdFor * 0.5) / INTRO_TIME);
      const by = t * t * (3 - 2 * t);
      view = { eye: mix(from.eye, swaying.eye, by), target: mix(from.target, swaying.target, by) };
      if (lastCopy.mode === "read" && clock > holdFor) {
        lastCopy.mode = "closing";
        lastCopy.since = clock;
      }
      if (clock > holdFor * 0.5 + INTRO_TIME) {
        intro = false;
        stage.setAttribute("data-ready", "");
      }
    } else view = swaying;

    for (const ball of balls) {
      if (ball.mode === "waiting") {
        if (clock < ball.since) continue;
        ball.mode = "free";
        ball.place = [(random() - 0.5) * 0.07, 1.25, (random() - 0.5) * 0.07];
        ball.speed = [0, -1.6, 0];
        ball.spin = [(random() - 0.5) * 10, (random() - 0.5) * 10, (random() - 0.5) * 10];
      } else if (ball.mode === "rising") {
        const pose = readingPose(view);
        const t = (clock - ball.since) / (ball.via ? LIFT_TIME * 1.2 : LIFT_TIME);
        const toward = ball.via ? mix(ball.via, pose.place, smooth((t - 0.14) / 0.36)) : pose.place;
        ball.place = mix(ball.place, toward, 1 - 6e-4 ** dt);
        ball.turn = blendTurn(ball.turn, pose.turn, 1 - 4e-4 ** dt);
        const late = ball.via ? 0.42 : 0.22;
        ball.open = smooth((t - late) / (1 - late));
        if (t >= 1) {
          ball.mode = "read";
          ball.open = 1;
        }
      } else if (ball.mode === "read" && !(intro && ball === lastCopy)) {
        const pose = readingPose(view);
        ball.place = pose.place;
        ball.turn = pose.turn;
      } else if (ball.mode === "closing") {
        const t = (clock - ball.since) / 0.62;
        ball.open = 1 - smooth(t);
        ball.turn = spun(ball.turn, [1.2, 2.6, 0.7], dt * smooth(t));
        if (t >= 1) {
          ball.open = 0;
          ball.mode = "free";
          ball.speed = throwIn(ball.place);
          ball.spin = [(random() - 0.5) * 12, (random() - 0.5) * 12, (random() - 0.5) * 12];
          ball.thrown = true;
        }
      }
    }
    owed = Math.min(owed + dt, 0.06);
    const holdAt = holdTarget();
    while (owed >= STEP) {
      step(STEP, holdAt);
      owed -= STEP;
    }
    draw(now);
    // After four seconds with nothing moving, the scene stops drawing until something does.
    const busy =
      intro ||
      held !== null ||
      balls.some((ball) => ball.mode !== "free" && ball.mode !== "read") ||
      balls.some((ball) => ball.mode === "free" && length(ball.speed) > 0.001);
    still = busy ? 0 : still + dt;
    if (inView && still < 4) wake();
    else last = 0;
  };
  const wake = () => {
    if (still >= 4) still = 3;
    if (!frameId && live && inView) frameId = requestAnimationFrame(tick);
  };

  stage.prepend(canvas);
  const visible = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) wake();
  });
  visible.observe(stage);
  let measured = `${width}x${height}`;
  const resized = new ResizeObserver(() => {
    const box = stage.getBoundingClientRect();
    const now = `${Math.round(box.width)}x${Math.round(box.height)}`;
    if (now === measured || box.width < 2) return;
    measured = now;
    size();
    home = frame();
    still = 0;
    wake();
  });
  resized.observe(stage);
  if (!intro) stage.setAttribute("data-ready", "");
  const repaper = () => {
    readPaper();
    still = 0;
    wake();
  };
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  document.documentElement.addEventListener("fold:proof", repaper);
  scheme.addEventListener("change", repaper);
  wake();

  return {
    putBack() {
      if (reading) putDown(reading);
      wake();
    },
    destroy() {
      live = false;
      cancelAnimationFrame(frameId);
      visible.disconnect();
      resized.disconnect();
      document.documentElement.removeEventListener("fold:proof", repaper);
      scheme.removeEventListener("change", repaper);
      canvas.removeEventListener("touchstart", onTouchStart);
      canvas.removeEventListener("touchmove", onTouchMove);
      canvas.removeEventListener("touchend", release);
      canvas.removeEventListener("touchcancel", release);
      canvas.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", release);
      canvas.remove();
      stage.removeAttribute("data-ready");
      stage.removeAttribute("data-holding");
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
