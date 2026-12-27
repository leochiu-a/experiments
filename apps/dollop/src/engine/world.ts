import { href } from "@/lib/base-path";
import { clamp, dice, ease, lerp } from "@/lib/math";
import { createStage, type Program } from "./gl2-stage";
import { GROUND, HERBS, PICTURE, PUFF, PUFF_VERTEX, QUAD, SALT, SCREEN, SEA, SPROUT } from "./glsl";

export type Rgb = [number, number, number];
export type Box = [left: number, top: number, right: number, bottom: number];
export type Vessel = "boat" | "boat-top" | "pod-top" | "wafer-top";

export type Tone = { top: Rgb; bottom: Rgb; light: Rgb; shade: Rgb };

/** What one frame shows. engine/scenes.ts makes it from the scroll position; nothing here remembers the last one. */
export type Look = {
  /** Sky and steam above a line across the window, and below it. The line is soft and rides with the page. */
  tones: [above: Tone, below: Tone];
  line: number;
  /** The mountains: which one (0 to 3, or on the way), how far the reader has drawn back, how much colour they have. */
  range: { seen: number; at: number; back: number; colour: number; salt: number };
  /** Steam between two scenes. */
  steam: number;
  vessel?: { name: Vessel; seen: number; x: number; y: number; wide: number; turn: number; steam: boolean };
  sprout?: { seen: number; x: number; y: number; r: number; spin: number; tilt: number; night: number };
  sea?: { seen: number; deep: Rgb; shine: Rgb; travel: number; wake: number };
  herbs?: { seen: number; shift: number };
  /** White over everything, before and after a journey. */
  veil: number;
  clear: Box[];
};

const PEAKS = ["mash", "gravy", "greens", "pudding"] as const;
export const APART = 34;
const flat = (c: Rgb): Tone => ({ top: c, bottom: c, light: c, shade: c });
const VEIL = flat([0.965, 0.96, 0.95]);
const PUFFS = 96;
const LOOP = 120;
const STRIDE = 8;

type Hill = { picture: number; x: number; y: number; z: number; size: number; flip: boolean };
/** Each mountain has one far away on its left and one close by on its right. */
const HILLS: Hill[] = PEAKS.flatMap((_, i) => [
  { picture: i, x: i * APART, y: 0, z: 0, size: 32, flip: false },
  { picture: i, x: i * APART - 26, y: 2.6, z: -46, size: 30, flip: true },
  { picture: i, x: i * APART + 8.4, y: -4.6, z: 25, size: 17, flip: true },
]).sort((a, b) => a.z - b.z);

