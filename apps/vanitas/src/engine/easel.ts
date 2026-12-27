import { href } from "@/lib/base-path";
import { PAINTINGS, SCENES, type LayerSpec, type SceneSpec } from "@/lib/scenes";
import { BLUR, BRIGHT, COMPOSE, DUST, DUST_VERTEX, FINISH, LAYER, QUAD, SCREEN, SHAPE } from "./glsl";
import { BALL_FRAMES, displayOf } from "./props";

// The one canvas behind the page. draw() is told what the reader should see now and keeps nothing between frames but
// textures: which two pictures, how far one has passed into the other, where the sheets of paper lie.

export type View = {
  /** Which pictures, and how far through its own chapter each of them is (0..1). */
  old: number;
  oldAt: number;
  fresh: number;
  freshAt: number;
  pass: number;
  burst: boolean;
  /** Top and bottom of up to two sheets of paper, css pixels. */
  sheets: [number, number, number, number];
  pointer: { x: number; y: number };
  time: number;
  /** The opening: how far the yo-yo has gone, and how close the camera still stands. */
  yoyo: number;
  arrival: number;
  /** Scroll speed, for flames and swings. */
  draught: number;
  /** The last picture's secret: how far the pen has drawn, and whether the pointer is on the headphones. */
  pen: number;
  hover: number;
  /** The watch has been taken off its table (engine/works.ts). */
  out: number;
};

type Program = { program: WebGLProgram; at: (name: string) => WebGLUniformLocation | null };
type Target = { frame: WebGLFramebuffer; texture: WebGLTexture; w: number; h: number };
type Skin = Map<string, WebGLTexture>;
export type Easel = ReturnType<typeof createEasel>;

