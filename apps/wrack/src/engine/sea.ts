// Draws the beach and the water on it with WebGL2. Knows places in px on the beach and nothing about scroll or the DOM.
//
// Four passes: what the sand remembers (a coarse map of the whole beach) → what lies on it (letters, things) → the shape
// that makes, with its shadows → the picture, seen through the water.
import { createStage, SCREEN_VERTEX, type Program } from "./gl2-stage";
import { FEATURE, MEMORY, NOISE, PICTURE, QUAD_VERTEX, RELIEF } from "./glsl";

export type Box = { x: number; y: number; w: number; h: number };
export type Letter = Box & {
  turn: number;
  scale: number;
  cut: [number, number, number, number];
  depth: number;
};
export type Placed = { box: Box; turn: number; rise: number; colour: WebGLTexture; shape: WebGLTexture };
export type Stroke = { x0: number; y0: number; x1: number; y1: number; press: number };
export type Ring = { x: number; y: number; age: number; strength: number };

export type Frame = {
  time: number;
  dt: number;
  cam: number;
  line: number;
  silt: number;
  letters: Letter[];
  calm: Box[];
  things: Placed[];
  strokes: Stroke[];
  rings: Ring[];
  /** The two sheets of text in view: where each begins, how strongly it shows. */
  ink: [Sheet, Sheet];
  sheetHeight: number;
};
export type Sheet = { texture: WebGLTexture | null; top: number; strength: number };
export type Sea = NonNullable<ReturnType<typeof createSea>>;

const SLOPE = 0.16;
/** How far a strong wave runs up the sand, in px. */
export const reach = (height: number) => Math.min(58, height * 0.062);
const colour = (name: string) => {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255) as [number, number, number];
};

