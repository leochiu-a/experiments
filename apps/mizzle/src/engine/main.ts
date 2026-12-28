import { animate, createTimeline, scrambleText, stagger, utils } from "animejs";
import * as THREE from "three";
import { CASE_SPOONS, WEATHERS } from "@/lib/copy";
import { clamp, ease, lerp } from "@/lib/math";
import { CARRY, STAGE } from "@/lib/story";
import { rim, umbrella, weather } from "./faces";
import { createGlass, createPieces } from "./glass";
import { createLook, createMachine } from "./machine";
import { createPoses, onGlass, passed } from "./poses";

// The one loop. Scroll gives v, in windows; the timeline in poses.ts turns v into numbers; here they become a picture
// on the canvas and styles on the page. Nothing but the easing of v remembers anything.

THREE.ColorManagement.enabled = false;
const FOV = 30;
const AWAY = 0.5 / Math.tan((FOV * Math.PI) / 360);
const DARK = new THREE.Color(0x151412);
const PAPER = new THREE.Color(0xded9d3);
/** Where the parts wait beside the machine, as shares of the window, in the order of lib/copy.ts. */
const SLOTS = {
  wide: [[0.22, 0.62], [0.76, 0.24], [0.11, 0.66], [0.72, 0.5], [0.27, 0.78], [0.87, 0.36], [0.13, 0.82], [0.76, 0.56]],
  slim: [[0.16, 0.36], [0.84, 0.36], [0.14, 0.46], [0.86, 0.46], [0.16, 0.56], [0.84, 0.56], [0.16, 0.65], [0.84, 0.65]],
}; // prettier-ignore