const PAPER = [0.871, 0.859, 0.816] as const;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function createEasel(host: HTMLElement, onLost: () => void) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const found = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
  });
  if (!found) return null;
  const gl = found;
  const deep = Boolean(
    gl.getExtension("EXT_color_buffer_half_float") ?? gl.getExtension("EXT_color_buffer_float"),
  );
  gl.getExtension("OES_texture_float_linear");

  function program(vertex: string, fragment: string): Program | null {
    const p = gl.createProgram();
    for (const [kind, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const s = gl.createShader(kind);
      if (!s) return null;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        if (!gl.isContextLost()) console.warn(gl.getShaderInfoLog(s));
        return null;
      }
      gl.attachShader(p, s);
      gl.deleteShader(s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const known = new Map<string, WebGLUniformLocation | null>();
    return {
      program: p,
      at: (name) => {
        if (!known.has(name)) known.set(name, gl.getUniformLocation(p, name));
        return known.get(name) ?? null;
      },
    };
  }

  const made = {
    layer: program(QUAD, LAYER),
    shape: program(QUAD, SHAPE),
    dust: program(DUST_VERTEX, DUST),
    compose: program(SCREEN, COMPOSE),
    bright: program(SCREEN, BRIGHT),
    blur: program(SCREEN, BLUR),
    finish: program(SCREEN, FINISH),
  };
  if (Object.values(made).some((p) => !p)) return null;
  const P = made as { [K in keyof typeof made]: Program };
  host.append(canvas);
  canvas.addEventListener("webglcontextlost", lost);
  function lost(e: Event) {
    e.preventDefault();
    onLost();
  }

  const array = (data: number[], size: number) => {
    const a = gl.createVertexArray();
    gl.bindVertexArray(a);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, size, gl.FLOAT, false, 0, 0);
    return a;
  };
  const triangle = array([-1, -1, 3, -1, -1, 3], 2);
  const quad = array([0, 0, 1, 0, 0, 1, 1, 1], 2);
  const GRAINS = 90;
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dust = array(Array.from({ length: GRAINS * 4 }, random), 4);

  const cloth = tiles(random);
  const noise = (() => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, NOISE, NOISE, 0, gl.RGBA, gl.UNSIGNED_BYTE, cloth);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    return t;
  })();

  // ---------------------------------------------------------------- pictures
  const skins: (Skin | undefined)[] = SCENES.map(() => undefined);
  const loading = new Map<number, Promise<void>>();
  let small = false;

  async function picture(url: string, onBytes?: (n: number) => void) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(url);
    const blob = await r.blob();
    onBytes?.(blob.size);
    return createImageBitmap(blob, { premultiplyAlpha: "premultiply" });
  }

  function upload(image: TexImageSource, old?: WebGLTexture, mips = true) {
    const t = old ?? gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  let dead = false;
  // One picture to a frame: ten at once would stop the scroll for as long as ten take.
  let turn = Promise.resolve();
  const myTurn = () =>
    (turn = turn.then(
      () =>
        new Promise<void>((go) => {
          const late = setTimeout(go, 120);
          requestAnimationFrame(() => {
            clearTimeout(late);
            go();
          });
        }),
    ));
  /** Brings one picture into the GPU, layer by layer. `onStep` counts the layers that have come. */
  function hang(index: number, onStep?: (done: number, all: number) => void) {
    const spec = SCENES[index];
    if (!spec || skins[index]) return Promise.resolve();
    let run = loading.get(index);
    if (!run) {
      const skin: Skin = new Map();
      let done = 0;
      run = Promise.all(
        spec.layers.map(async (l) => {
          const file = l.act === "ball" ? "ball-roll" : l.name;
          try {
            const image = await picture(href(`/paint/${spec.id}/${file}${small ? "-s" : ""}.webp`));
            await myTurn();
            if (!dead) skin.set(l.name, upload(image));
            image.close();
          } catch {
            // A picture without one of its pieces is still a picture.
          }
          onStep?.(++done, spec.layers.length);
        }),
      ).then(() => {
        if (!dead && skin.size) skins[index] = skin;
      });
      run.finally(() => loading.delete(index));
      loading.set(index, run);
    }
    return run;
  }

  function takeDown(index: number) {
    skins[index]?.forEach((t) => gl.deleteTexture(t));
    skins[index] = undefined;
  }

  // ---------------------------------------------------------------- targets
  let width = 1;
  let height = 1;
  let ratio = 1;
  const targets: Record<string, Target> = {};
  function target(name: string, w: number, h: number, bright: boolean) {
    const old = targets[name];
    if (old && old.w === w && old.h === h) return old;
    if (old) {
      gl.deleteTexture(old.texture);
      gl.deleteFramebuffer(old.frame);
    }
    const texture = gl.createTexture();
    const frame = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    if (bright && deep) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ] as const)
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    return (targets[name] = { frame, texture, w, h });
  }

  function into(t: Target | null) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, t?.frame ?? null);
    gl.viewport(0, 0, t?.w ?? canvas.width, t?.h ?? canvas.height);
  }

  function resize(w: number, h: number, quality = 1) {
    width = w;
    height = h;
    ratio = Math.min(1.5, window.devicePixelRatio || 1) * quality;
    small = Math.max(w, h) * ratio < 1300;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }

  // ---------------------------------------------------------------- one picture
  const clock = document.createElement("canvas");
  let shown = "";
  let clockSkin: WebGLTexture | undefined;

  /** Where the camera stands: what one pixel of the picture is on screen, and which point lies in the middle. */
  function look(spec: SceneSpec, at: number, v: View) {
    const [W, H] = PAINTINGS[spec.id]!.size as [number, number];
    const tall = width / height < 0.85;
    const cover = Math.max(width / (W * 0.94), height / (H * 0.94));
    let zoom = (tall ? spec.zoom?.tall : spec.zoom?.wide) ?? 1;
    if (spec.id === "opening") zoom *= 1.05 + 0.5 * v.arrival;
    else zoom *= 1.07 - 0.07 * at;
    const s = cover * zoom;
    const f = tall ? spec.focus.tall : spec.focus.wide;
    const hw = width / 2 / s / W;
    const hh = height / 2 / s / H;
    const px = v.pointer.x * 0.006;
    const py = v.pointer.y * 0.006;
    const fx = clamp(f[0] + px, hw, 1 - hw) * W;
    const fy = clamp(f[1] + py + (at - 0.5) * 0.05, hh, 1 - hh) * H;
    return { W, H, s, fx, fy, tall };
  }
  type Look = ReturnType<typeof look>;

  /** The matrix from picture pixels to the screen for something at this depth, turned about a point and pushed. */
  function view(
    k: Look,
    v: View,
    at: number,
    depth: number,
    turn = 0,
    pivot: [number, number] = [0, 0],
    push: [number, number] = [0, 0],
  ) {
    const near = 1 + depth * 0.05 * (1 - at);
    const s = k.s * near;
    const dx = push[0] - v.pointer.x * depth * 20;
    const dy = push[1] - v.pointer.y * depth * 12 + (0.5 - at) * depth * 46;
    const c = Math.cos(turn);
    const n = Math.sin(turn);
    // p' = R(p - pivot) + pivot + push, then to the screen.
    const tx = pivot[0] - c * pivot[0] + n * pivot[1] + dx - k.fx;
    const ty = pivot[1] - n * pivot[0] - c * pivot[1] + dy - k.fy;
    const ax = (2 * s) / width;
    const ay = (-2 * s) / height;
    return [c * ax, n * ay, 0, -n * ax, c * ay, 0, tx * ax, ty * ay, 1];
  }

  function use(p: Program) {
    gl.useProgram(p.program);
    return p;
  }

  function stamp(
    p: Program,
    m: number[],
    at: [number, number],
    across: [number, number],
    down: [number, number],
  ) {
    gl.uniformMatrix3fv(p.at("uView"), false, m);
    gl.uniform2f(p.at("uAt"), ...at);
    gl.uniform2f(p.at("uAcross"), ...across);
    gl.uniform2f(p.at("uDown"), ...down);
    gl.bindVertexArray(quad);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  const flicker = (t: number) =>
    Math.sin(t * 9.1) * 0.3 + Math.sin(t * 13.7 + 1) * 0.25 + Math.sin(t * 4.3 + 2) * 0.45;

  /** Everything a layer does by itself, as a turn about a point and a push, in picture pixels. */
  function pose(spec: SceneSpec, l: LayerSpec, k: Look, at: number, v: View) {
    const marks = PAINTINGS[spec.id]!.marks;
    const mark = (name: string): [number, number] => [
      (marks[name]?.[0] ?? 0) * k.W,
      (marks[name]?.[1] ?? 0) * k.H,
    ];
    const push: [number, number] = [(k.tall ? (l.narrow ?? 0) : (l.wide ?? 0)) * k.W, 0];
    let turn = 0;
    let pivot: [number, number] = [0, 0];
    let frame = 0;
    if (l.swing) {
      pivot = mark(l.swing.from);
      turn =
        Math.sin(v.time * l.swing.pace + pivot[0]) * l.swing.by * (1 + v.draught * 2.4) +
        v.pointer.x * 0.008 * l.depth;
    }
    if (l.act === "snail") push[0] += ((v.time * 1.6) % 1500) * (k.tall ? 0.4 : 1);
    if (l.act === "pinwheel") {
      pivot = mark("hub");
      turn = -v.time * 0.9 - at * 26;
    }
    if (l.act === "ball") {
      // Rolls in from the left as the chapter arrives and settles where the painter saw it.
      const r = (mark("ball_edge")[0] - mark("ball")[0]) * 1;
      const go = 1 - clamp((at - 0.08) / 0.42);
      const way = -go * go * (k.tall ? 1400 : 1100);
      push[0] += way;
      frame = (((way / (Math.PI * 2 * r)) * BALL_FRAMES) % BALL_FRAMES) + BALL_FRAMES;
    }
    if (l.act === "yoyo") {
      pivot = mark("yoyo");
      const y = clamp(v.yoyo);
      const e = y * y * (3 - 2 * y);
      push[0] += (0.5 * k.W - pivot[0] - push[0]) * e;
      push[1] += (0.47 * k.H - pivot[1]) * e - Math.sin(Math.PI * y) * 620 - 40 * v.arrival;
      push[1] += Math.sin(v.time * 1.3) * 10 * (1 - y);
      turn = v.time * 0.5 + y * 19;
    }
    return { push, turn, pivot, frame, mark };
  }

  /** Where the yo-yo is, 0..1 from the lower left: the light opens there. */
  function spark(v: View): [number, number] {
    const spec = SCENES[0]!;
    const k = look(spec, v.oldAt, v);
    const l = spec.layers.at(-1)!;
    const p = pose(spec, l, k, v.oldAt, v);
    const m = view(k, v, v.oldAt, l.depth, 0, [0, 0], p.push);
    const x = m[0]! * p.pivot[0] + m[6]!;
    const y = m[4]! * p.pivot[1] + m[7]!;
    return [x * 0.5 + 0.5, y * 0.5 + 0.5];
  }

  function paint(index: number, at: number, v: View, only?: string) {
    const spec = SCENES[index];
    const skin = skins[index];
    if (!spec || !skin) return false;
    const k = look(spec, at, v);
    const painting = PAINTINGS[spec.id]!;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.activeTexture(gl.TEXTURE0);
    const breath = flicker(v.time);
    const hung = spec.layers.find((l) => l.act === "yoyo");
    for (const l of spec.layers) {
      if (only && l.name !== only) continue;
      const texture = skin.get(l.name);
      const piece = painting.layers[l.name];
      if (!texture || !piece) continue;
      const { push, turn, pivot, frame, mark } = pose(spec, l, k, at, v);
      const m = view(k, v, at, l.depth, turn, pivot, push);
      const box: [number, number, number, number] = [
        piece.x * k.W,
        piece.y * k.H,
        piece.w * k.W,
        piece.h * k.H,
      ];

      if (hung && l.name === "sill") {
        // The thread of the yo-yo goes up behind the fruit, or it would seem to hold the pear.
        const { push: q, pivot: o } = pose(spec, hung, k, at, v);
        const s = use(P.shape);
        gl.uniform1i(s.at("uKind"), 2);
        stamp(s, view(k, v, at, hung.depth, 0, [0, 0], q), [o[0] - 3.2, o[1] - 3200], [6.4, 0], [0, 3200]);
      }
      if (l.act === "ball") {
        const [x, y] = mark("ball");
        const r = mark("ball_edge")[0] - x;
        const s = use(P.shape);
        gl.uniform1i(s.at("uKind"), 1);
        gl.uniform1f(s.at("uForce"), 0.62);
        stamp(
          s,
          view(k, v, at, l.depth, 0, [0, 0], push),
          [x - r * 0.75, y + r * 0.62],
          [r * 2.5, r * 0.1],
          [0, r * 0.62],
        );
        const p = use(P.layer);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.uniform1i(p.at("uPicture"), 0);
        gl.uniform4f(
          p.at("uPart"),
          (Math.floor(frame) % 8) / 8,
          Math.floor((Math.floor(frame) % BALL_FRAMES) / 8) / 4,
          1 / 8,
          1 / 4,
        );
        gl.uniform4f(p.at("uLamp"), 0, 0, 1, 0);
        gl.uniform1f(p.at("uHalo"), 0);
        const e = r * 1.12;
        stamp(p, view(k, v, at, l.depth, 0, [0, 0], push), [x - e, y - e], [e * 2, 0], [0, e * 2]);
        continue;
      }
      const p = use(P.layer);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(p.at("uPicture"), 0);
      gl.uniform4f(p.at("uPart"), 0, 0, 1, 1);
      gl.uniform2f(p.at("uTexel"), 9 / box[2], 9 / box[3]);
      gl.uniform1f(p.at("uHalo"), l.act === "phones" ? v.hover : 0);
      gl.uniform1f(p.at("uGone"), l.name === "watch" ? v.out : 0);
      if (spec.id === "candle") {
        const f = mark("flame");
        gl.uniform4f(p.at("uLamp"), f[0], f[1], 900, 0.18 + breath * 0.13);
      } else gl.uniform4f(p.at("uLamp"), 0, 0, 1, 0);
      stamp(p, m, [box[0], box[1]], [box[2], 0], [0, box[3]]);

      if (spec.id === "candle" && l.name === "candle") {
        const f = mark("flame");
        const s = use(P.shape);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.uniform1i(s.at("uKind"), 0);
        gl.uniform1f(s.at("uTime"), v.time);
        gl.uniform1f(s.at("uForce"), clamp(v.draught * 1.6, -1, 1) + v.pointer.x * 0.15);
        stamp(s, m, [f[0] - 260, f[1] - 330], [520, 0], [0, 520]);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      }
      if (l.name === "digital") {
        const now = displayOf(clock, shown);
        if (now !== shown) {
          shown = now;
          clockSkin = upload(clock, clockSkin);
        }
        if (clockSkin) {
          const q = use(P.layer);
          gl.bindTexture(gl.TEXTURE_2D, clockSkin);
          const [a, b, d] = [mark("lcd_a"), mark("lcd_b"), mark("lcd_d")];
          stamp(q, m, a, [b[0] - a[0], b[1] - a[1]], [d[0] - a[0], d[1] - a[1]]);
        }
      }
    }
    if (!only) {
      const d = use(P.dust);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.uniform2f(d.at("uSize"), width, height);
      gl.uniform2f(d.at("uDrift"), -v.pointer.x * 0.02, -at * 0.5);
      gl.uniform1f(d.at("uTime"), v.time);
      gl.uniform1f(d.at("uRatio"), ratio);
      gl.uniform1f(d.at("uForce"), spec.dust * 0.55);
      gl.bindVertexArray(dust);
      gl.drawArrays(gl.POINTS, 0, GRAINS);
    }
    gl.disable(gl.BLEND);
    return true;
  }

  function screen(p: Program, pictures: Record<string, WebGLTexture>) {
    use(p);
    let unit = 0;
    for (const [name, texture] of Object.entries(pictures)) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(p.at(name), unit++);
    }
  }
  function fill() {
    gl.bindVertexArray(triangle);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function draw(v: View) {
    const w = canvas.width;
    const h = canvas.height;
    const covered = v.sheets[0] < -130 && v.sheets[1] > height + 130;
    const passing = v.pass > 0 && v.pass < 1;
    const a = target("old", w, h, false);
    // Out from under a sheet of paper a picture comes up from its own drawing: both sides are the same one.
    const two = passing && v.old !== v.fresh;
    const b = two ? target("new", w, h, false) : a;
    if (!covered) {
      into(a);
      gl.clearColor(0.03, 0.027, 0.026, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (v.pass < 1 && two) paint(v.old, v.oldAt, v);
      else paint(v.fresh, v.freshAt, v);
      if (two) {
        into(b);
        gl.clear(gl.COLOR_BUFFER_BIT);
        paint(v.fresh, v.freshAt, v);
      }
    }
    const bloom = passing || (v.pen > 0 && v.pen < 1);
    const sum = bloom ? target("sum", w, h, true) : null;
    into(sum);
    const c = P.compose;
    screen(c, { uOld: a.texture, uNew: b.texture, uNoise: noise });
    gl.uniform2f(c.at("uSize"), width, height);
    gl.uniform1f(c.at("uRatio"), ratio);
    gl.uniform1f(c.at("uTime"), v.time);
    gl.uniform1f(c.at("uPass"), passing ? v.pass : 0);
    gl.uniform3f(c.at("uBurst"), ...(v.burst ? spark(v) : ([0, 0] as [number, number])), v.burst ? 1 : 0);
    gl.uniform4f(c.at("uPaper"), ...v.sheets);
    gl.uniform3f(c.at("uPaperColour"), ...PAPER);
    const last = SCENES.length - 1;
    const hot = phones(v);
    const reach = v.pen * v.pen * 2.3;
    gl.uniform4f(c.at("uSketch"), hot[0], 1 - hot[1], reach, v.pen > 0 ? 1 : 0);
    const first = v.pass < 0.5 && v.old === 0;
    gl.uniform2f(c.at("uShade"), first ? 0.1 : 0.5, first ? 0.44 * (1 - v.arrival) : 0);
    fill();
    if (bloom && sum) {
      const nw = Math.max(1, w >> 2);
      const nh = Math.max(1, h >> 2);
      const fw = Math.max(1, w >> 4);
      const fh = Math.max(1, h >> 4);
      const pass = (p: Program, from: Target, to: Target, sx = 0, sy = 0) => {
        into(to);
        screen(p, { uFrom: from.texture });
        gl.uniform2f(p.at("uStep"), sx, sy);
        fill();
      };
      const n1 = target("n1", nw, nh, true);
      const n2 = target("n2", nw, nh, true);
      const f1 = target("f1", fw, fh, true);
      const f2 = target("f2", fw, fh, true);
      pass(P.bright, sum, n1);
      pass(P.blur, n1, n2, 1 / nw, 0);
      pass(P.blur, n2, n1, 0, 1 / nh);
      pass(P.blur, n1, f2, 1.6 / fw, 0);
      pass(P.blur, f2, f1, 0, 1.6 / fh);
      into(null);
      screen(P.finish, { uFrom: sum.texture, uNear: n1.texture, uFar: f1.texture });
      fill();
    }
    // What the pen leaves alone.
    if (v.pen > 0 && v.fresh === last) paint(last, v.freshAt, v, "phones");
  }

  /** The headphones on screen: middle, and half their size, all 0..1 from the top left. */
  function phones(v: View): [number, number, number, number] {
    const index = SCENES.length - 1;
    const spec = SCENES[index]!;
    const at = v.freshAt;
    const k = look(spec, at, v);
    const l = spec.layers.find((x) => x.act === "phones")!;
    const piece = PAINTINGS[spec.id]!.layers[l.name];
    if (!piece) return [0, 0, 0, 0];
    const m = view(k, v, at, l.depth);
    const x = m[0]! * (piece.x + piece.w / 2) * k.W + m[6]!;
    const y = m[4]! * (piece.y + piece.h / 2) * k.H + m[7]!;
    return [
      x * 0.5 + 0.5,
      0.5 - y * 0.5,
      Math.abs((m[0]! * piece.w * k.W) / 4),
      Math.abs((m[4]! * piece.h * k.H) / 4),
    ];
  }

  function destroy() {
    dead = true;
    canvas.removeEventListener("webglcontextlost", lost);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    canvas.width = canvas.height = 0;
    canvas.remove();
  }

  /** The same torn line as in the shader (glsl.ts, tear), so that the page knows on which side of it a word stands. */
  function tear(x: number, bottom: boolean) {
    const seed = bottom ? 0.63 : 0.13;
    const read = (u: number, v: number, channel: number) => {
      const wrap = (n: number) => ((Math.floor(n * NOISE) % NOISE) + NOISE) % NOISE;
      return cloth[(wrap(v) * NOISE + wrap(u)) * 4 + channel]! / 255 - 0.5;
    };
    return (
      read(x / 2100 + seed, seed * 1.7, 0) * 190 +
      read(x / 520 + seed * 3.1, seed + 0.37, 0) * 62 +
      read(x / 130, seed * 2.3 + 0.11, 1) * 17
    );
  }

  /** Compiles every program with one tiny draw each, so the first scroll does not wait for the driver. */
  function warm() {
    const t = target("warm", 4, 4, false);
    for (const unit of [0, 1, 2]) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, noise);
    }
    for (const p of Object.values(P)) {
      into(t);
      use(p);
      gl.bindVertexArray(p === P.layer || p === P.shape ? quad : p === P.dust ? dust : triangle);
      gl.drawArrays(p === P.dust ? gl.POINTS : gl.TRIANGLES, 0, 3);
    }
  }

  return {
    canvas,
    draw,
    hang,
    takeDown,
    resize,
    destroy,
    phones,
    tear,
    warm,
    hung: (i: number) => Boolean(skins[i]),
  };
}

