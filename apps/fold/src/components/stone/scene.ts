// The stone in WebGL: the puzzle set as a forme of metal type, locked in its chase on the
// imposing stone under a lamp. The type drops in square by square as the camera comes down; when
// the puzzle is solved a roller inks the forme, a proof is pulled and held up to be read.
// Ported from the bundle's `ni` (10473–11017).

import {
  add,
  blendTurn,
  clamp,
  cross,
  length,
  mix,
  normalize,
  scale,
  smooth,
  sub,
  turnFromAxes,
  UNTURNED,
  viewMatrix,
  type Vec3,
} from "./maths";
import {
  BODY,
  blockMesh,
  drawFaces,
  drawProof,
  FACES,
  FIELD,
  HEIGHT,
  PROOF,
  REACH,
  rollerMesh,
  sheetMesh,
} from "./meshes";
import { LENS_FRAGMENT, SCREEN_VERTEX, STONE_FRAGMENT, STONE_VERTEX } from "./shaders";
import type { GridGame } from "@/lib/puzzles/grid-game";

/** The colour of the room, round the pool of the lamp. */
const ROOM: Vec3 = [0.05, 0.047, 0.045];
/** How thick the steel of the chase is. */
const CHASE = 0.011;
/** Pieces on the stone, by the shader's uKind. */
const KIND = { stone: 0, steel: 1, type: 2, spacing: 3, proof: 4, roller: 5 } as const;

export type StoneSceneOptions = {
  canvas: HTMLCanvasElement;
  /** The whole stone (`.stone`): its size is the size of the picture. */
  stage: HTMLElement;
  /** Where the puzzle's desk sits (`[data-stone-desk]`): the forme is framed above it. */
  desk: HTMLElement;
  game: GridGame;
  /** Open with the camera coming down and the type dropping in. Without it the forme is set at once. */
  motion: boolean;
  /** The type is all in and the chase is locked up. */
  onSet(): void;
  onTime(time: string): void;
  /** The roller is going over the forme: a proof is being pulled. */
  onPull(): void;
  /** The proof is up to be read. */
  onRead(said: string): void;
  onLeave(): void;
};

type Program = { program: WebGLProgram; at(name: string): WebGLUniformLocation | null };
type Mesh = { array: WebGLVertexArrayObject; count: number };

function buildProgram(gl: WebGL2RenderingContext, vertex: string, fragment: string): Program | null {
  const program = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.warn("The stone could not be built.", gl.getShaderInfoLog(shader));
    }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  const places = new Map<string, WebGLUniformLocation | null>();
  return {
    program,
    at(name) {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
      return places.get(name) ?? null;
    },
  };
}

