// Five matchboxes in a row. Drag, wheel, arrow keys or the buttons turn to the next one; the box in the middle
// slides open under the pointer. Rings of light run outwards behind it.
import { gsap } from "gsap";
import * as THREE from "three";
import { drawCover, drawTray } from "@/art/covers";
import { INK, Pen } from "@/art/pen";
import { CHAPTERS } from "@/lib/story";
import { ease, loop } from "./loop";
import { arrive } from "./passage";
import { createStage, plain } from "./stage";

const RINGS = `
uniform vec3 uA, uB, uFrom; uniform float uTime, uOpen, uPull; uniform vec2 uMiddle;
void main() {
  vec2 p = gl_FragCoord.xy / uDpr - uSize * 0.5 - uMiddle;
  float span = min(uSize.x, uSize.y) * 0.62;
  float a = atan(p.y, p.x);
  float d = length(p) * (1.0 + uPull * 0.16 * sin(a * 3.0 + uTime * 2.0) * smoothstep(0.0, span, length(p)));
  float k = fract(d / span - uTime * 0.09);
  vec3 color = mix(uA, uB, speckle(smoothstep(0.02, 0.92, k)));
  float reach = uOpen * length(uSize) * 0.6;
  gl_FragColor = vec4(d < reach ? color : uFrom, 1.0);
}`;

export type Shelf = { turn: (by: number) => void; stop: () => void };