export function start(stage: HTMLElement): (() => void) | null {
  const $ = <T extends HTMLElement = HTMLElement>(name: string) => stage.querySelector<T>(`[data-${name}]`)!;
  const all = (name: string) => [...stage.querySelectorAll<HTMLElement>(`[data-${name}]`)];
  const root = document.documentElement;
  const screen = $("screen");

  // Asked for here, because three.js writes an error to the console when it gets none.
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {
    alpha: false,
    antialias: true,
    powerPreference: "high-performance",
  });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, context });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.autoClear = false;
  renderer.domElement.setAttribute("aria-hidden", "true");
  $("canvas").append(renderer.domElement);

  // The glass is a 2D canvas laid on the machine as a texture, so it tilts with it.
  const face = document.createElement("canvas");
  const g = face.getContext("2d")!;
  const texture = new THREE.CanvasTexture(face);
  texture.colorSpace = THREE.NoColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;

  const look = createLook();
  const machine = createMachine(look, texture);
  const scene = new THREE.Scene().add(machine.roll);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 20);
  camera.position.z = AWAY;

  const poses = createPoses();
  const pieces = createPieces();
  const name = $("glass-name");
  const glass = createGlass((next) => {
    animate(name, { innerHTML: scrambleText({ text: next, chars: "a-z", settleDuration: 200 }) });
  });

  const desk = $("desk");
  const hole = $("hole");
  const cues = all("cue").map((el) => ({
    el,
    from: Number(el.dataset.cue!.split(" ")[0]),
    to: Number(el.dataset.cue!.split(" ")[1]),
  }));
  const tags = all("tag");
  const calm = all("calm");
  const swatches = all("spoon");
  const bars = all("bar");
  const spoons = $("spoons");
  const needle = $("needle");
  const head = $("playhead");
  const clock = $("clock");
  const leads = [...hole.querySelectorAll<SVGElement>("[data-lead]")];
  // The names in the drawing are written out by a timeline of their own, sought like the big one.
  const names = createTimeline({ autoplay: false }).add(all("label"), {
    innerHTML: scrambleText({ chars: "A-Z", override: " ", from: "left" }),
    duration: 700,
    delay: stagger(40),
  });

  let [w, h, slim, size] = [1, 1, false, 1024];
  let rest = { x: 0, y: 0, w: 1, h: 1, top: 0, left: 0 };
  let full = 1;
  const measure = () => {
    w = screen.clientWidth;
    h = screen.clientHeight;
    slim = w < 900;
    const ratio = Math.min(2, devicePixelRatio || 1);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h);
    size = Math.min(1536, Math.ceil(radius(w, h) * 2.2 * ratio));
    face.width = face.height = size;
    texture.dispose();
    desk.style.transform = "none";
    const box = hole.getBoundingClientRect();
    const about = screen.getBoundingClientRect();
    rest = { left: box.left - about.left, top: box.top - about.top, w: box.width, h: box.height, x: 0, y: 0 };
    rest.x = rest.left + rest.w / 2;
    rest.y = rest.top + rest.h / 2;
    full = Math.max(w / rest.w, h / rest.h) * 1.03;
    desk.style.transformOrigin = `${rest.x - (desk.getBoundingClientRect().left - about.left)}px ${rest.y - (desk.getBoundingClientRect().top - about.top)}px`;
  };
  /** The dial at rest, in pixels: as large as the texts beside it, or on phones above and below it, allow. */
  const radius = (width: number, height: number) =>
    slim ? Math.min(width * 0.445, (height - 365) / 2.43) : Math.min(height * 0.385, width / 2 - 350);

  const world = new THREE.Vector3();
  const target = new THREE.Vector3();
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };

  function paint(v: number, t: number, dt: number) {
    poses.seek(v);
    const { pose, parts, staves } = poses;
    const wound = boot.wound;

    // The desk is laid over the window so large that only its picture is seen, then shrinks to its place.
    const p = pose.desk;
    const s = full ** (1 - p);
    const k = (s - 1) / (full - 1);
    const middle = { x: lerp(rest.x, w / 2, k), y: lerp(rest.y, h / 2, k) };
    desk.style.visibility = p > 0.001 ? "visible" : "hidden";
    desk.style.transform = `translate(${middle.x - rest.x}px, ${middle.y - rest.y}px) scale(${s})`;
    const box = p > 0.001 ? { w: rest.w * s, h: rest.h * s } : { w, h };
    const left = p > 0.001 ? middle.x - box.w / 2 : 0;
    const top = p > 0.001 ? middle.y - box.h / 2 : 0;

    // The dial.
    if (pose.glow > 0.002) {
      const { i, open } = onGlass(v);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, size, size);
      g.setTransform(size / 2.2, 0, 0, size / 2.2, size / 2, size / 2);
      const done = v < 1 || v > CARRY ? 8 : passed(v);
      rim(g, done, wound, i < 0 ? "#ff4b4b" : WEATHERS[i].colour);
      if (i >= 0 && open > 0) weather(g, i, t, open, pieces);
      if (pose.glass > 0.01 && v < 1) {
        glass.tick(dt);
        glass.draw(g, pose.glass);
      }
      if (pose.umbrella > 0.01 && v > CARRY) umbrella(g, t, pose.umbrella);
      texture.needsUpdate = true;
    }
    (machine.dial.material as THREE.MeshBasicMaterial).opacity = pose.glow;
    machine.dial.visible = pose.glow > 0.002;

    // The machine. One unit is the height of the picture it stands in.
    const px = Math.exp(lerp(Math.log(radius(w, h)), Math.log(Math.min(rest.h * 0.42, rest.w * 0.25)), p));
    const unit = (px * pose.size * (slim && p < 0.5 ? 1 - 0.12 * pose.paper : 1)) / box.h;
    machine.roll.scale.setScalar(unit * lerp(0.94, 1, wound));
    machine.roll.position.y = -pose.drop - (slim ? (lerp(52, 9, pose.paper) / h) * (1 - p) : 0);
    machine.roll.rotation.z = pose.roll;
    machine.pitch.rotation.x = pose.pitch + pointer.sy * 0.05;
    machine.yaw.rotation.y = pose.yaw + pointer.sx * 0.07;
    machine.core.rotation.z = pose.spin;
    machine.core.position.set(0, 0, pose.mid);
    // Its wheels run by themselves, each at its own pace.
    machine.parts[2].children.forEach((c) => (c.rotation.z = t * 1.6));
    machine.parts[4].children.forEach((c) => (c.rotation.z = -t * 0.3));
    machine.parts[5].scale.z = 1 + 0.12 * Math.sin(t * 1.7);
    staves.forEach(({ off }, i) => {
      const a = ((i + 0.5) / 6) * Math.PI * 2 + 0.02;
      const stave = machine.staves[i];
      stave.visible = off < 0.995;
      stave.position.set(Math.cos(a) * off * 5, Math.sin(a) * off * 5, stave.userData.z);
      stave.rotation.set(Math.sin(a) * off * 1.4, -Math.cos(a) * off * 1.4, off * 0.5);
    });

    machine.roll.updateMatrixWorld(true);
    let load = CASE_SPOONS;
    parts.forEach(({ out }, i) => {
      const part = machine.parts[i];
      const tag = tags[i];
      load += WEATHERS[i].spoons * (1 - ease(0.1, 0.4, out));
      part.position.set(0, 0, part.userData.z);
      part.scale.x = part.scale.y = 1;
      if (i !== 5) part.scale.z = 1;
      part.visible = out < 0.995;
      const slot = (slim ? SLOTS.slim : SLOTS.wide)[i];
      const side = slot[0] < 0.5 ? -1 : 1;
      if (out > 0.001 && v < CARRY + 2.9) {
        // Out to its place, a rest there, and off past the edge. Down first and then aside, clear of the text.
        const off = ease(0.62, 1, out);
        const go = ease(0.08, 0.42, out);
        machine.core.localToWorld(target.copy(part.position));
        target.x = lerp(target.x, (slot[0] - 0.5 + side * off * 0.4) * (w / h), go);
        target.y = lerp(target.y, 0.5 - slot[1], ease(0, 0.24, out));
        target.z *= 1 - go;
        part.position.copy(machine.core.worldToLocal(target));
        const small = lerp(1, slim ? 0.62 : 0.8, go);
        part.scale.multiplyScalar(small);
      }
      const shown = v < CARRY + 2.9 ? ease(0.3, 0.42, out) * (1 - ease(0.62, 0.72, out)) : 0;
      tag.style.opacity = String(shown);
      if (shown > 0) {
        part.getWorldPosition(world);
        // The whole label stays in the window, also when its part leaves.
        const half = tag.offsetWidth / 2 + 4;
        tag.style.transform = `translate(${Math.min(w - half, Math.max(half, (world.x / (w / h) + 0.5) * w))}px, ${(0.5 - world.y) * h - (radius(w, h) * pose.size * (slim ? 0.52 : 0.76) + 12)}px) translate(-50%, -50%)`;
      }
      // No longer in the machine: its square in the panel goes out.
      const gone = String(1 - 0.75 * ease(0.1, 0.4, out));
      if (swatches[i].style.opacity !== gone) swatches[i].style.opacity = gone;
      bars[i].style.flexGrow = String(WEATHERS[i].spoons * (1 - ease(0.1, 0.4, out)));
    });
    const weight = `${Math.round(load)}`;
    if (spoons.textContent !== weight) spoons.textContent = weight;

    // Dark everywhere, then paper where the machine stands.
    const ratio = renderer.getPixelRatio();
    const thin = ratio * lerp(1, slim ? 0.72 : 1, pose.paper);
    look.set(pose.paper, box.w * ratio, box.h * ratio, thin * lerp(1, 0.75, p), thin * lerp(1.1, 0.6, p));
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, w, h);
    renderer.setClearColor(DARK);
    renderer.clear();
    const cut = { x: Math.max(0, left), y: Math.max(0, h - top - box.h), r: Math.min(w, left + box.w), t: Math.min(h, h - top) }; // prettier-ignore
    renderer.setViewport(left, h - top - box.h, box.w, box.h);
    renderer.setScissor(cut.x, cut.y, cut.r - cut.x, cut.t - cut.y);
    renderer.setScissorTest(true);
    renderer.setClearColor(tone.lerpColors(DARK, PAPER, pose.paper));
    renderer.clear();
    camera.aspect = box.w / box.h;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);

    // The page.
    for (const { el, from, to } of cues) {
      const come = clamp((v - from + 0.18) / 0.18);
      const go = clamp((v - to) / 0.14);
      const seen = come * (1 - go);
      el.style.opacity = String(seen);
      el.style.setProperty("--rise", String((1 - come) ** 2 - go * 0.12));
      el.toggleAttribute("data-away", seen < 0.02);
    }
    leads.forEach(
      (lead, i) => (lead.style.strokeDashoffset = String(1 - ease(i * 0.05, 0.6 + i * 0.05, pose.lines))),
    );
    names.seek(clamp((v - 2.2) / 0.5) * names.duration * (pose.lines > 0.02 ? 1 : 0), true);
    hole.style.setProperty("--lines", String(pose.lines));
    const played = clamp((v - 1.1) / 3.2);
    head.style.left = `${played * 100}%`;
    const minutes = 360 + Math.round(played * 1000);
    clock.textContent = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
    needle.style.setProperty("--at", String(clamp(v / (STAGE - 1))));
    root.toggleAttribute("data-paper", pose.paper > 0.5 && p < 0.02);
    root.toggleAttribute("data-desk", p > 0.3);
  }
  const tone = new THREE.Color();

  /** The parts' names keep clear of the texts. */
  const settleTags = () => {
    const boxes = calm.map((el) => el.getBoundingClientRect());
    for (const tag of tags) {
      const b = tag.getBoundingClientRect();
      const hit = boxes.some((c) => b.left < c.right + 8 && b.right > c.left - 8 && b.top < c.bottom + 8 && b.bottom > c.top - 8); // prettier-ignore
      tag.style.visibility = hit ? "hidden" : "visible";
    }
  };

  // The ring winds itself up once.
  const boot = { wound: 0 };
  let v = -1;
  let before = 0;
  let t = 0;
  let frame = 0;
  let seen = true;
  const where = () => clamp(-stage.getBoundingClientRect().top / (stage.offsetHeight / STAGE), 0, STAGE);
  const loop = (now: number) => {
    frame = requestAnimationFrame(loop);
    const dt = clamp((now - before) / 1000, 0, 0.05);
    before = now;
    t += dt;
    const to = where();
    // After a jump the machine hurries, but one sees it go.
    v = v < 0 ? to : Math.abs(to - v) < 0.0004 ? to : utils.damp(v, to, dt * 1000, 0.14);
    pointer.sx = utils.damp(pointer.sx, pointer.x, dt * 1000, 0.08);
    pointer.sy = utils.damp(pointer.sy, pointer.y, dt * 1000, 0.08);
    paint(v, t, dt);
    if (v > CARRY && v < CARRY + 3) settleTags();
  };
  const run = () => {
    cancelAnimationFrame(frame);
    if (seen && !document.hidden) frame = requestAnimationFrame(loop);
  };

  const off = new AbortController();
  const on = { signal: off.signal, passive: true };
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    pointer.x = e.clientX / innerWidth - 0.5;
    pointer.y = e.clientY / innerHeight - 0.5;
  }, on); // prettier-ignore
  $("glass-next").addEventListener("click", () => glass.next(), on);
  document.addEventListener("visibilitychange", run, on);
  const sizes = new ResizeObserver(measure);
  sizes.observe(screen);
  const sight = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    run();
  });
  sight.observe(stage);

  measure();
  let winding: ReturnType<typeof animate> | null = null;
  void document.fonts.load('600 20px "Sometype Mono Variable"').then(() => {
    if (off.signal.aborted) return;
    measure();
    delete root.dataset.loading;
    winding = animate(boot, { wound: 1, duration: 1100, ease: "out(3)" });
    run();
  });

  return () => {
    off.abort();
    cancelAnimationFrame(frame);
    sizes.disconnect();
    sight.disconnect();
    winding?.revert();
    names.revert();
    scene.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    texture.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
}