// ------------------------------------------------------------------ noise
const NOISE = 256;
/** Tiling noise. Red: large soft clouds. Green: the same, finer. */
function tiles(random: () => number) {
  const out = new Uint8Array(NOISE * NOISE * 4);
  const layers = [
    [3, 4],
    [16, 4],
  ] as const;
  layers.forEach(([base, octaves], channel) => {
    const sum = new Float32Array(NOISE * NOISE);
    for (let o = 0; o < octaves; o++) {
      const n = base * 2 ** o;
      const grid = Float32Array.from({ length: n * n }, random);
      const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
      for (let y = 0; y < NOISE; y++)
        for (let x = 0; x < NOISE; x++) {
          const u = (x / NOISE) * n;
          const v = (y / NOISE) * n;
          const x0 = Math.floor(u);
          const y0 = Math.floor(v);
          const fx = smooth(u - x0);
          const fy = smooth(v - y0);
          const g = (i: number, j: number) => grid[(j % n) * n + (i % n)]!;
          const top = g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx;
          const low = g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx;
          sum[y * NOISE + x]! += (top * (1 - fy) + low * fy) * 0.55 ** o;
        }
    }
    let lo = Infinity;
    let hi = -Infinity;
    for (const s of sum) {
      lo = Math.min(lo, s);
      hi = Math.max(hi, s);
    }
    sum.forEach((s, i) => {
      out[i * 4 + channel] = ((s - lo) / (hi - lo)) * 255;
      out[i * 4 + 3] = 255;
    });
  });
  return out;
}