export function createSea(host: HTMLElement, width: number, height: number, onLost: () => void) {
  const stage = createStage(
    host,
    width,
    height,
    { antialias: false, alpha: false, powerPreference: "high-performance" },
    onLost,
  );
  if (!stage) return null;
  const { gl } = stage;
  const fail = () => (stage.destroy(), null);
  if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float"))
    return fail();

  const noise = stage.program(SCREEN_VERTEX, NOISE);
  const memory = stage.program(SCREEN_VERTEX, MEMORY);
  const feature = stage.program(QUAD_VERTEX, FEATURE);
  const relief = stage.program(SCREEN_VERTEX, RELIEF);
  const picture = stage.program(SCREEN_VERTEX, PICTURE);
  if (!noise || !memory || !feature || !relief || !picture) return fail();

  const made = new Set<WebGLTexture>();
  const parameters = (wrap: number, mips: boolean) => {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  };
  /** A drawing surface that can hold heights below zero. */
  const surface = (w: number, h: number, wrap: number = gl.CLAMP_TO_EDGE) => {
    const texture = gl.createTexture()!;
    const framebuffer = gl.createFramebuffer()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    parameters(wrap, false);
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return {
      texture,
      framebuffer,
      w,
      h,
      free: () => (gl.deleteTexture(texture), gl.deleteFramebuffer(framebuffer)),
    };
  };
  type Surface = ReturnType<typeof surface>;

  const quad = gl.createVertexArray();
  gl.bindVertexArray(quad);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  const into = (target: Surface | null, w: number, h: number) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target?.framebuffer ?? null);
    gl.viewport(0, 0, w, h);
  };
  const bind = (program: Program, name: string, unit: number, texture: WebGLTexture) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(program.at(name), unit);
  };

  const blank = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, blank);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  parameters(gl.CLAMP_TO_EDGE, false);

  const grains = surface(512, 512, gl.REPEAT);
  into(grains, 512, 512);
  gl.useProgram(noise.program);
  stage.fullscreen();
  gl.bindTexture(gl.TEXTURE_2D, grains.texture);
  gl.generateMipmap(gl.TEXTURE_2D);
  parameters(gl.REPEAT, true);

  let memories: [Surface, Surface] | null = null;
  let features: Surface | null = null;
  let shape: Surface | null = null;
  let beach = 0;
  let texel = 2;
  /** The relief is soft by nature: one pixel of it to one CSS pixel is enough, a little more on small screens. */
  let coarse = 1;

  const layout = (w: number, h: number, beachHeight: number) => {
    stage.resize(w, h);
    for (const old of [memories?.[0], memories?.[1], features, shape]) old?.free();
    beach = beachHeight;
    texel = Math.max(2, beach / 2600);
    coarse = w < 700 ? Math.min(1.5, stage.ratio) : 1;
    const mw = Math.ceil(w / texel);
    const mh = Math.ceil(beach / texel);
    memories = [surface(mw, mh), surface(mw, mh)];
    features = surface(Math.round(w * coarse), Math.round(h * coarse));
    shape = surface(Math.round(w * coarse), Math.round(h * coarse));
  };

  const common = (program: Program, frame: Frame) => {
    gl.useProgram(program.program);
    gl.uniform2f(program.at("uSize"), stage.width, stage.height);
    gl.uniform1f(program.at("uCam"), frame.cam);
    gl.uniform1f(program.at("uBeach"), beach);
    gl.uniform1f(program.at("uSlope"), SLOPE);
  };
  const waves = (program: Program, frame: Frame) => {
    gl.uniform1f(program.at("uTime"), frame.time);
    gl.uniform1f(program.at("uLine"), frame.line);
    gl.uniform1f(program.at("uReach"), reach(stage.height));
    bind(program, "uNoise", 0, grains.texture);
  };

  let paint: Record<string, [number, number, number]> | null = null;

  const draw = (frame: Frame) => {
    if (!memories || !features || !shape) return;
    paint ??= {
      uDry: colour("--sand"),
      uWet: colour("--sand-wet"),
      uDeep: colour("--deep"),
      uShallow: colour("--shallow"),
      uFoam: colour("--foam"),
      uInk: colour("--ink"),
      uSky: colour("--sky"),
    };

    // What the sand remembers. Only the part of the beach near the window goes on.
    const [before, after] = memories;
    into(after, after.w, after.h);
    common(memory, frame);
    waves(memory, frame);
    bind(memory, "uBefore", 1, before.texture);
    gl.uniform1f(memory.at("uTexel"), texel);
    gl.uniform1f(memory.at("uDt"), frame.dt);
    const strokes = frame.strokes.slice(0, 12);
    gl.uniform1i(memory.at("uStrokes"), strokes.length);
    if (strokes.length) {
      gl.uniform4fv(
        memory.at("uStroke"),
        strokes.flatMap((s) => [s.x0, s.y0, s.x1, s.y1]),
      );
      gl.uniform1fv(
        memory.at("uPress"),
        strokes.map((s) => s.press),
      );
    }
    stage.fullscreen();
    memories = [after, before];

    // Letters, things, calm places.
    into(features, features.w, features.h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.MAX);
    common(feature, frame);
    gl.bindVertexArray(quad);
    const place = (box: Box, turn: number) => {
      const far = Math.max(box.w, box.h);
      if (box.y + far < frame.cam || box.y - far > frame.cam + stage.height) return false;
      gl.uniform4f(feature.at("uBox"), box.x, box.y, box.w / 2, box.h / 2);
      gl.uniform1f(feature.at("uTurn"), turn);
      return true;
    };
    gl.uniform1i(feature.at("uKind"), 2);
    bind(feature, "uMap", 1, blank);
    bind(feature, "uNoise", 0, grains.texture);
    for (const box of frame.calm) place(box, 0) && gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.uniform1i(feature.at("uKind"), 0);
    if (letters) bind(feature, "uMap", 1, letters);
    for (const letter of frame.letters) {
      if (!place(letter, letter.turn)) continue;
      gl.uniform4f(feature.at("uCut"), ...letter.cut);
      gl.uniform1f(feature.at("uScale"), letter.scale);
      gl.uniform1f(feature.at("uDepth"), letter.depth);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.uniform1i(feature.at("uKind"), 1);
    gl.uniform4f(feature.at("uCut"), 0, 0, 1, 1);
    for (const thing of frame.things) {
      if (!place(thing.box, thing.turn)) continue;
      bind(feature, "uMap", 1, thing.shape);
      gl.uniform1f(feature.at("uRise"), thing.rise);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disable(gl.BLEND);
    gl.blendEquation(gl.FUNC_ADD);

    // The shape of it all, and its shadows.
    into(shape, shape.w, shape.h);
    common(relief, frame);
    bind(relief, "uNoise", 0, grains.texture);
    bind(relief, "uFeatures", 1, features.texture);
    bind(relief, "uMemory", 2, after.texture);
    gl.uniform1f(relief.at("uRatio"), coarse);
    stage.fullscreen();

    // The picture.
    into(null, stage.canvas.width, stage.canvas.height);
    common(picture, frame);
    waves(picture, frame);
    for (const name in paint) gl.uniform3f(picture.at(name), ...paint[name]!);
    bind(picture, "uRelief", 1, shape.texture);
    bind(picture, "uFeatures", 2, features.texture);
    bind(picture, "uMemory", 3, after.texture);
    const [a, b] = frame.ink;
    bind(picture, "uInkA", 4, a.texture ?? blank);
    bind(picture, "uInkB", 5, b.texture ?? blank);
    gl.uniform4f(
      picture.at("uInkBox"),
      a.top,
      a.top + frame.sheetHeight,
      a.texture ? a.strength : 0,
      b.texture ? b.strength : 0,
    );
    bind(picture, "uStaff", 6, staff?.texture ?? blank);
    gl.uniform4f(picture.at("uStaffBox"), staff?.x ?? -99, staff?.w ?? 1, 0, beach);
    const seen = frame.things.filter(
      ({ box }) => box.y + box.h > frame.cam && box.y - box.h < frame.cam + stage.height,
    );
    for (const [n, name] of (["A", "B"] as const).entries()) {
      const thing = seen[n];
      bind(picture, `uThing${name}`, 7 + n, thing?.colour ?? blank);
      const box = thing?.box ?? { x: 0, y: 0, w: 0, h: 0 };
      gl.uniform4f(picture.at(`uBox${name}`), box.x, box.y, box.w / 2, box.h / 2);
    }
    gl.uniform2f(picture.at("uTurns"), seen[0]?.turn ?? 0, seen[1]?.turn ?? 0);
    const rings = Array.from({ length: 4 }, (_, n) => frame.rings[n]);
    gl.uniform4fv(
      picture.at("uRing"),
      rings.flatMap((r) => (r ? [r.x, r.y, r.age, r.strength] : [0, 0, 9, 0])),
    );
    gl.uniform1f(picture.at("uRatio"), stage.ratio);
    gl.uniform1f(picture.at("uSilt"), frame.silt);
    stage.fullscreen();
  };

  let letters: WebGLTexture | null = null;
  let staff: { texture: WebGLTexture; x: number; w: number } | null = null;

  /** One channel for lettering, four for pictures. Rows run down, as places on the beach do. */
  const upload = (source: TexImageSource, channels: 1 | 4, mips = true) => {
    const texture = gl.createTexture()!;
    made.add(texture);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    if (channels === 1) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, source);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    parameters(gl.CLAMP_TO_EDGE, mips);
    return texture;
  };

  return {
    ratio: stage.ratio,
    layout,
    draw,
    upload,
    drop: (texture: WebGLTexture | null) => {
      if (!texture) return;
      made.delete(texture);
      gl.deleteTexture(texture);
    },
    setLetters: (texture: WebGLTexture) => void (letters = texture),
    setStaff: (texture: WebGLTexture, x: number, w: number) => void (staff = { texture, x, w }),
    destroy: stage.destroy,
  };
}
