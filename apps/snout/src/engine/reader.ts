// The pages of a chapter, hung in a row and bent a little, each a canvas that is drawn anew several times a second.
// Wheel, drag, swipe or arrow keys move along; a press on a panel brings it up to the size of the page.
import { gsap } from "gsap";
import * as THREE from "three";
import { rects, type Zoom } from "@/art/pages";
import { Pen } from "@/art/pen";
import { CHAPTERS, PAGES } from "@/lib/story";
import { beatAt, ease, loop } from "./loop";
import { arrive } from "./passage";
import { BLEED, paintSheet } from "./sheet";
import { createStage, plain } from "./stage";

const SLOTS = 4;
const LAST = PAGES.length;

const MARBLE = `
uniform vec3 uA, uB; uniform float uTime, uAlong;
void main() {
  vec2 p = (gl_FragCoord.xy / uDpr - uSize * 0.5) / 760.0;
  p.x += uAlong * 0.42;
  p += 0.34 * vec2(sin(p.y * 1.7 + uTime * 0.13), sin(p.x * 1.3 - uTime * 0.11));
  p += 0.16 * vec2(sin(p.y * 3.1 - uTime * 0.17), cos(p.x * 2.7 + uTime * 0.09));
  float k = sin(p.x * 2.6 + p.y * 1.1) + 0.45 * sin(p.y * 2.3 - p.x * 0.9);
  // One edge of a band is cut, the other one scattered.
  float cut = step(0.0, k);
  float loose = speckle(smoothstep(-0.55, 0.1, k));
  float lean = smoothstep(-0.2, 0.5, sin(p.x * 1.1 - p.y * 0.8 + 1.0));
  gl_FragColor = vec4(mix(uA, uB, mix(cut, loose, step(0.5, lean))), 1.0);
}`;

const SHEET_VERTEX = `
uniform float uSpeed, uHalf, uTime; uniform vec2 uTilt;
varying vec2 vUv; varying float vLight;
void main() {
  vUv = uv;
  vec4 at = modelMatrix * vec4(position, 1.0);
  float across = at.x / uHalf;
  // The row lies on the inside of a wide drum; speed drags the middle of a sheet behind its edges.
  at.z += across * across * 60.0;
  float bow = 1.0 - position.y * position.y * 3.2;
  at.x += -uSpeed * 46.0 * bow;
  at.z += dot(uTilt, position.xy) * 90.0;
  at.y += sin(position.x * 5.0 + uTime * 0.9 + modelMatrix[3].x * 0.01) * 2.2;
  vLight = 1.0 - 0.05 * across * across + dot(uTilt, position.xy) * 0.09;
  gl_Position = projectionMatrix * viewMatrix * at;
}`;

const SHEET_FRAGMENT = `
uniform sampler2D uMap; varying vec2 vUv; varying float vLight;
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float fibre(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  vec4 ink = texture2D(uMap, vUv);
  if (ink.a < 0.01) discard;
  // Crumpled paper: the slope of some noise, lit from the upper left.
  vec2 p = vUv * vec2(46.0, 38.0);
  float slope = fibre(p) - fibre(p + vec2(0.35, -0.35)) + 0.5 * (fibre(p * 3.3) - fibre(p * 3.3 + vec2(0.4, -0.4)));
  gl_FragColor = vec4(ink.rgb * (vLight + slope * 0.07), ink.a);
  #include <colorspace_fragment>
}`;

export type Reading = { page: number; panel: number; zoomed: boolean };
export type Reader = {
  /** One step on or back: a page, or a panel while one is close up. */
  step: (by: number) => void;
  toggle: () => void;
  stop: () => void;
};

