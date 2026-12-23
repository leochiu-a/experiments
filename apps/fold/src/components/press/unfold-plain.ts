// The plain unfold (bundle 4574–4903, `?fold=plain`): no press, only the lower half of the front page
// lying back under the fold on a canvas, swinging up flat on a spring as the reader scrolls.

import { motionOn } from "@/lib/proof";
import { cssTime, largeViewportHeight } from "./motion-maths";
import { viewMatrix } from "./press-gl";
import { freeCanvas, rasterize } from "./rasterize";

const OPEN_OVER = 0.58; // of a screen's scrolling
const LAID_BACK = (84 * Math.PI) / 180;
const STEPS = 24;

const VERTEX = `#version 300 es
in vec3 aPosition;
in vec3 aNormal;
in vec2 aPlace;
uniform mat4 uView;
uniform float uShift;   // moves the picture so that the fold line is the top edge of the canvas
out vec3 vNormal;
out vec2 vPlace;
void main() {
  vNormal = aNormal;
  vPlace = aPlace;
  gl_Position = uView * vec4(aPosition, 1.0);
  gl_Position.y += uShift * gl_Position.w;
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec2 vPlace;
uniform sampler2D uPlate;
uniform int uKind;      // 0 the sheet, 1 the dark behind it
uniform float uBack;    // how far from flat the sheet is, 0 to 1
uniform float uDeep;    // the sheet's length in pixels
uniform vec3 uRoom;
out vec4 colour;

// The light is in front of the paper and a little above, so a sheet lying back is in shade.
const vec3 LIGHT = normalize(vec3(0.0, 0.25, 1.0));

void main() {
  if (uKind == 1) {
    // Darkest just under the fold, where the upper half shades it.
    colour = vec4(uRoom * (0.55 + 0.45 * smoothstep(0.0, 0.5, vPlace.y)), 1.0);
    return;
  }
  vec3 printed = texture(uPlate, vPlace).rgb;
  float lit = 0.3 + 0.7 * clamp(dot(normalize(vNormal), LIGHT), 0.0, 1.0);
  float flat_ = 0.3 + 0.7 * LIGHT.z;
  // The crease holds a shadow until the sheet is flat.
  float crease = 1.0 - 0.45 * uBack * exp(-vPlace.y * uDeep / 70.0);
  colour = vec4(printed * min(lit / flat_, 1.1) * crease, 1.0);
}`;

let opened = false;