/** Starts the stone on `canvas`. Returns a function that stops it, or null where WebGL 2 cannot draw it. */
export function startStone({
  canvas,
  stage,
  desk,
  game,
  motion,
  onSet,
  onTime,
  onPull,
  onRead,
  onLeave,
}: StoneSceneOptions): (() => void) | null {
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;
  const metal = buildProgram(gl, STONE_VERTEX, STONE_FRAGMENT);
  const lens = buildProgram(gl, SCREEN_VERTEX, LENS_FRAGMENT);
  if (!metal || !lens) {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return null;
  }

  const buildMesh = (data: Float32Array): Mesh => {
    const array = gl.createVertexArray();
    gl.bindVertexArray(array);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    for (const [name, size, offset] of [
      ["aPosition", 3, 0],
      ["aNormal", 3, 12],
      ["aUV", 2, 24],
    ] as const) {
      const where = gl.getAttribLocation(metal.program, name);
      if (where < 0) continue;
      gl.enableVertexAttribArray(where);
      gl.vertexAttribPointer(where, size, gl.FLOAT, false, 32, offset);
    }
    return { array, count: data.length / 8 };
  };
  const block = buildMesh(blockMesh());
  const roller = buildMesh(rollerMesh());
  const sheet = buildMesh(sheetMesh());
  const screen = gl.createVertexArray();
  gl.bindVertexArray(screen);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(lens.program, "aCorner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  // The scene is drawn multisampled, resolved into a texture, and seen through the lens.
  const sceneTexture = gl.createTexture();
  const colourBuffer = gl.createRenderbuffer();
  const depthBuffer = gl.createRenderbuffer();
  const sampled = gl.createFramebuffer();
  const resolved = gl.createFramebuffer();
  let width = 1;
  let height = 1;
  let ratio = 1;
  /** When the proof was pulled (ms), or 0. */
  let pulledAt = 0;
  /** How much of the stage, from the bottom, the desk takes. The forme is framed above it. */
  let deskShare = 0;
  const resize = () => {
    width = Math.max(1, stage.clientWidth);
    height = Math.max(1, stage.clientHeight);
    ratio = Math.min(2, window.devicePixelRatio || 1);
    if (!pulledAt) {
      deskShare = clamp(
        (height - desk.getBoundingClientRect().top + stage.getBoundingClientRect().top) / height,
        0,
        0.6,
      );
    }
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    gl.activeTexture(gl.TEXTURE2);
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
    gl.bindFramebuffer(gl.FRAMEBUFFER, sampled);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, colourBuffer);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthBuffer);
    gl.bindFramebuffer(gl.FRAMEBUFFER, resolved);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sceneTexture, 0);
  };
  resize();

  // The faces are cut in the paper's headline face.
  const headline = document.querySelector(".banner, .hed-1, .hed-3");
  const font = (headline && getComputedStyle(headline).fontFamily) || "Georgia, serif";
  const textures = new Map<number, WebGLTexture>();
  const upload = (unit: number, picture: HTMLCanvasElement) => {
    const texture = textures.get(unit) ?? gl.createTexture();
    textures.set(unit, texture);
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  upload(0, drawFaces(font));
  let alive = true;
  document.fonts.ready.then(() => {
    if (alive) upload(0, drawFaces(font));
  });

  // The forme.
  const size = game.puzzle.size;
  const half = (size * BODY) / 2;
  const placeOf = (index: number): Vec3 => [
    ((index % size) - (size - 1) / 2) * BODY,
    0,
    (Math.floor(index / size) - (size - 1) / 2) * BODY,
  ];
  const sorts = game.cells().map((cell) => ({ glyph: cell.glyph, lift: 0, speed: 0 }));
  // When each sort drops in: row by row, the reader's own after the puzzle's. 0 is there from the start.
  const dropAt = game.cells().map((cell, index) => {
    if (!motion || cell.block || !cell.glyph) return 0;
    const row = Math.floor(index / size);
    const column = index % size;
    return (
      0.55 +
      (row / Math.max(1, size - 1)) * 0.72 +
      (column / Math.max(1, size - 1)) * 0.16 +
      (cell.given ? 0 : 0.34)
    );
  });
  const shown = dropAt.map((at) => at === 0);
  const typeIn = motion ? Math.max(0.9, ...dropAt) + 0.36 : 0;
  const lockUp = 0.24;
  const setAt = typeIn + lockUp + 0.12;
  let isSet = !motion;

  // The proof: the sheet's size, and where it lies face down on the forme.
  const sheetWide = (size * BODY) / PROOF.grid;
  const sheetTall = sheetWide * 1.3;
  const onForme: Vec3 = [0, 0.0252, (0.5 - PROOF.top) * sheetTall - half];
  const faceDown = turnFromAxes([-1, 0, 0], [0, 0, -1], [0, -1, 0]);

  let startedAt = performance.now();
  const framing = () => {
    const aspect = width / height;
    const above = 1 - deskShare;
    const reach = half + CHASE + 0.012;
    return {
      distance: Math.max(
        (reach * 1.02) / (Math.tan(FIELD / 2) * aspect),
        (reach * 1.08) / (Math.tan(FIELD / 2) * above),
      ),
      pitch: (57 * Math.PI) / 180,
    };
  };
  const axes = (eye: Vec3, target: Vec3) => {
    const back = normalize(sub(eye, target));
    const right = normalize(cross([0, 1, 0], back));
    return { back, right, up: cross(back, right) };
  };
  let eye: Vec3 = [0, 1, 0.001];
  const target: Vec3 = [0, HEIGHT * 0.5, 0];
  /** How far from the camera the proof is held to be read. */
  const readingDistance = () =>
    Math.max(
      sheetWide / (1.72 * Math.tan(FIELD / 2) * (width / height)),
      sheetTall / (1.4 * Math.tan(FIELD / 2)),
    );
  /** The picture is lifted so the forme sits above the desk. */
  const lifted = () => deskShare * 0.92;

  /** The square under a point on the canvas, or -1. */
  const squareAt = (x: number, y: number) => {
    const { back, right, up } = axes(eye, target);
    const spread = Math.tan(FIELD / 2);
    const way = normalize(
      add(
        add(
          scale(right, ((x / width) * 2 - 1) * spread * (width / height)),
          scale(up, (1 - (y / height) * 2 - lifted()) * spread),
        ),
        scale(back, -1),
      ),
    );
    if (Math.abs(way[1]) < 1e-5) return -1;
    const hit = add(eye, scale(way, (HEIGHT - eye[1]) / way[1]));
    const column = Math.floor((hit[0] + half) / BODY);
    const row = Math.floor((hit[2] + half) / BODY);
    return column < 0 || column >= size || row < 0 || row >= size ? -1 : row * size + column;
  };

  const onClick = (event: MouseEvent) => {
    if (pulledAt) return;
    const box = canvas.getBoundingClientRect();
    const index = squareAt(event.clientX - box.left, event.clientY - box.top);
    if (index >= 0) game.pick(index);
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      onLeave();
      return;
    }
    const onButton = (event.target as Element | null)?.closest?.("button");
    if (onButton && (event.key === "Enter" || event.key === " ")) return;
    if (!pulledAt && game.typed(event)) event.preventDefault();
  };
  canvas.addEventListener("click", onClick);
  document.addEventListener("keydown", onKey);

  const timers = new Set<number>();
  const later = (run: () => void, ms: number) => {
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      run();
    }, ms);
    timers.add(timer);
  };
  const pull = () => {
    if (pulledAt || !alive) return;
    pulledAt = performance.now();
    upload(1, drawProof(game, font));
    onPull();
    later(() => onRead(`Proof pulled. Solved in ${game.time()}.`), 3600);
  };
  const stopListening = game.subscribe((change) => {
    game.cells().forEach((cell, index) => {
      const sort = sorts[index];
      if (cell.glyph && cell.glyph !== sort.glyph) {
        shown[index] = true;
        if (index === change.set) {
          sort.lift = 0.05;
          sort.speed = 0;
        }
      }
      sort.glyph = cell.glyph;
    });
    onTime(game.time());
    if (change.solved) later(pull, 650);
  });
  onTime(game.time());

  const setPiece = (kind: number, place: Vec3, extent: Vec3) => {
    gl.uniform1i(metal.at("uKind"), kind);
    gl.uniform3fv(metal.at("uPlace"), place);
    gl.uniform3fv(metal.at("uSize"), extent);
    gl.drawArrays(gl.TRIANGLES, 0, block.count);
  };

  let frame = 0;
  let lastTime = 0;
  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    const step = Math.min(0.05, lastTime ? (now - lastTime) / 1000 : 1 / 60);
    lastTime = now;
    const since = (now - startedAt) / 1000;
    const sincePull = pulledAt ? (now - pulledAt) / 1000 : -1;
    const { distance, pitch } = framing();
    // The camera comes down from overhead to the stone, and draws back when the proof is pulled.
    const coming = smooth(motion ? (since - 0.15) / (typeIn + lockUp) : since / 1.5);
    const drawingBack = sincePull > 0 ? smooth((sincePull - 1.6) / 1.6) : 0;
    const overhead = ((motion ? 88 : 80) * Math.PI) / 180;
    const angle = overhead + (pitch - overhead) * coming - drawingBack * 0.2;
    const away =
      distance * ((motion ? 1.5 : 1.22) - (motion ? 0.5 : 0.22) * coming) * (1 + drawingBack * 0.95);
    // The stone shudders as the quoins lock the chase up.
    const locked = since - typeIn - lockUp;
    const shudder = motion && locked > 0 ? Math.exp(-locked * 15) * 0.0022 * Math.cos(locked * 70) : 0;
    const sway: Vec3 = [
      (1 - coming) * away * (motion ? 0.003 : 0.05) + Math.sin(now * 31e-5) * 0.004 * (motion ? coming : 1),
      shudder,
      Math.sin(now * 23e-5 + 1) * 0.003,
    ];
    if (!isSet) {
      dropAt.forEach((at, index) => {
        if (shown[index] || since < at) return;
        shown[index] = true;
        sorts[index].lift = 0.085;
        sorts[index].speed = 0;
      });
      if (since >= setAt) {
        isSet = true;
        shown.fill(true);
        onSet();
      }
    }
    eye = add(add(target, [0, away * Math.sin(angle), away * Math.cos(angle)]), sway);
    const { back, right, up } = axes(eye, target);
    // Each sort falls, and bounces a little on the stone.
    for (const sort of sorts) {
      if (sort.lift <= 0 && sort.speed === 0) continue;
      sort.speed -= 3.4 * step;
      sort.lift += sort.speed * step;
      if (sort.lift <= 0) {
        sort.lift = 0;
        sort.speed = sort.speed < -0.12 ? -sort.speed * 0.28 : 0;
      }
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, sampled);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(ROOM[0], ROOM[1], ROOM[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(metal.program);
    const view = viewMatrix(eye, target, 0, FIELD, width / height, 0.02, 12);
    for (let column = 0; column < 4; column += 1) {
      view[column * 4 + 1] += lifted() * (1 - drawingBack) * view[column * 4 + 3];
    }
    gl.uniformMatrix4fv(metal.at("uView"), false, view);
    gl.uniform3fv(metal.at("uEye"), eye);
    gl.uniform3f(metal.at("uRoom"), ROOM[0], ROOM[1], ROOM[2]);
    gl.uniform1f(metal.at("uReach"), REACH);
    gl.uniform1f(metal.at("uHalf"), half + CHASE);
    gl.uniform1i(metal.at("uFaces"), 0);
    gl.uniform1i(metal.at("uPrint"), 1);
    gl.uniform4fv(metal.at("uTurn"), UNTURNED);
    gl.uniform4f(metal.at("uState"), 0, 0, 0, 0);
    gl.uniform4f(metal.at("uGlyph"), -1, 0, 0, 0);
    gl.uniform1f(metal.at("uWood"), 0);
    // The roller crosses the forme in just over a second; behind it the type is inked black.
    const rollerAt = sincePull >= 0 ? -half - 0.05 + smooth(sincePull / 1.05) * (half * 2 + 0.1) : -9;
    gl.uniform1f(metal.at("uInked"), sincePull >= 1.05 ? 9 : rollerAt);

    gl.bindVertexArray(block.array);
    setPiece(KIND.stone, [0, -0.04, 0], [6, 0.04, 6]);
    // The chase stands a little off the forme until the type is in, then closes on it.
    const outside = half * 2 + CHASE * 2;
    const closing = motion ? Math.min(1, Math.max(0, (since - typeIn) / lockUp)) : 1;
    const gap = (1 - closing * closing * closing) * 0.045;
    setPiece(KIND.steel, [0, 0, -half - CHASE / 2 - gap], [outside, HEIGHT * 0.86, CHASE]);
    setPiece(KIND.steel, [0, 0, half + CHASE / 2 + gap], [outside, HEIGHT * 0.86, CHASE]);
    setPiece(KIND.steel, [-half - CHASE / 2 - gap, 0, 0], [CHASE, HEIGHT * 0.86, half * 2]);
    setPiece(KIND.steel, [half + CHASE / 2 + gap, 0, 0], [CHASE, HEIGHT * 0.86, half * 2]);

    const cells = game.cells();
    const selected = game.selected();
    cells.forEach((cell, index) => {
      const place = placeOf(index);
      const sort = sorts[index];
      if (cell.block || !cell.glyph) {
        // Spacing, lower than type: furniture for an empty square, wood for a black one.
        gl.uniform1f(metal.at("uWood"), cell.block ? 1 : 0);
        gl.uniform4f(metal.at("uState"), 0, 0, index === selected ? 1 : 0, cell.company ? 1 : 0);
        setPiece(KIND.spacing, place, [BODY * 0.985, HEIGHT * (cell.block ? 0.8 : 0.62), BODY * 0.985]);
        gl.uniform1f(metal.at("uWood"), 0);
        return;
      }
      if (!shown[index]) return;
      const face = FACES.indexOf(cell.glyph);
      gl.uniform4f(
        metal.at("uGlyph"),
        face < 0 ? -1 : (face % 6) / 6,
        Math.floor(face / 6) / 6,
        1 / 6,
        1 / 6,
      );
      gl.uniform4f(
        metal.at("uState"),
        cell.given ? 1 : 0,
        cell.wrong ? 1 : 0,
        index === selected ? 1 : 0,
        cell.company ? 1 : 0,
      );
      setPiece(
        KIND.type,
        [place[0], sort.lift + (cell.wrong ? 0.0016 : 0), place[2]],
        [BODY * 0.985, HEIGHT, BODY * 0.985],
      );
      gl.uniform4f(metal.at("uGlyph"), -1, 0, 0, 0);
    });
    gl.uniform4f(metal.at("uState"), 0, 0, 0, 0);

    if (sincePull >= 0) {
      if (sincePull < 1.05) {
        gl.bindVertexArray(roller.array);
        gl.uniform1i(metal.at("uKind"), KIND.roller);
        gl.uniform3f(metal.at("uPlace"), rollerAt, 0.035, 0);
        gl.uniform3f(metal.at("uSize"), 0.011, 0.011, half * 2 + 0.03);
        gl.drawArrays(gl.TRIANGLES, 0, roller.count);
        gl.bindVertexArray(block.array);
      }
      if (sincePull > 0.95) {
        // The sheet is laid on the inked forme, then lifted, turned over and held up to the reader.
        const laying = smooth((sincePull - 0.95) / 0.75);
        const raising = smooth((sincePull - 2.1) / 1.4);
        const spread = Math.tan(FIELD / 2);
        const held = add(
          add(eye, scale(back, -readingDistance())),
          scale(up, readingDistance() * spread * 0.12),
        );
        const place = mix([onForme[0], onForme[1] + 0.16 * (1 - laying), onForme[2]], held, raising);
        place[1] += Math.sin(raising * Math.PI) * 0.03;
        gl.uniform4fv(metal.at("uTurn"), blendTurn(faceDown, turnFromAxes(right, up, back), raising));
        gl.uniform4f(metal.at("uState"), raising, 0, 0, 0);
        gl.uniform1i(metal.at("uKind"), KIND.proof);
        gl.uniform3fv(metal.at("uPlace"), place);
        gl.uniform3f(metal.at("uSize"), sheetWide, sheetTall, 4e-4);
        gl.bindVertexArray(sheet.array);
        gl.drawArrays(gl.TRIANGLES, 0, sheet.count);
        gl.uniform4fv(metal.at("uTurn"), UNTURNED);
        gl.uniform4f(metal.at("uState"), 0, 0, 0, 0);
      }
    }

    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, sampled);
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
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(lens.program);
    gl.bindVertexArray(screen);
    gl.uniform1i(lens.at("uScene"), 2);
    gl.uniform2f(lens.at("uSize"), canvas.width, canvas.height);
    // The lens is on the forme, and then on the proof as it comes up.
    const onProof = sincePull > 0 ? smooth((sincePull - 2.1) / 1.4) : 0;
    const toForme = length(sub(eye, target));
    gl.uniform1f(lens.at("uFocus"), (toForme + (readingDistance() - toForme) * onProof) / REACH);
    gl.uniform1f(lens.at("uAperture"), (60 + 80 * onProof) * ratio);
    gl.uniform1f(lens.at("uFlat"), 0);
    gl.uniform1f(lens.at("uTime"), (now % 1e3) * 0.37);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const watcher = new ResizeObserver(() => {
    if (alive) resize();
  });
  watcher.observe(stage);
  watcher.observe(desk);
  frame = requestAnimationFrame(draw);
  if (game.solved()) later(pull, 1500 + setAt * 1000);
  startedAt = performance.now();

  return () => {
    if (!alive) return;
    alive = false;
    cancelAnimationFrame(frame);
    watcher.disconnect();
    timers.forEach((timer) => window.clearTimeout(timer));
    stopListening();
    canvas.removeEventListener("click", onClick);
    document.removeEventListener("keydown", onKey);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}