export function startReader(
  host: HTMLElement,
  options: {
    chapter: number;
    onRead: (reading: Reading) => void;
    onNext: () => void;
    onMove: (part: number) => void;
  },
): Reader | null {
  const [a, b] = CHAPTERS[options.chapter].ground;
  const marble = {
    uA: { value: plain(a) },
    uB: { value: plain(b) },
    uTime: { value: 0 },
    uAlong: { value: 0 },
  };
  const stage = createStage(host, { fragment: MARBLE, uniforms: marble });
  if (!stage) return null;
  const { scene, size, renderer } = stage;

  const pixels = Math.min(1536, Math.round(side() * (1 + BLEED * 2) * Math.min(2, devicePixelRatio || 1)));
  const slots = Array.from({ length: SLOTS }, () => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = pixels;
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    const uniforms = {
      uMap: { value: map },
      uSpeed: { value: 0 },
      uHalf: { value: 700 },
      uTime: { value: 0 },
      uTilt: { value: new THREE.Vector2() },
    };
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1 + BLEED * 2, 1 + BLEED * 2, 28, 28),
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: SHEET_VERTEX,
        fragmentShader: SHEET_FRAGMENT,
        transparent: true,
        premultipliedAlpha: false,
      }),
    );
    mesh.frustumCulled = false;
    scene.add(mesh);
    return { mesh, map, uniforms, pen: new Pen(canvas.getContext("2d")!), page: -1, drawn: -1 };
  });

  const state = { at: 0, target: 0, speed: 0, come: 1 };
  const zoom: Zoom = { panel: 0, amount: 0 };
  let zoomed = false;
  let zoomPage = 0;
  let shown = "";
  let still = 0;
  let drag: { x: number; from: number; moved: number } | null = null;
  const tilt = { x: 0, y: 0, ex: 0, ey: 0 };

  /** A phone on its side. */
  function low() {
    return size.y < 520;
  }

  function side() {
    // Under the header, over the pill; in a low window the pill stands beside the page.
    return Math.min(size.y - (low() ? 144 : 262), size.x * 0.955);
  }
  // Close together on a phone, and one at a time where the pill needs the room beside the page.
  const spacing = () => (low() ? size.x * 0.62 : side() * (size.x < 700 ? 1.035 : 1.24));
  const clamp = (value: number, soft = 0) => Math.max(-soft, Math.min(LAST + soft, value));
  const middle = () => (low() ? 6 : size.x < 700 ? 34 : 26);

  function report() {
    const reading = { page: clamp(Math.round(state.target)), panel: zoom.panel, zoomed };
    const now = JSON.stringify(reading);
    if (now !== shown) options.onRead(reading);
    shown = now;
  }

  function focus(on: boolean, panel = zoom.panel) {
    const page = clamp(Math.round(state.target));
    if (on && page === LAST) return;
    gsap.killTweensOf(zoom);
    const fresh = zoomPage !== page || panel !== zoom.panel;
    zoomPage = page;
    zoom.panel = panel;
    if (on && zoomed && fresh) zoom.amount = 0.55;
    zoomed = on;
    gsap.to(zoom, {
      amount: on ? 1 : 0,
      duration: on ? 0.55 : 0.4,
      ease: on ? "back.out(1.3)" : "power2.out",
    });
    report();
  }

  function step(by: number) {
    const page = clamp(Math.round(state.target));
    if (zoomed) {
      const next = zoom.panel + by;
      if (rects[page][next]) return focus(true, next);
      const beyond = page + by;
      if (!rects[beyond]) return focus(false);
      state.target = beyond;
      zoom.amount = 0;
      return focus(true, by > 0 ? 0 : rects[beyond].length - 1);
    }
    state.target = clamp(page + by);
    report();
  }

  function frame(t: number, dt: number) {
    if (!drag && performance.now() - still > 240)
      state.target = ease(state.target, clamp(Math.round(state.target)), 9, dt);
    const before = state.at;
    state.at = ease(state.at, state.target, drag ? 20 : 7.5, dt);
    state.speed = ease(
      state.speed,
      dt ? Math.max(-1.6, Math.min(1.6, (state.at - before) / dt / 2.2)) : 0,
      9,
      dt,
    );
    tilt.ex = ease(tilt.ex, tilt.x, 5, dt);
    tilt.ey = ease(tilt.ey, tilt.y, 5, dt);
    options.onMove(Math.min(1, state.at / LAST));
    marble.uTime.value = t;
    marble.uAlong.value = state.at + state.come * 0.6;

    const s = side();
    const beat = beatAt(t);
    const first = Math.max(0, Math.min(LAST - SLOTS + 1, Math.round(state.at) - 1));
    let due: (typeof slots)[number] | null = null;
    let need = 1;
    for (let page = first; page < first + SLOTS; page += 1) {
      const slot = slots[page % SLOTS];
      if (slot.page !== page) [slot.page, slot.drawn] = [page, -1];
      const off = page - state.at;
      const { mesh, uniforms } = slot;
      mesh.position.set(off * spacing() + state.come * size.x * 0.9, middle(), 0);
      mesh.scale.setScalar(s);
      mesh.rotation.z = Math.sin(page * 4.1) * 0.012;
      mesh.renderOrder = page;
      uniforms.uSpeed.value = state.speed;
      uniforms.uHalf.value = Math.max(560, size.x / 2);
      uniforms.uTime.value = t;
      uniforms.uTilt.value.set(tilt.ex, tilt.ey).multiplyScalar(Math.max(0, 1 - Math.abs(off)));
      const seen = Math.abs(mesh.position.x) < size.x / 2 + s * (0.5 + BLEED);
      mesh.visible = seen && slot.drawn >= 0;
      // One drawing per frame at most, for whoever has waited longest: the page being read gets twelve a second.
      const wait = slot.drawn < 0 ? 99 : t - slot.drawn;
      const rate = page === zoomPage && gsap.isTweening(zoom) ? 60 : Math.abs(off) < 0.5 ? 12 : seen ? 5 : 0;
      if (page === LAST && slot.drawn >= 0) continue;
      if (wait * rate >= need || (slot.drawn < 0 && !due)) [due, need] = [slot, wait * rate];
    }
    if (due) {
      const { pen, page, map } = due;
      pen.t = t;
      pen.beat = beat;
      paintSheet(pen, page, page === zoomPage ? zoom : undefined);
      map.needsUpdate = true;
      due.drawn = t;
    }
    stage!.render();
  }

  /** The page and panel under a point of the window. */
  const under = (x: number, y: number) => {
    const hit = stage.hit(
      x,
      y,
      slots.filter((slot) => slot.mesh.visible).map((slot) => slot.mesh),
    );
    const page = slots.find((slot) => slot.mesh === hit?.object)?.page ?? -1;
    if (!hit?.uv || page < 0) return null;
    const [px, py] = [hit.uv.x, 1 - hit.uv.y].map((k) => (k * (1 + BLEED * 2) - BLEED) * 1000);
    if (px < 0 || py < 0 || px > 1000 || py > 1000) return null;
    const panel = (rects[page] ?? []).findIndex(
      ([rx, ry, rw, rh]) => px > rx && py > ry && px < rx + rw && py < ry + rh,
    );
    return { page, panel };
  };

  const canvas = renderer.domElement;
  const down = (event: PointerEvent) => {
    drag = { x: event.clientX, from: state.target, moved: 0 };
    canvas.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType === "mouse") {
      tilt.x = (event.clientX / size.x) * 2 - 1;
      tilt.y = 1 - (event.clientY / size.y) * 2;
    }
    if (drag) {
      const dx = event.clientX - drag.x;
      drag.moved = Math.max(drag.moved, Math.abs(dx));
      if (drag.moved > 6 && !zoomed) state.target = clamp(drag.from - dx / spacing(), 0.3);
    } else if (event.target === canvas) {
      const at = under(event.clientX, event.clientY);
      canvas.style.cursor = zoomed
        ? "zoom-out"
        : !at
          ? "grab"
          : at.page === LAST
            ? "pointer"
            : at.panel >= 0
              ? "zoom-in"
              : "grab";
    }
  };
  const up = (event: PointerEvent) => {
    if (!drag) return;
    const { moved, from, x } = drag;
    drag = null;
    if (event.type === "pointercancel") return;
    if (moved > 6) {
      const flick = x - event.clientX;
      if (Math.abs(flick) < 40) return;
      if (zoomed) return step(Math.sign(flick));
      const landed = Math.round(state.target);
      state.target = clamp(landed === Math.round(from) ? landed + Math.sign(flick) : landed);
      return report();
    }
    if (zoomed) return focus(false);
    const at = under(event.clientX, event.clientY);
    if (!at) return;
    if (at.page !== Math.round(state.target)) {
      state.target = at.page;
      report();
    } else if (at.page === LAST) options.onNext();
    else if (at.panel >= 0) focus(true, at.panel);
  };
  const wheel = (event: WheelEvent) => {
    event.preventDefault();
    if (zoomed) focus(false);
    const by = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    state.target = clamp(state.target + by / 760, 0.1);
    still = performance.now();
    report();
  };
  const key = (event: KeyboardEvent) => {
    const onButton = event.target instanceof Element && event.target.closest("a, button");
    if (event.key === "ArrowRight" || event.key === "PageDown") step(1);
    else if (event.key === "ArrowLeft" || event.key === "PageUp") step(-1);
    else if (event.key === "Home" || event.key === "End") {
      if (zoomed) focus(false);
      state.target = event.key === "Home" ? 0 : LAST;
      report();
    } else if (event.key === "Escape" && zoomed) focus(false);
    else if ((event.key === "Enter" || event.key === " ") && !onButton) focus(!zoomed, 0);
    else return;
    event.preventDefault();
  };
  canvas.addEventListener("pointerdown", down);
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  window.addEventListener("wheel", wheel, { passive: false });
  window.addEventListener("keydown", key);
  report();
  const halt = loop(frame);
  const left = arrive({
    enter: () => {
      gsap.to(state, { come: 0, duration: 1.3, ease: "power3.out" });
      host.closest("main")!.dataset.shown = "";
    },
  });
  return {
    step,
    toggle: () => focus(!zoomed, 0),
    stop: () => {
      halt();
      left();
      gsap.killTweensOf([state, zoom]);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
      stage.destroy();
      for (const { pen } of slots) pen.ctx.canvas.width = pen.ctx.canvas.height = 0;
    },
  };
}
