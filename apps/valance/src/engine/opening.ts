import { href } from "@/lib/base-path";
import { film, FILM } from "./film";
import {
  DOT_FRAGMENT,
  DOT_VERTEX,
  FILM_FRAGMENT,
  GRID_FRAGMENT,
  STEAM_FRAGMENT,
  STEAM_VERTEX,
  WIRE_FRAGMENT,
  WIRE_VERTEX,
} from "./glsl";
import { createStage, type Program, SCREEN_VERTEX } from "./gl2-stage";

// The opening. A film rendered in Blender, and over it the same things as wires and dots, drawn live with the
// film's own camera (scan/flight.json). When the film has gone dark the camera flies on through the wires.

type Pose = [number, number, number, number, number, number, number, number]; // eye, aim, angle of view, engine
type Flight = { film: number; wide: Pose[]; tall: Pose[] };

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ramp = (x: number, a: number, b: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const STEPS = 240;
/** Shares of the scroll: the film ends at the first, the flight at the second. */
const FILM_END = 0.52;
const FLIGHT_END = 0.8;

const get = async <T>(name: string, how: "arrayBuffer" | "json", signal: AbortSignal) => {
  const answer = await fetch(href(`/scan/${name}`), { signal });
  if (!answer.ok) throw new Error(name);
  return (await answer[how]()) as T;
};

function look([ex, ey, ez, tx, ty, tz]: number[]) {
  const f = [tx - ex, ty - ey, tz - ez];
  const l = Math.hypot(...f);
  const [fx, fy, fz] = f.map((x) => x / l);
  const h = Math.hypot(fx, fy);
  const [rx, ry] = [fy / h, -fx / h];
  const [ux, uy, uz] = [ry * fz, -rx * fz, rx * fy - ry * fx];
  // Columns. The third row is the distance in front of the camera, so nothing has to be negated later.
  return [
    [rx, ux, fx, 0],
    [ry, uy, fy, 0],
    [0, uz, fz, 0],
    [-(rx * ex + ry * ey), -(ux * ex + uy * ey + uz * ez), -(fx * ex + fy * ey + fz * ez), 1],
  ].flat();
}

export async function opening(host: HTMLElement, told: (part: number) => void, signal: AbortSignal) {
  let [width, height] = [host.clientWidth, host.clientHeight];
  const tall = width / height < 0.85;
  const [flight, wires, dots] = await Promise.all([
    get<Flight>("flight.json", "json", signal),
    get<ArrayBuffer>("wires.bin", "arrayBuffer", signal),
    get<ArrayBuffer>("points.bin", "arrayBuffer", signal),
  ]);
  const stage = createStage(host, width, height, { antialias: false, alpha: false }, tall ? 2 : 1.5);
  if (!stage) return null;
  const { gl, ratio } = stage;
  const made = [
    stage.program(SCREEN_VERTEX, FILM_FRAGMENT),
    stage.program(WIRE_VERTEX, WIRE_FRAGMENT),
    stage.program(DOT_VERTEX, DOT_FRAGMENT),
    stage.program(STEAM_VERTEX, STEAM_FRAGMENT),
    stage.program(SCREEN_VERTEX, GRID_FRAGMENT),
  ];
  if (made.includes(null)) {
    stage.destroy();
    return null;
  }
  const [filmed, wire, dot, steam, grid] = made as Program[];
  const path = tall ? flight.tall : flight.wide;

  // Motes hang in the air along the whole way.
  const motes = new Int16Array(1100 * 4).map((_, i) => {
    const r = Math.random();
    return [(r * 110 - 62) * 400, (r * 34 - 22) * 400, r * 9 * 400, 3][i % 4];
  });
  for (let i = 0; i < motes.length; i += 4) motes[i] = Math.max(-32767, Math.min(32767, motes[i]));
  const air = new Int16Array(dots.byteLength / 2 + motes.length);
  air.set(new Int16Array(dots));
  air.set(motes, dots.byteLength / 2);

  const wireShape = gl.createVertexArray();
  gl.bindVertexArray(wireShape);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, wires, gl.STATIC_DRAW);
  for (const i of [0, 1]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.SHORT, false, 16, i * 8);
    gl.vertexAttribDivisor(i, 1);
  }
  const dotShape = gl.createVertexArray();
  gl.bindVertexArray(dotShape);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, air, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.SHORT, false, 0, 0);
  const bare = gl.createVertexArray();

  stage.texture(0);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([20, 14, 26]));
  gl.disable(gl.DEPTH_TEST);

  let target = 0;
  let at = -1;
  let seen = true;
  let frame = 0;
  let uploaded = -1;
  let last = 0;
  let clock = 0;
  const pointer = [-9999, -9999];
  const size = [tall ? 720 : 1440, tall ? 1280 : 900];
  const reel = film(tall, () => wake(), signal);

  function draw(now: number) {
    frame = 0;
    if (!seen || document.hidden) return;
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    clock += dt;
    if (at < 0) at = target;
    at += (target - at) * (1 - Math.exp(-dt * 11));
    if (Math.abs(target - at) < 0.0002) at = target;

    const [w, h] = [stage!.canvas.width, stage!.canvas.height];
    const step =
      at < FILM_END
        ? (at / FILM_END) * (FILM - 1)
        : FILM - 1 + ((at - FILM_END) / (FLIGHT_END - FILM_END)) * (STEPS - FILM);
    const light = 1 - ramp(at, 0.42, FILM_END);
    let shown = Math.min(STEPS - 1, step);
    if (light > 0) {
      const picture = reel.at(Math.min(FILM - 1, Math.round(step)));
      if (picture) {
        // The wires must lie on the picture that is there, not on the one that is wanted.
        shown = picture.index;
        if (uploaded !== picture.index) {
          uploaded = picture.index;
          gl.activeTexture(gl.TEXTURE0);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture.image);
        }
      }
    }
    const [i, part] = [Math.floor(shown), shown % 1];
    const pose = path[i].map((v, k) => v + ((path[i + 1] ?? path[i])[k] - v) * part);
    const [aspect, own] = [w / h, size[0] / size[1]];
    const grow = Math.max(aspect / own, 1); // the picture covers the window
    const fy = grow / Math.tan(pose[6] / 2);

    gl.viewport(0, 0, w, h);
    gl.disable(gl.BLEND);
    gl.clearColor(0.012, 0.016, 0.035, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (light > 0) {
      gl.useProgram(filmed.program);
      gl.uniform2f(filmed.at("uSize"), w, h);
      gl.uniform2f(filmed.at("uCover"), Math.min(1, aspect / own), Math.min(1, own / aspect));
      gl.uniform1f(filmed.at("uLight"), light);
      stage!.fullscreen();
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);

    const wiresLeft = 1 - ramp(at, 0.74, 0.82);
    const reach = ramp(at, 0.27, 0.56) * 62;
    if (wiresLeft > 0) {
      const eye = Math.hypot(pose[0] - pose[7], pose[1], pose[2] - 1.2);
      const view = look(pose);
      for (const [one, shape] of [
        [wire, wireShape],
        [dot, dotShape],
      ] as const) {
        gl.useProgram(one.program);
        gl.uniformMatrix4fv(one.at("uView"), false, view);
        gl.uniform4f(
          one.at("uLens"),
          fy / aspect,
          fy,
          Math.max(4.5, eye),
          11 * ratio * ramp(at, 0.5, 0.7) + 2,
        );
        gl.uniform2f(one.at("uSize"), w, h);
        gl.uniform3f(one.at("uTrain"), pose[7], 0, 1.2);
        gl.uniform1f(one.at("uReach"), reach);
        gl.uniform1f(one.at("uLate"), wiresLeft);
        gl.uniform1f(one.at("uRatio"), ratio);
        gl.bindVertexArray(shape);
        if (one === wire) {
          if (reach > 0) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, wires.byteLength / 16);
        } else {
          gl.uniform1f(one.at("uTime"), clock);
          gl.uniform1f(one.at("uWarm"), light);
          gl.drawArrays(gl.POINTS, 0, air.length / 4);
        }
      }
    }

    const cell = Math.round((tall ? 78 : 96) * ratio);
    const smoke = ramp(at, 0.72, 0.8) * (1 - ramp(at, 0.95, 1) * 0.8);
    if (smoke > 0) {
      gl.useProgram(steam.program);
      gl.uniform2f(steam.at("uSize"), w, h);
      gl.uniform1f(steam.at("uTime"), clock);
      gl.uniform1f(steam.at("uSettle"), ramp(at, 0.8, 0.95));
      gl.uniform1f(steam.at("uShow"), smoke);
      gl.uniform1f(steam.at("uCell"), cell);
      gl.bindVertexArray(bare);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 96, tall ? 16 : 26);
      gl.useProgram(grid.program);
      gl.uniform2f(grid.at("uSize"), w, h);
      gl.uniform2f(grid.at("uPointer"), pointer[0] * ratio, h - pointer[1] * ratio);
      gl.uniform1f(grid.at("uTime"), clock);
      gl.uniform1f(grid.at("uShow"), ramp(at, 0.82, 0.96));
      gl.uniform1f(grid.at("uCell"), cell);
      gl.uniform1f(grid.at("uRatio"), ratio);
      stage!.fullscreen();
    }
    // Dust never lies still, so the opening is drawn as long as it is on screen.
    wake();
  }
  function wake() {
    if (!frame && seen && !signal.aborted) frame = requestAnimationFrame(draw);
  }

  const watch = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    if (seen) wake();
  });
  watch.observe(host);
  const fit = new ResizeObserver(() => {
    if (host.clientWidth === width && host.clientHeight === height) return;
    [width, height] = [host.clientWidth, host.clientHeight];
    stage.resize(width, height);
  });
  fit.observe(host);
  const move = (event: PointerEvent) => {
    const box = host.getBoundingClientRect();
    pointer[0] = event.clientX - box.left;
    pointer[1] = event.clientY - box.top;
  };
  const back = () => wake();
  addEventListener("pointermove", move, { passive: true });
  document.addEventListener("visibilitychange", back);

  const stop = () => {
    cancelAnimationFrame(frame);
    watch.disconnect();
    fit.disconnect();
    removeEventListener("pointermove", move);
    document.removeEventListener("visibilitychange", back);
    reel.close();
    stage.destroy();
  };
  await reel.first(told);
  if (signal.aborted) {
    stop();
    return null;
  }
  return {
    stop,
    /** 0..1 over the pinned stretch. */
    seek: (p: number) => {
      target = p;
      wake();
    },
  };
}