export function startShelf(
  host: HTMLElement,
  options: { from: string; onTurn: (index: number) => void; onOpen: (index: number) => void },
): Shelf | null {
  const rings = {
    uA: { value: plain(CHAPTERS[0].ground[0]) },
    uB: { value: plain(CHAPTERS[0].ground[1]) },
    uFrom: { value: plain(options.from) },
    uTime: { value: 0 },
    uOpen: { value: 0 },
    uPull: { value: 0 },
    uMiddle: { value: new THREE.Vector2() },
  };
  const stage = createStage(host, { fragment: RINGS, uniforms: rings });
  if (!stage) return null;
  const { scene, size, renderer } = stage;

  const print = (draw: (p: Pen) => void) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1024;
    const ctx = canvas.getContext("2d")!;
    ctx.scale(1.024, 1.024);
    const p = new Pen(ctx);
    p.t = 1;
    draw(p);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return texture;
  };
  const flat = (color: string) => new THREE.MeshBasicMaterial({ color });
  const rough = flat("#6b4a3a");
  const card = flat("#e2c48e");
  const outline = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  const heads = ["#c5402f", "#7a57e8", "#3a55e0", "#177a72", "#ff8b97"];
  const boxes = CHAPTERS.map((_, i) => {
    const group = new THREE.Group();
    const cover = new THREE.MeshBasicMaterial({ map: print((p) => drawCover(p, i)) });
    // Sides, top and bottom, front and back.
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.2), [rough, rough, card, card, cover, card]);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(1.018, 1.018, 0.21), outline);
    const tray = new THREE.Group();
    const inside = new THREE.MeshBasicMaterial({ map: print((p) => drawTray(p, heads[i])) });
    tray.add(
      new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.96, 0.15), [card, card, card, card, inside, card]),
      new THREE.Mesh(new THREE.BoxGeometry(0.955, 0.975, 0.155), outline),
    );
    group.add(sleeve, rim, tray);
    group.userData = { index: i, slide: 0 };
    scene.add(group);
    return { group, tray, sleeve, slide: 0, seen: 0 };
  });

  const state = { at: 0, target: 0, held: 0, grow: 0 };
  let last = 0;
  let shown = -1;
  let drag: { x: number; from: number; moved: number } | null = null;
  const pointer = { x: 0, y: 0, ex: 0, ey: 0, over: -1 };
  const clamp = (value: number, soft = 0) => Math.max(-soft, Math.min(CHAPTERS.length - 1 + soft, value));
  const side = () => Math.min(size.y * 0.5, size.x * 0.76);
  const turn = (by: number) => (state.target = clamp(Math.round(state.target) + by));

  function frame(t: number, dt: number) {
    if (drag) state.at = ease(state.at, state.target, 24, dt);
    else state.at = ease(state.at, state.target, 7, dt);
    const speed = dt ? (state.at - last) / dt : 0;
    last = state.at;
    state.held = ease(state.held, Math.max(-1, Math.min(1, speed * 0.5)), 8, dt);
    pointer.ex = ease(pointer.ex, pointer.x, 5, dt);
    pointer.ey = ease(pointer.ey, pointer.y, 5, dt);
    const near = clamp(Math.round(state.at));
    if (near !== shown) options.onTurn((shown = near));

    const s = side();
    const middle = size.y * 0.025;
    // A phone on its side shows one box, and the pill next to it.
    const apart = size.y < 520 ? 2.3 : 0.97;
    rings.uTime.value = t;
    rings.uPull.value = state.held;
    rings.uMiddle.value.y = middle;
    for (const key of ["uA", "uB"] as const)
      rings[key].value.lerp(plain(CHAPTERS[near].ground[key === "uA" ? 0 : 1]), 1 - Math.exp(-6 * dt));

    boxes.forEach((box, i) => {
      const off = i - state.at;
      const far = Math.min(1, Math.abs(off));
      const { group, tray } = box;
      group.visible = Math.abs(off) < 2.6;
      const scale =
        s * (1 - 0.42 * far) * Math.max(0.0001, Math.min(1.1, state.grow * 1.6 - Math.abs(off) * 0.4));
      group.scale.setScalar(scale);
      group.position.set(
        (Math.sign(off) * far * apart + (off - Math.sign(off) * far) * 0.8) * s,
        middle - far * s * 0.03 + Math.sin(t * 1.3 + i * 2) * s * 0.008,
        -far * 90,
      );
      group.rotation.set(
        -pointer.ey * 0.16 * (1 - far) - 0.03,
        pointer.ex * 0.24 * (1 - far) - off * 0.32 * far - state.held * 0.5,
        -Math.sign(off) * far * 0.13 + Math.sin(i * 5) * 0.03 * far - state.held * 0.05,
      );
      // The tray: shut on the sides, a crack in the middle, well out under the pointer.
      const wide = far > 0.5 ? 0 : pointer.over === i ? 0.22 : 0.06;
      box.slide = ease(box.slide, wide * Math.min(1, state.grow), 9, dt);
      tray.position.y = box.slide;
    });
    stage!.render();
  }

  const boxAt = (x: number, y: number) => {
    const hit = stage.hit(
      x,
      y,
      boxes.map(({ group }) => group),
    );
    return (hit?.object.parent?.userData.index ?? hit?.object.parent?.parent?.userData.index ?? -1) as number;
  };
  const canvas = renderer.domElement;
  const down = (event: PointerEvent) => {
    drag = { x: event.clientX, from: state.target, moved: 0 };
    canvas.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType === "mouse") {
      pointer.x = (event.clientX / size.x) * 2 - 1;
      pointer.y = 1 - (event.clientY / size.y) * 2;
    }
    if (drag) {
      const dx = event.clientX - drag.x;
      drag.moved = Math.max(drag.moved, Math.abs(dx));
      state.target = clamp(drag.from - dx / (side() * 0.8), 0.35);
    }
    if (event.pointerType === "mouse")
      pointer.over = event.target === canvas && !drag ? boxAt(event.clientX, event.clientY) : -1;
    canvas.style.cursor = drag && drag.moved > 6 ? "grabbing" : pointer.over >= 0 ? "pointer" : "grab";
  };
  const up = (event: PointerEvent) => {
    if (!drag) return;
    const { moved, from, x } = drag;
    drag = null;
    if (moved > 6) {
      // A short flick is enough for one box.
      const flick = Math.abs(state.target - from) > 0.12 ? Math.sign(x - event.clientX) : 0;
      const landed = Math.round(state.target);
      state.target = clamp(landed === from ? from + flick : landed);
      return;
    }
    const hit = boxAt(event.clientX, event.clientY);
    if (hit < 0) return;
    if (hit === Math.round(state.target)) options.onOpen(hit);
    else state.target = hit;
  };
  let rolled = 0;
  let quiet = 0;
  const wheel = (event: WheelEvent) => {
    event.preventDefault();
    const now = performance.now();
    if (now - quiet > 220) rolled = 0;
    quiet = now;
    rolled += Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    if (Math.abs(rolled) < 40) return;
    turn(Math.sign(rolled));
    // One turn per push of the wheel or of a trackpad.
    rolled = -Math.sign(rolled) * 360;
  };
  const key = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") turn(1);
    else if (event.key === "ArrowLeft") turn(-1);
  };
  canvas.addEventListener("pointerdown", down);
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  window.addEventListener("wheel", wheel, { passive: false });
  window.addEventListener("keydown", key);
  const halt = loop(frame);
  const left = arrive({
    enter: () => {
      gsap.to(rings.uOpen, { value: 1, duration: 1.1, ease: "power2.in" });
      gsap.to(state, { grow: 1, duration: 1.3, delay: 0.35, ease: "elastic.out(1, 0.75)" });
      host.closest("main")!.dataset.shown = "";
    },
  });
  return {
    turn,
    stop: () => {
      halt();
      left();
      gsap.killTweensOf([rings.uOpen, state]);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
      stage.destroy();
    },
  };
}