export function runPlainUnfold(view: HTMLElement): () => void {
  const sheet = view.querySelector<HTMLElement>(".sheet");
  const fold = sheet?.querySelector<HTMLElement>(":scope > .fold");
  if (new URLSearchParams(location.search).has("fold")) opened = false;
  if (!sheet || !fold || opened || !motionOn()) return () => {};
  if (location.hash || fold.getBoundingClientRect().top < window.innerHeight * 0.5) {
    opened = true;
    return () => {};
  }
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true });
  if (!gl) return () => {};
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => {};
  gl.useProgram(program);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    view: at("uView"),
    shift: at("uShift"),
    kind: at("uKind"),
    back: at("uBack"),
    deep: at("uDeep"),
    room: at("uRoom"),
    plate: at("uPlate"),
  };
  const vertices = new Float32Array(432);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, vertices.byteLength, gl.DYNAMIC_DRAW);
  const attribute = (name: string, size: number, offset: number) => {
    const location = gl.getAttribLocation(program, name);
    if (location < 0) return;
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 32, offset);
  };
  attribute("aPosition", 3, 0);
  attribute("aNormal", 3, 12);
  attribute("aPlace", 2, 24);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.uniform1i(uniforms.plate, 0);
  gl.uniform3f(uniforms.room, 0.05, 0.047, 0.045);
  canvas.className = "fold-sheet";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.visibility = "hidden";
  document.body.append(canvas);
  sheet.setAttribute("data-folded", "");

  const fov = (30 * Math.PI) / 180;
  const slug = document.querySelector<HTMLElement>(".slug");
  let width = 0;
  let height = 0;
  let distance = 0;
  let placedAt = -1;
  let ready = false;
  const below = () => {
    const elements: Element[] = [];
    for (let element = fold.nextElementSibling; element; element = element.nextElementSibling)
      elements.push(element);
    return elements;
  };
  const place = () => {
    const top = Math.round(fold.getBoundingClientRect().bottom + window.scrollY);
    if (top !== placedAt) {
      placedAt = top;
      canvas.style.top = `${placedAt}px`;
    }
  };
  const makePlate = () => {
    if (!live) return;
    place();
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const most = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE) as number);
    const image = rasterize(
      below(),
      width,
      height,
      0,
      Math.min(ratio, most / width, most / height),
      fold.getBoundingClientRect().bottom,
    );
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image.canvas);
    freeCanvas(image.canvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const anisotropic = gl.getExtension("EXT_texture_filter_anisotropic");
    if (anisotropic) {
      gl.texParameterf(
        gl.TEXTURE_2D,
        anisotropic.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(8, gl.getParameter(anisotropic.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
      );
    }
    ready = true;
    draw(fold.getBoundingClientRect().bottom);
    canvas.style.visibility = "";
    wake();
  };
  const size = () => {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    width = document.documentElement.clientWidth;
    height = largeViewportHeight();
    distance = height / 2 / Math.tan(fov / 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniformMatrix4fv(
      uniforms.view,
      false,
      viewMatrix([0, 0, distance], [0, 0, 0], 0, fov, width / height, distance * 0.05, distance * 6),
    );
    gl.uniform1f(uniforms.deep, height);
    place();
  };

  let open = 0;
  let velocity = 0;
  let lastTime = 0;
  let frame = 0;
  let live = true;

  const draw = (foldLine: number) => {
    if (!ready) return;
    const edge = height / 2 - foldLine;
    const angle = LAID_BACK * (1 - open);
    let index = 0;
    // Position, normal (0, ny, nz), place on the plate.
    const vertex = (x: number, y: number, z: number, ny: number, nz: number, u: number, v: number) => {
      vertices.set([x, y, z, 0, ny, nz, u, v], index);
      index += 8;
    };
    vertex(-width / 2, edge, 0, 0, 1, 0, 0);
    vertex(width / 2, edge, 0, 0, 1, 1, 0);
    vertex(-width / 2, edge - height, 0, 0, 1, 0, 1);
    vertex(width / 2, edge - height, 0, 0, 1, 1, 1);
    let y = edge;
    let z = 0;
    const step = height / STEPS;
    for (let i = 0; i <= STEPS; i += 1) {
      const t = i / STEPS;
      const bend = angle * (0.86 + 0.28 * t);
      if (i > 0) {
        const mid = angle * (0.86 + 0.28 * (t - 0.5 / STEPS));
        y -= step * Math.cos(mid);
        z -= step * Math.sin(mid);
      }
      vertex(-width / 2, y, z, -Math.sin(bend), Math.cos(bend), 0, t);
      vertex(width / 2, y, z, -Math.sin(bend), Math.cos(bend), 1, t);
    }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, vertices);
    gl.uniform1f(uniforms.shift, (2 * foldLine) / height);
    gl.uniform1i(uniforms.kind, 1);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.uniform1i(uniforms.kind, 0);
    gl.uniform1f(uniforms.back, Math.min(1, Math.max(0, Math.sin(angle))));
    gl.drawArrays(gl.TRIANGLE_STRIP, 4, 50);
  };

  const finish = () => {
    if (!live) return;
    live = false;
    opened = true;
    cancelAnimationFrame(frame);
    clearTimeout(nudgeTimer);
    stopNudge();
    listeners.forEach(([target, type, listener]) => target.removeEventListener(type, listener));
    sheet.removeAttribute("data-folded");
    canvas
      .animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: cssTime("--t-snap") || 120,
        easing: "linear",
        fill: "forwards",
      })
      .finished.finally(() => {
        canvas.remove();
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      });
  };

  const step = (now: number) => {
    frame = 0;
    if (!live) return;
    const foldLine = fold.getBoundingClientRect().bottom;
    if (foldLine < -height * 0.25) {
      finish();
      return;
    }
    const usable = window.innerHeight - (slug?.offsetHeight ?? 0);
    const goal = Math.min(1, Math.max(0, (usable - foldLine) / (height * OPEN_OVER)));
    const dt = Math.min(0.034, lastTime ? (now - lastTime) / 1000 : 0.016);
    lastTime = now;
    velocity += (95 * (goal - open) - 13.5 * velocity) * dt;
    open += velocity * dt;
    draw(foldLine);
    const settled = Math.abs(goal - open) < 0.0015 && Math.abs(velocity) < 0.02;
    if (settled && goal >= 1) finish();
    else if (settled) lastTime = 0;
    else frame = requestAnimationFrame(step);
  };
  const wake = () => {
    if (live && !frame) frame = requestAnimationFrame(step);
  };

  let nudgeFrame = 0;
  const stopNudge = () => {
    cancelAnimationFrame(nudgeFrame);
    nudgeFrame = 0;
  };
  const nudge = () => {
    if (!live || window.scrollY > 2 || fold.getBoundingClientRect().top > window.innerHeight) return;
    if (document.querySelector("canvas.press")) {
      nudgeTimer = window.setTimeout(nudge, 1500);
      return;
    }
    const start = performance.now();
    const reach = Math.min(64, window.innerHeight * 0.07);
    const move = (now: number) => {
      const t = (now - start) / 900;
      if (t >= 1) {
        window.scrollTo(0, 0);
        nudgeFrame = 0;
        return;
      }
      const lift = t < 0.35 ? 1 - (1 - t / 0.35) ** 3 : (1 - (t - 0.35) / 0.65) ** 2;
      window.scrollTo(0, reach * lift);
      nudgeFrame = requestAnimationFrame(move);
    };
    nudgeFrame = requestAnimationFrame(move);
  };
  let nudgeTimer = window.setTimeout(nudge, 7000);
  const cancelNudge = () => {
    clearTimeout(nudgeTimer);
    stopNudge();
  };
  const onResize = () => {
    if (document.documentElement.clientWidth === width) wake();
    else {
      size();
      makePlate();
    }
  };
  const onProof = () => requestAnimationFrame(() => requestAnimationFrame(makePlate));
  const listeners: [EventTarget, string, EventListener][] = [
    [window, "scroll", wake],
    [window, "resize", onResize],
    [document.documentElement, "fold:proof", onProof],
    [window, "wheel", cancelNudge],
    [window, "touchstart", cancelNudge],
    [window, "keydown", cancelNudge],
    [window, "pointerdown", cancelNudge],
  ];
  listeners.forEach(([target, type, listener]) => target.addEventListener(type, listener, { passive: true }));
  size();
  let startFrame = 0;
  document.fonts.ready.then(() => {
    if (!live) return;
    startFrame = requestAnimationFrame(
      () => (startFrame = requestAnimationFrame(() => (startFrame = requestAnimationFrame(makePlate)))),
    );
  });

  return () => {
    cancelAnimationFrame(startFrame);
    if (!live) return;
    live = false;
    cancelAnimationFrame(frame);
    clearTimeout(nudgeTimer);
    stopNudge();
    listeners.forEach(([target, type, listener]) => target.removeEventListener(type, listener));
    sheet.removeAttribute("data-folded");
    canvas.remove();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}