/** Null without WebGL2; the page then shows its own still pictures. */
export async function createWorld(
  host: HTMLElement,
  here: number,
  progress: (part: number) => void,
  lost: () => void,
) {
  const stage = createStage(host, lost);
  if (!stage) return null;
  const { gl } = stage;
  const small = innerWidth < 1000;
  const made = {
    ground: stage.program(SCREEN, GROUND),
    picture: stage.program(QUAD, PICTURE),
    puff: stage.program(PUFF_VERTEX, PUFF),
    sprout: stage.program(SCREEN, SPROUT),
    sea: stage.program(SCREEN, SEA),
    herbs: stage.program(SCREEN, HERBS),
    salt: stage.program(SCREEN, SALT),
  };
  if (Object.values(made).some((p) => !p)) {
    stage.destroy();
    return null;
  }
  const programs = made as Record<keyof typeof made, Program>;

  let gone = false;
  const fetched = async (name: string) => {
    const response = await fetch(href(`/img/${name}.webp`));
    if (!response.ok) throw new Error(`${name}: ${response.status}`);
    return createImageBitmap(await response.blob(), { premultiplyAlpha: "premultiply" });
  };
  const pictures = new Map<string, WebGLTexture>();
  const picture = async (name: string, wrap = false) => {
    const bitmap = await fetched(small ? `${name}-s` : name);
    if (gone) return;
    const texture = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    pictures.set(name, texture);
    bitmap.close();
  };
  const steam = async () => {
    const sheet = await fetched("steam");
    if (gone) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
    gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA, 512, 512, 6, 0, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    sheet.close();
  };
  // Only what the first view needs is waited for; the rest arrives while the reader looks at it.
  let come = 0;
  const step = () => progress(++come / 2);
  try {
    await Promise.all([steam().then(step), picture(PEAKS[here]).then(step)]);
  } catch {
    gone = true;
    stage.destroy();
    return null;
  }
  const later = async () => {
    const rest = here
      ? [["boat-top", "pod-top", "wafer-top"][here - 1], ...PEAKS, "boat", "sprout", "sprout-relief", "herbs"]
      : ["boat", "sprout", "sprout-relief", "herbs", ...PEAKS];
    for (const name of new Set([...rest, "boat-top", "pod-top", "wafer-top"]))
      if (!gone && !pictures.has(name)) await picture(name, name.startsWith("sprout"));
  };
  // A picture that never arrives is simply not drawn; its scene keeps its ground and its words.
  void later().catch(() => {});

  const quad = gl.createVertexArray();
  gl.bindVertexArray(quad);
  const corners = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const cloud = gl.createVertexArray();
  gl.bindVertexArray(cloud);
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const data = new Float32Array(PUFFS * STRIDE);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  for (const [at, offset] of [
    [1, 0],
    [2, 16],
  ]) {
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 4, gl.FLOAT, false, STRIDE * 4, offset);
    gl.vertexAttribDivisor(at, 1);
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const use = (program: Program) => {
    gl.useProgram(program.program);
    gl.uniform1i(program.at("uSteam"), 0);
    gl.uniform2f(program.at("uWindow"), stage.width, stage.height);
    return program.at;
  };
  const bind = (name: string, unit: number) => {
    const texture = pictures.get(name);
    if (!texture) return false;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    return true;
  };
  const fill = () => {
    gl.bindVertexArray(quad);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  // Puffs are collected and drawn in one call when a picture has to go between them.
  let count = 0;
  let tones: Look["tones"];
  let line = 0;
  const paint = (at: Program["at"]) => {
    for (const [i, side] of (["A", "B"] as const).entries())
      for (const part of ["top", "bottom", "light", "shade"] as const)
        gl.uniform3fv(at(`u${side}.${part}`), tones[i][part]);
    gl.uniform1f(at("uLine"), line);
  };
  const puff = (
    x: number,
    y: number,
    w: number,
    h: number,
    layer: number,
    alpha: number,
    turn: number,
    pale: number,
  ) => {
    if (alpha < 0.01 || count === PUFFS) return;
    if (x + w < 0 || x - w > stage.width || y + h < 0 || y - h > stage.height) return;
    data.set([x, y, w, h, layer, alpha, turn, pale], count++ * STRIDE);
  };
  const flush = () => {
    if (!count) return;
    const at = use(programs.puff);
    paint(at);
    gl.bindVertexArray(cloud);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * STRIDE);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    count = 0;
  };
  const keepClear = (at: Program["at"], look: Look) => {
    const boxes = new Float32Array(32).fill(-9999);
    look.clear.slice(0, 8).forEach((box, i) => boxes.set(box, i * 4));
    gl.uniform4fv(at("uClear"), boxes);
  };
  const show = (
    name: string,
    rect: [number, number, number, number],
    o: { alpha: number; haze?: number; colour?: number; foot?: number; flip?: boolean; turn?: number },
    look: Look,
    keep: number,
  ) => {
    if (o.alpha < 0.005 || !bind(name, 1)) return;
    flush();
    const at = use(programs.picture);
    gl.uniform1i(at("uPicture"), 1);
    gl.uniform4fv(at("uRect"), rect);
    gl.uniform1f(at("uTurn"), o.turn ?? 0);
    gl.uniform1f(at("uAlpha"), o.alpha);
    gl.uniform1f(at("uFlip"), o.flip ? 1 : 0);
    gl.uniform4f(at("uHaze"), ...look.tones[0].light, o.haze ?? 0);
    gl.uniform1f(at("uColour"), o.colour ?? 1);
    gl.uniform1f(at("uFoot"), o.foot ?? 9);
    gl.uniform1f(at("uKeep"), keep);
    keepClear(at, look);
    fill();
  };

  const range = (look: Look, time: number, pointer: [number, number]) => {
    const { width: W, height: H } = stage;
    const { seen, at, back, colour, salt } = look.range;
    const wide = clamp(W / H / 1.6);
    // At rest the mountain stands on the right, beside its name; on the way and from further off it is in the middle.
    const aside =
      lerp(8.6, 12, clamp(at)) * ease(0.55, 1, wide) * (1 - salt) * (1 - 0.75 * ease(0, 0.8, back));
    const cx = at * APART - aside + pointer[0] * 0.9;
    const cy = 9.2 + back * 9 - pointer[1] * 0.5;
    const cz = 60 + back * 78 - salt * 4;
    const to = (x: number, y: number, z: number): [number, number, number] => {
      const s = H / (Math.max(1, cz - z) * 0.6);
      return [W / 2 + (x - cx) * s, H / 2 - (y - cy) * s, s];
    };
    let next = 0;
    const hills = (until: number) => {
      for (; next < HILLS.length && HILLS[next].z <= until; next++) {
        const hill = HILLS[next];
        const [x, y, s] = to(hill.x, hill.y + hill.size * 0.246, hill.z);
        const w = hill.size * s;
        const h = w * (1300 / 1900);
        if (x + w / 2 < 0 || x - w / 2 > W || y - h / 2 > H) continue;
        const far = hill.z < -10;
        // At rest each page has its own mountain; its neighbours come up as the reader draws back or sets off.
        const own =
          1 - ease(0.3, 0.8, Math.abs(hill.picture - at)) * (1 - Math.max(salt, ease(0.05, 0.5, back)));
        const near = hill.z > 10 ? 1 - ease(0.15, 0.6, back) : 1;
        show(
          PEAKS[hill.picture],
          [x, y, w, h],
          {
            alpha: seen * near * own,
            haze: far ? 0.78 : ease(0.2, 1.6, back) * 0.6,
            colour: far ? 0 : colour,
            foot: 0.8,
            flip: hill.flip,
          },
          look,
          far ? 1 : 0.42,
        );
      }
    };
    const many = 74;
    for (let i = 0; i < many; i++) {
      const z = -62 + (i / many) * 100;
      hills(z);
      const low = i % 5 !== 0;
      const span = LOOP + Math.max(0, -z);
      const from = cx - span / 2;
      const x = from + ((((dice(i) * span + time * (0.25 + dice(i, 3) * 0.35) - from) % span) + span) % span);
      const rise = z < 8 ? 0 : (z - 8) * 0.24;
      const y = low
        ? -4.4 + dice(i, 1) * 7.2 - rise + (z < -10 ? 5 : 0)
        : 17 + dice(i, 1) * 17 + (z < 0 ? 0 : 12);
      const size = (low ? 19 : 27) * (0.75 + dice(i, 2) * 0.6);
      const [px, py, s] = to(x, y, z);
      // Steam in front of the summit side thins, so that the mountain is always there to be seen.
      const alpha = (low ? 0.94 : 0.4) * (z > 18 ? 0.75 : 1) * seen;
      const edge = ease(0, 0.12, (x - from) / span) * ease(0, 0.12, 1 - (x - from) / span);
      puff(
        px,
        py,
        size * 1.5 * s,
        size * s,
        i % 6,
        alpha * edge,
        dice(i, 4) * 0.7 - 0.35,
        low ? 0.25 + dice(i, 5) * 0.45 : 0.05,
      );
    }
    hills(999);
    flush();
  };

  /** Steam that is passed on the way down. `front` is the half that lies over a vessel. */
  const passing = (look: Look, scroll: number, time: number, front: boolean) => {
    const { width: W, height: H } = stage;
    const unit = Math.max(W * 0.62, H * 0.75);
    const most = small ? 16 : 24;
    for (let i = front ? 1 : 0; i < most; i += 2) {
      const deep = 0.35 + dice(i, 9) * 0.5 + (front ? 0.3 : 0);
      const size = unit * (0.75 + dice(i, 7) * 0.6);
      const span = H + size * 1.3;
      const y = ((((dice(i, 6) * span - scroll * deep) % span) + span) % span) - size * 0.65;
      const x = dice(i, 8) * W * 1.1 - W * 0.05 + Math.sin(time * 0.05 + i) * W * 0.03;
      const alpha = (front ? 0.24 : 0.9) * look.steam;
      puff(x, y, size * 1.6, size, i % 6, alpha, dice(i, 5) - 0.5, front ? 0.1 : 0.12);
    }
    flush();
  };

  return {
    stage,
    draw(look: Look, scroll: number, time: number, pointer: [number, number]) {
      gl.viewport(0, 0, stage.canvas.width, stage.canvas.height);
      ({ tones, line } = look);
      let at = use(programs.ground);
      paint(at);
      fill();
      if (look.range.seen > 0.004) range(look, time, pointer);
      if (look.range.salt > 0.01) {
        at = use(programs.salt);
        gl.uniform1f(at("uTime"), time);
        gl.uniform1f(at("uAmount"), look.range.salt * 0.85);
        gl.uniform1f(at("uShift"), look.range.at * APART * 22);
        fill();
      }
      if (look.steam > 0.004) passing(look, scroll, time, false);
      const { sea, vessel, sprout, herbs } = look;
      if (sea && sea.seen > 0.004) {
        at = use(programs.sea);
        keepClear(at, look);
        gl.uniform3fv(at("uDeep"), sea.deep);
        gl.uniform3fv(at("uShine"), sea.shine);
        gl.uniform1f(at("uTime"), time);
        gl.uniform1f(at("uTravel"), sea.travel);
        gl.uniform1f(at("uCome"), sea.seen);
        gl.uniform1f(at("uWake"), vessel ? sea.wake * vessel.seen : 0);
        gl.uniform4f(at("uHull"), vessel?.x ?? 0, vessel?.y ?? 0, vessel?.wide ?? 1, vessel?.turn ?? 0);
        fill();
      }
      if (vessel && vessel.seen > 0.004) {
        const tall = vessel.name === "boat" ? 1060 / 1600 : 0.5;
        if (!vessel.steam) {
          // Its shadow, a little away from the light.
          const shadow = flat((sea?.deep ?? [0, 0, 0]).map((part) => part * 0.45) as Rgb);
          tones = [shadow, shadow];
          puff(
            vessel.x + vessel.wide * 0.02,
            vessel.y + vessel.wide * 0.03,
            vessel.wide * 1.05,
            vessel.wide * 0.52,
            3,
            0.4 * vessel.seen,
            vessel.turn,
            0,
          );
          flush();
        }
        show(
          vessel.name,
          [vessel.x, vessel.y, vessel.wide, vessel.wide * tall],
          { alpha: vessel.seen, turn: vessel.turn },
          look,
          0,
        );
        if (vessel.steam) {
          // It is in it up to the foot, and leaves some behind.
          for (let i = 0; i < 7; i++) {
            const t = i / 6;
            puff(
              vessel.x + vessel.wide * (-0.42 + t * 1.1) + Math.sin(time * 0.3 + i * 2) * 8,
              vessel.y + vessel.wide * (0.235 + 0.03 * Math.sin(i * 2.4) - 0.05 * t),
              vessel.wide * (0.42 + t * 0.35),
              vessel.wide * (0.17 + t * 0.05),
              i % 6,
              0.72 * vessel.seen * (1 - t * 0.45),
              Math.sin(i * 1.7) * 0.2,
              0.55,
            );
          }
          flush();
        }
      }
      if (vessel?.steam) passing(look, scroll, time, true);
      if (sprout && sprout.seen > 0.004 && bind("sprout", 1) && bind("sprout-relief", 2)) {
        at = use(programs.sprout);
        gl.uniform1i(at("uMap"), 1);
        gl.uniform1i(at("uRelief"), 2);
        gl.uniform3f(at("uGlobe"), sprout.x, sprout.y, sprout.r);
        gl.uniform2f(at("uSpin"), sprout.spin, sprout.tilt);
        gl.uniform1f(at("uCome"), sprout.seen);
        gl.uniform1f(at("uNight"), sprout.night);
        gl.uniform1f(at("uTime"), time);
        fill();
      }
      if (herbs && herbs.seen > 0.004 && bind("herbs", 1)) {
        at = use(programs.herbs);
        gl.uniform1i(at("uPicture"), 1);
        gl.uniform1f(at("uTime"), time);
        gl.uniform1f(at("uCome"), herbs.seen);
        gl.uniform1f(at("uShift"), herbs.shift);
        gl.uniform2f(at("uPointer"), ...pointer);
        fill();
      }
      if (look.veil > 0.004) {
        at = use(programs.ground);
        gl.blendColor(0, 0, 0, look.veil);
        gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
        tones = [VEIL, VEIL];
        paint(at);
        fill();
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      }
    },
    resize: stage.resize,
    destroy() {
      gone = true;
      stage.destroy();
    },
  };
}
export type World = NonNullable<Awaited<ReturnType<typeof createWorld>>>;
